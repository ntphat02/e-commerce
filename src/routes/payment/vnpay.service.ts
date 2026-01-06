import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import * as crypto from 'crypto'
import * as querystring from 'querystring'
import { VNPayCallbackQueryType } from './payment.model'
import { InvalidPaymentSignatureException } from './payment.error'

@Injectable()
export class VNPayService {
    private readonly tmnCode: string
    private readonly hashSecret: string
    private readonly url: string
    private readonly returnUrl: string

    constructor(private readonly configService: ConfigService) {
        this.tmnCode = this.configService.get<string>('VNPAY_TMN_CODE') || ''
        this.hashSecret = this.configService.get<string>('VNPAY_HASH_SECRET') || ''
        this.url = this.configService.get<string>('VNPAY_URL') || 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html'
        this.returnUrl = this.configService.get<string>('VNPAY_RETURN_URL') || 'http://localhost:3000/payment/vnpay/callback'
    }

    /**
     * Create VNPay payment URL
     */
    createPaymentUrl(params: {
        orderId: number
        amount: number
        orderInfo: string
        ipAddr: string
        bankCode?: string
        language?: string
    }): string {
        const { orderId, amount, orderInfo, ipAddr, bankCode, language = 'vn' } = params

        // Create date in format: yyyyMMddHHmmss
        const createDate = this.formatDate(new Date())
        const expireDate = this.formatDate(new Date(Date.now() + 15 * 60 * 1000)) // 15 minutes

        // Build VNPay params
        const vnpParams: Record<string, string> = {
            vnp_Version: '2.1.0',
            vnp_Command: 'pay',
            vnp_TmnCode: this.tmnCode,
            vnp_Locale: language,
            vnp_CurrCode: 'VND',
            vnp_TxnRef: orderId.toString(),
            vnp_OrderInfo: orderInfo,
            vnp_OrderType: 'other',
            vnp_Amount: (amount * 100).toString(), // VNPay requires amount in smallest unit (VND * 100)
            vnp_ReturnUrl: this.returnUrl,
            vnp_IpAddr: ipAddr,
            vnp_CreateDate: createDate,
            vnp_ExpireDate: expireDate,
        }

        // Add bank code if provided
        if (bankCode) {
            vnpParams.vnp_BankCode = bankCode
        }

        // Sort params alphabetically
        const sortedParams = this.sortObject(vnpParams)

        // Create signature
        const signData = querystring.stringify(sortedParams)
        const hmac = crypto.createHmac('sha512', this.hashSecret)
        const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex')

        // Add signature to params
        sortedParams.vnp_SecureHash = signed

        // Build final URL
        const paymentUrl = this.url + '?' + querystring.stringify(sortedParams)

        return paymentUrl
    }

    /**
     * Verify VNPay callback signature
     */
    verifyCallback(query: VNPayCallbackQueryType): {
        isValid: boolean
        responseCode: string
        amount: number
        orderId: number
        transactionNo: string
        bankCode?: string
        cardType?: string
    } {
        const secureHash = query.vnp_SecureHash
        const { vnp_SecureHash, ...params } = query

        // Sort params
        const sortedParams = this.sortObject(params)

        // Create signature
        const signData = querystring.stringify(sortedParams)
        const hmac = crypto.createHmac('sha512', this.hashSecret)
        const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex')

        // Verify signature
        const isValid = secureHash === signed

        if (!isValid) {
            throw InvalidPaymentSignatureException
        }

        return {
            isValid,
            responseCode: query.vnp_ResponseCode,
            amount: parseInt(query.vnp_Amount) / 100, // Convert back to VND
            orderId: parseInt(query.vnp_TxnRef),
            transactionNo: query.vnp_TransactionNo,
            bankCode: query.vnp_BankCode,
            cardType: query.vnp_CardType,
        }
    }

    /**
     * Verify IPN (Instant Payment Notification)
     */
    verifyIPN(data: VNPayCallbackQueryType): {
        isValid: boolean
        responseCode: string
        orderId: number
        amount: number
        transactionNo: string
    } {
        // IPN verification is same as callback verification
        return this.verifyCallback(data)
    }

    /**
     * Sort object keys alphabetically
     */
    private sortObject(obj: Record<string, any>): Record<string, string> {
        const sorted: Record<string, string> = {}
        const keys = Object.keys(obj).sort()

        for (const key of keys) {
            sorted[key] = obj[key]
        }

        return sorted
    }

    /**
     * Format date to VNPay format: yyyyMMddHHmmss
     */
    private formatDate(date: Date): string {
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        const hours = String(date.getHours()).padStart(2, '0')
        const minutes = String(date.getMinutes()).padStart(2, '0')
        const seconds = String(date.getSeconds()).padStart(2, '0')

        return `${year}${month}${day}${hours}${minutes}${seconds}`
    }

    /**
     * Check if response code is success
     */
    isSuccess(responseCode: string): boolean {
        return responseCode === '00'
    }

    /**
     * Get response message from code
     */
    getResponseMessage(responseCode: string): string {
        const messages: Record<string, string> = {
            '00': 'Giao dịch thành công',
            '07': 'Trừ tiền thành công. Giao dịch bị nghi ngờ (liên quan tới lừa đảo, giao dịch bất thường)',
            '09': 'Giao dịch không thành công do: Thẻ/Tài khoản của khách hàng chưa đăng ký dịch vụ InternetBanking tại ngân hàng',
            '10': 'Giao dịch không thành công do: Khách hàng xác thực thông tin thẻ/tài khoản không đúng quá 3 lần',
            '11': 'Giao dịch không thành công do: Đã hết hạn chờ thanh toán. Xin quý khách vui lòng thực hiện lại giao dịch',
            '12': 'Giao dịch không thành công do: Thẻ/Tài khoản của khách hàng bị khóa',
            '13': 'Giao dịch không thành công do Quý khách nhập sai mật khẩu xác thực giao dịch (OTP)',
            '24': 'Giao dịch không thành công do: Khách hàng hủy giao dịch',
            '51': 'Giao dịch không thành công do: Tài khoản của quý khách không đủ số dư để thực hiện giao dịch',
            '65': 'Giao dịch không thành công do: Tài khoản của Quý khách đã vượt quá hạn mức giao dịch trong ngày',
            '75': 'Ngân hàng thanh toán đang bảo trì',
            '79': 'Giao dịch không thành công do: KH nhập sai mật khẩu thanh toán quá số lần quy định',
            '99': 'Các lỗi khác',
        }

        return messages[responseCode] || 'Lỗi không xác định'
    }
}
