import { Injectable } from '@nestjs/common'
import { OrderStatus, PaymentMethod, PaymentStatus } from '@prisma/client'
import { VNPayService } from './vnpay.service'
import { PaymentRepo } from './payment.repo'
import {
    CreatePaymentUrlBodyType,
    CreatePaymentUrlResType,
    PaymentCallbackResType,
    VNPayCallbackQueryType,
    VNPayIPNResType,
} from './payment.model'
import { OrderNotReadyForPaymentException, PaymentFailedException } from './payment.error'

@Injectable()
export class PaymentService {
    constructor(
        private readonly vnpayService: VNPayService,
        private readonly paymentRepo: PaymentRepo,
    ) { }

    async createPaymentUrl(
        userId: number,
        body: CreatePaymentUrlBodyType,
        ipAddr: string,
    ): Promise<CreatePaymentUrlResType> {
        const { orderId, bankCode, language } = body

        // Get order with payment info
        const order = await this.paymentRepo.getOrderWithPayment(orderId)

        if (!order) {
            throw new Error('Order not found')
        }

        // Check if order belongs to user
        if (order.userId !== userId) {
            throw new Error('Unauthorized')
        }

        // Check if order is ready for payment
        if (order.status !== OrderStatus.PENDING_PAYMENT) {
            throw OrderNotReadyForPaymentException
        }

        // Calculate total amount
        const totalAmount = order.items.reduce((sum, item) => sum + item.skuPrice * item.quantity, 0)

        // Create payment URL
        const paymentUrl = this.vnpayService.createPaymentUrl({
            orderId: order.id,
            amount: totalAmount,
            orderInfo: `Thanh toan don hang #${order.id}`,
            ipAddr,
            bankCode,
            language,
        })

        return {
            paymentUrl,
            orderId: order.id,
            amount: totalAmount,
        }
    }

    async handleCallback(query: VNPayCallbackQueryType): Promise<PaymentCallbackResType> {
        try {
            // Verify signature
            const verifyResult = this.vnpayService.verifyCallback(query)

            const { orderId, amount, transactionNo, bankCode, cardType, responseCode } = verifyResult

            // Get order and payment
            const order = await this.paymentRepo.getOrderWithPayment(orderId)

            if (!order || !order.payment) {
                return {
                    success: false,
                    message: 'Không tìm thấy đơn hàng',
                }
            }

            // Check if payment is success
            const isSuccess = this.vnpayService.isSuccess(responseCode)
            const responseMessage = this.vnpayService.getResponseMessage(responseCode)

            // Update payment status
            await this.paymentRepo.updatePaymentStatus({
                paymentId: order.payment.id,
                status: isSuccess ? PaymentStatus.SUCCESS : PaymentStatus.FAILED,
                method: PaymentMethod.VNPAY,
                amount,
                transactionId: transactionNo,
                bankCode,
                cardType,
            })

            // Create payment transaction record
            await this.paymentRepo.createPaymentTransaction({
                paymentId: order.payment.id,
                orderId: order.id,
                gateway: 'VNPAY',
                amount,
                transactionNo,
                bankCode,
                responseCode,
                responseMessage,
                rawData: query,
            })

            // Update order status
            if (isSuccess) {
                await this.paymentRepo.updateOrderStatus(orderId, OrderStatus.PENDING_PICKUP)
            } else {
                await this.paymentRepo.updateOrderStatus(orderId, OrderStatus.CANCELLED)
            }

            return {
                success: isSuccess,
                message: responseMessage,
                orderId,
                transactionId: transactionNo,
                amount,
            }
        } catch (error) {
            throw PaymentFailedException
        }
    }

    async handleIPN(data: VNPayCallbackQueryType): Promise<VNPayIPNResType> {
        try {
            // Verify signature
            const verifyResult = this.vnpayService.verifyIPN(data)

            const { orderId, amount, transactionNo, responseCode } = verifyResult

            // Get order and payment
            const order = await this.paymentRepo.getOrderWithPayment(orderId)

            if (!order || !order.payment) {
                return {
                    RspCode: '01',
                    Message: 'Order not found',
                }
            }

            // Check if payment already processed
            if (order.payment.status === PaymentStatus.SUCCESS) {
                return {
                    RspCode: '02',
                    Message: 'Order already confirmed',
                }
            }

            // Verify amount
            const expectedAmount = order.items.reduce((sum, item) => sum + item.skuPrice * item.quantity, 0)

            if (Math.abs(amount - expectedAmount) > 0.01) {
                return {
                    RspCode: '04',
                    Message: 'Invalid amount',
                }
            }

            // Check if payment is success
            const isSuccess = this.vnpayService.isSuccess(responseCode)

            if (!isSuccess) {
                return {
                    RspCode: '99',
                    Message: 'Payment failed',
                }
            }

            // All checks passed, confirm payment
            return {
                RspCode: '00',
                Message: 'Confirm success',
            }
        } catch (error) {
            return {
                RspCode: '99',
                Message: 'Unknown error',
            }
        }
    }
}
