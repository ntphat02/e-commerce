import { OrderStatus, PaymentStatus } from '@prisma/client'
import { ProductTranslationSchema } from 'src/shared/models/shared-product-translation.model'
import { UserSchema } from 'src/shared/models/shared-user.models'
import { z } from 'zod'

// Receiver information schema
export const ReceiverSchema = z.object({
    name: z.string().min(1, 'Tên người nhận không được để trống').max(500),
    phone: z.string().min(10, 'Số điện thoại không hợp lệ').max(15),
    address: z.string().min(1, 'Địa chỉ không được để trống').max(1000),
})

// Product SKU Snapshot schema
export const ProductSKUSnapshotSchema = z.object({
    id: z.number(),
    productName: z.string(),
    skuPrice: z.number(),
    image: z.string(),
    skuValue: z.string(),
    quantity: z.number(),
    productTranslations: z.array(
        ProductTranslationSchema.pick({
            id: true,
            languageId: true,
            name: true,
            description: true,
        }),
    ),
})

// Payment schema
export const PaymentSchema = z.object({
    id: z.number(),
    status: z.nativeEnum(PaymentStatus),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
})

// Order schema
export const OrderSchema = z.object({
    id: z.number(),
    userId: z.number(),
    status: z.nativeEnum(OrderStatus),
    receiver: ReceiverSchema,
    shopId: z.number().nullable(),
    paymentId: z.number(),
    createdById: z.number().nullable(),
    updatedById: z.number().nullable(),
    deletedById: z.number().nullable(),
    deletedAt: z.iso.datetime().nullable(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
})

// Order detail schema with relations
export const OrderDetailSchema = OrderSchema.extend({
    items: z.array(ProductSKUSnapshotSchema),
    payment: PaymentSchema,
    user: UserSchema.pick({
        id: true,
        name: true,
        email: true,
        phoneNumber: true,
        avatar: true,
    }),
    shop: UserSchema.pick({
        id: true,
        name: true,
        avatar: true,
    }).nullable(),
})

// Create order body schema
export const CreateOrderBodySchema = z
    .object({
        cartItemIds: z.array(z.number().int().positive()).min(1, 'Giỏ hàng trống'),
        receiver: ReceiverSchema,
    })
    .strict()

// Get orders response schema
export const GetOrdersResSchema = z.object({
    data: z.array(OrderDetailSchema),
    totalItems: z.number(),
    page: z.number(),
    limit: z.number(),
    totalPages: z.number(),
})

// Get order params schema
export const GetOrderParamsSchema = z.object({
    orderId: z.coerce.number().int().positive(),
})

// Update order status schema
export const UpdateOrderStatusBodySchema = z
    .object({
        status: z.nativeEnum(OrderStatus),
    })
    .strict()

// Query schema for filtering orders
export const GetOrdersQuerySchema = z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().default(10),
    status: z.nativeEnum(OrderStatus).optional(),
})

// Types
export type ReceiverType = z.infer<typeof ReceiverSchema>
export type ProductSKUSnapshotType = z.infer<typeof ProductSKUSnapshotSchema>
export type PaymentType = z.infer<typeof PaymentSchema>
export type OrderType = z.infer<typeof OrderSchema>
export type OrderDetailType = z.infer<typeof OrderDetailSchema>
export type CreateOrderBodyType = z.infer<typeof CreateOrderBodySchema>
export type GetOrdersResType = z.infer<typeof GetOrdersResSchema>
export type GetOrderParamsType = z.infer<typeof GetOrderParamsSchema>
export type UpdateOrderStatusBodyType = z.infer<typeof UpdateOrderStatusBodySchema>
export type GetOrdersQueryType = z.infer<typeof GetOrdersQuerySchema>
