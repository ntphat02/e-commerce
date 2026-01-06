import { PaymentMethod, PaymentStatus } from '@prisma/client'
import { z } from 'zod'

// VNPay payment URL creation schema
export const CreatePaymentUrlBodySchema = z
    .object({
        orderId: z.number().int().positive(),
        bankCode: z.string().optional(), // NCB, VIETCOMBANK, etc.
        language: z.enum(['vn', 'en']).default('vn'),
    })
    .strict()

// VNPay callback query schema
export const VNPayCallbackQuerySchema = z.object({
    vnp_Amount: z.string(),
    vnp_BankCode: z.string().optional(),
    vnp_BankTranNo: z.string().optional(),
    vnp_CardType: z.string().optional(),
    vnp_OrderInfo: z.string(),
    vnp_PayDate: z.string(),
    vnp_ResponseCode: z.string(),
    vnp_TmnCode: z.string(),
    vnp_TransactionNo: z.string(),
    vnp_TransactionStatus: z.string(),
    vnp_TxnRef: z.string(),
    vnp_SecureHash: z.string(),
})

// VNPay IPN (Instant Payment Notification) schema
export const VNPayIPNBodySchema = VNPayCallbackQuerySchema

// Payment info schema
export const PaymentInfoSchema = z.object({
    id: z.number(),
    status: z.nativeEnum(PaymentStatus),
    method: z.nativeEnum(PaymentMethod),
    amount: z.number(),
    transactionId: z.string().nullable(),
    bankCode: z.string().nullable(),
    cardType: z.string().nullable(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
})

// Create payment URL response schema
export const CreatePaymentUrlResSchema = z.object({
    paymentUrl: z.string().url(),
    orderId: z.number(),
    amount: z.number(),
})

// Payment callback response schema
export const PaymentCallbackResSchema = z.object({
    success: z.boolean(),
    message: z.string(),
    orderId: z.number().optional(),
    transactionId: z.string().optional(),
    amount: z.number().optional(),
})

// VNPay IPN response schema
export const VNPayIPNResSchema = z.object({
    RspCode: z.string(), // "00" = success, other = error
    Message: z.string(),
})

// Types
export type CreatePaymentUrlBodyType = z.infer<typeof CreatePaymentUrlBodySchema>
export type VNPayCallbackQueryType = z.infer<typeof VNPayCallbackQuerySchema>
export type VNPayIPNBodyType = z.infer<typeof VNPayIPNBodySchema>
export type PaymentInfoType = z.infer<typeof PaymentInfoSchema>
export type CreatePaymentUrlResType = z.infer<typeof CreatePaymentUrlResSchema>
export type PaymentCallbackResType = z.infer<typeof PaymentCallbackResSchema>
export type VNPayIPNResType = z.infer<typeof VNPayIPNResSchema>
