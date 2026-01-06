import { BadRequestException, NotFoundException } from '@nestjs/common'

export const InvalidPaymentSignatureException = new BadRequestException({
    message: 'Chữ ký thanh toán không hợp lệ',
    code: 'INVALID_PAYMENT_SIGNATURE',
})

export const PaymentAlreadyProcessedException = new BadRequestException({
    message: 'Thanh toán đã được xử lý',
    code: 'PAYMENT_ALREADY_PROCESSED',
})

export const InvalidPaymentAmountException = new BadRequestException({
    message: 'Số tiền thanh toán không khớp',
    code: 'INVALID_PAYMENT_AMOUNT',
})

export const PaymentNotFoundException = new NotFoundException({
    message: 'Không tìm thấy thông tin thanh toán',
    code: 'PAYMENT_NOT_FOUND',
})

export const OrderNotReadyForPaymentException = new BadRequestException({
    message: 'Đơn hàng không sẵn sàng để thanh toán',
    code: 'ORDER_NOT_READY_FOR_PAYMENT',
})

export const PaymentFailedException = new BadRequestException({
    message: 'Thanh toán thất bại',
    code: 'PAYMENT_FAILED',
})
