import { Injectable } from '@nestjs/common'
import { OrderStatus, PaymentMethod, PaymentStatus } from '@prisma/client'
import { PrismaService } from 'src/shared/services/prisma.service'
import { PaymentAlreadyProcessedException, PaymentNotFoundException } from './payment.error'

@Injectable()
export class PaymentRepo {
    constructor(private readonly prismaService: PrismaService) { }

    async findPaymentByOrderId(orderId: number) {
        const order = await this.prismaService.order.findUnique({
            where: { id: orderId },
            include: {
                payment: true,
            },
        })

        if (!order || !order.payment) {
            throw PaymentNotFoundException
        }

        return order.payment
    }

    async updatePaymentStatus(params: {
        paymentId: number
        status: PaymentStatus
        method: PaymentMethod
        amount: number
        transactionId?: string
        bankCode?: string
        cardType?: string
    }) {
        const { paymentId, status, method, amount, transactionId, bankCode, cardType } = params

        // Check if payment already processed
        const existingPayment = await this.prismaService.payment.findUnique({
            where: { id: paymentId },
        })

        if (!existingPayment) {
            throw PaymentNotFoundException
        }

        if (existingPayment.status === PaymentStatus.SUCCESS) {
            throw PaymentAlreadyProcessedException
        }

        // Update payment
        return this.prismaService.payment.update({
            where: { id: paymentId },
            data: {
                status,
                method,
                amount,
                transactionId,
                bankCode,
                cardType,
            },
        })
    }

    async createPaymentTransaction(params: {
        paymentId: number
        orderId: number
        gateway: string
        amount: number
        transactionNo: string
        bankCode?: string
        responseCode: string
        responseMessage: string
        rawData: any
    }) {
        const { paymentId, orderId, gateway, amount, transactionNo, bankCode, responseCode, responseMessage, rawData } =
            params

        return this.prismaService.paymentTransaction.create({
            data: {
                paymentId,
                orderId,
                gateway,
                amountIn: amount,
                transactionDate: new Date(),
                referenceNumber: transactionNo,
                accountNumber: bankCode,
                code: responseCode,
                transactionContent: responseMessage,
                body: JSON.stringify(rawData),
            },
        })
    }

    async updateOrderStatus(orderId: number, status: OrderStatus) {
        return this.prismaService.order.update({
            where: { id: orderId },
            data: { status },
        })
    }

    async getOrderWithPayment(orderId: number) {
        return this.prismaService.order.findUnique({
            where: { id: orderId },
            include: {
                payment: true,
                items: true,
            },
        })
    }
}
