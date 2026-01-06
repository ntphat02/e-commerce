import { createZodDto } from 'nestjs-zod'
import {
    CreatePaymentUrlBodySchema,
    CreatePaymentUrlResSchema,
    PaymentCallbackResSchema,
    PaymentInfoSchema,
    VNPayCallbackQuerySchema,
    VNPayIPNBodySchema,
    VNPayIPNResSchema,
} from './payment.model'

export class CreatePaymentUrlBodyDTO extends createZodDto(CreatePaymentUrlBodySchema) { }

export class CreatePaymentUrlResDTO extends createZodDto(CreatePaymentUrlResSchema) { }

export class VNPayCallbackQueryDTO extends createZodDto(VNPayCallbackQuerySchema) { }

export class VNPayIPNBodyDTO extends createZodDto(VNPayIPNBodySchema) { }

export class PaymentInfoDTO extends createZodDto(PaymentInfoSchema) { }

export class PaymentCallbackResDTO extends createZodDto(PaymentCallbackResSchema) { }

export class VNPayIPNResDTO extends createZodDto(VNPayIPNResSchema) { }
