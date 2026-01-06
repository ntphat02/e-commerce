import { Injectable } from '@nestjs/common'
import { OrderStatus, PaymentStatus, Prisma } from '@prisma/client'
import {
    EmptyCartException,
    InsufficientStockException,
    InvalidCartItemsException,
    OrderNotFoundException,
    ProductNotAvailableException,
} from './order.error'
import {
    CreateOrderBodyType,
    GetOrdersQueryType,
    GetOrdersResType,
    OrderDetailType,
    UpdateOrderStatusBodyType,
} from './order.model'
import { PrismaService } from 'src/shared/services/prisma.service'
import { ALL_LANGUAGE_CODE } from 'src/shared/constants/other.constant'

@Injectable()
export class OrderRepo {
    constructor(private readonly prismaService: PrismaService) { }

    async create(userId: number, body: CreateOrderBodyType, languageId: string): Promise<OrderDetailType> {
        // Use transaction to ensure data consistency
        return this.prismaService.$transaction(async (tx) => {
            // 1. Get cart items with product and SKU info
            const cartItems = await tx.cartItem.findMany({
                where: {
                    id: { in: body.cartItemIds },
                    userId,
                },
                include: {
                    sku: {
                        include: {
                            product: {
                                include: {
                                    productTranslations: {
                                        where: {
                                            deletedAt: null,
                                            ...(languageId !== ALL_LANGUAGE_CODE ? { languageId } : {}),
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
            })

            // 2. Validate cart items
            if (cartItems.length === 0) {
                throw EmptyCartException
            }

            if (cartItems.length !== body.cartItemIds.length) {
                throw InvalidCartItemsException
            }

            // 3. Validate products and stock
            const invalidItems: string[] = []
            const outOfStockItems: string[] = []

            for (const item of cartItems) {
                const { sku, quantity } = item
                const product = sku.product

                // Check if product exists and is available
                if (
                    !product ||
                    product.deletedAt !== null ||
                    product.publishedAt === null ||
                    (product.publishedAt !== null && product.publishedAt > new Date())
                ) {
                    invalidItems.push(sku.value)
                    continue
                }

                // Check stock
                if (sku.stock < quantity) {
                    outOfStockItems.push(sku.value)
                }
            }

            if (invalidItems.length > 0) {
                throw ProductNotAvailableException
            }

            if (outOfStockItems.length > 0) {
                throw InsufficientStockException
            }

            // 4. Get shop ID (creator of the first product)
            const shopId = cartItems[0].sku.product.createdById

            // 5. Create payment record
            const payment = await tx.payment.create({
                data: {
                    status: PaymentStatus.PENDING,
                },
            })

            // 6. Create order
            const order = await tx.order.create({
                data: {
                    userId,
                    status: OrderStatus.PENDING_PAYMENT,
                    receiver: body.receiver as any,
                    shopId,
                    paymentId: payment.id,
                    createdById: userId,
                },
            })

            // 7. Create product SKU snapshots
            const snapshots = await Promise.all(
                cartItems.map((item) => {
                    const { sku, quantity } = item
                    const product = sku.product

                    return tx.productSKUSnapshot.create({
                        data: {
                            productName: product.name,
                            skuPrice: sku.price,
                            image: sku.image,
                            skuValue: sku.value,
                            quantity,
                            skuId: sku.id,
                            productId: product.id,
                            orderId: order.id,
                            productTranslations: product.productTranslations as any,
                        },
                    })
                }),
            )

            // 8. Update SKU stock
            await Promise.all(
                cartItems.map((item) =>
                    tx.sKU.update({
                        where: { id: item.skuId },
                        data: {
                            stock: {
                                decrement: item.quantity,
                            },
                        },
                    }),
                ),
            )

            // 9. Delete cart items
            await tx.cartItem.deleteMany({
                where: {
                    id: { in: body.cartItemIds },
                    userId,
                },
            })

            // 10. Return order detail
            return {
                id: order.id,
                userId: order.userId,
                status: order.status,
                receiver: order.receiver as any,
                shopId: order.shopId,
                paymentId: order.paymentId,
                createdById: order.createdById,
                updatedById: order.updatedById,
                deletedById: order.deletedById,
                deletedAt: order.deletedAt ? order.deletedAt.toISOString() : null,
                createdAt: order.createdAt.toISOString(),
                updatedAt: order.updatedAt.toISOString(),
                items: snapshots.map((s) => ({
                    id: s.id,
                    productName: s.productName,
                    skuPrice: s.skuPrice,
                    image: s.image,
                    skuValue: s.skuValue,
                    quantity: s.quantity,
                    productTranslations: s.productTranslations as any,
                })),
                payment: {
                    id: payment.id,
                    status: payment.status,
                    createdAt: payment.createdAt.toISOString(),
                    updatedAt: payment.updatedAt.toISOString(),
                },
                user: await this.getUserInfo(tx, userId),
                shop: shopId ? await this.getUserInfo(tx, shopId) : null,
            } as OrderDetailType
        })
    }

    private async getUserInfo(tx: Prisma.TransactionClient, userId: number) {
        const user = await tx.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                name: true,
                email: true,
                phoneNumber: true,
                avatar: true,
            },
        })
        return user as any
    }

    async findById(orderId: number, userId: number, languageId: string): Promise<OrderDetailType> {
        const order = await this.prismaService.order.findFirst({
            where: {
                id: orderId,
                userId,
                deletedAt: null,
            },
            include: {
                items: true,
                payment: true,
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        phoneNumber: true,
                        avatar: true,
                    },
                },
                shop: {
                    select: {
                        id: true,
                        name: true,
                        avatar: true,
                    },
                },
            },
        })

        if (!order) {
            throw OrderNotFoundException
        }

        return {
            id: order.id,
            userId: order.userId,
            status: order.status,
            receiver: order.receiver as any,
            shopId: order.shopId,
            paymentId: order.paymentId,
            createdById: order.createdById,
            updatedById: order.updatedById,
            deletedById: order.deletedById,
            deletedAt: order.deletedAt ? order.deletedAt.toISOString() : null,
            createdAt: order.createdAt.toISOString(),
            updatedAt: order.updatedAt.toISOString(),
            items: order.items.map((item) => ({
                id: item.id,
                productName: item.productName,
                skuPrice: item.skuPrice,
                image: item.image,
                skuValue: item.skuValue,
                quantity: item.quantity,
                productTranslations: item.productTranslations as any,
            })),
            payment: {
                id: order.payment.id,
                status: order.payment.status,
                createdAt: order.payment.createdAt.toISOString(),
                updatedAt: order.payment.updatedAt.toISOString(),
            },
            user: order.user as any,
            shop: order.shop as any,
        } as OrderDetailType
    }

    async findMany(userId: number, query: GetOrdersQueryType, languageId: string): Promise<GetOrdersResType> {
        const { page, limit, status } = query
        const skip = (page - 1) * limit

        const where: Prisma.OrderWhereInput = {
            userId,
            deletedAt: null,
            ...(status ? { status } : {}),
        }

        const [orders, totalItems] = await Promise.all([
            this.prismaService.order.findMany({
                where,
                include: {
                    items: true,
                    payment: true,
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            phoneNumber: true,
                            avatar: true,
                        },
                    },
                    shop: {
                        select: {
                            id: true,
                            name: true,
                            avatar: true,
                        },
                    },
                },
                orderBy: {
                    createdAt: 'desc',
                },
                skip,
                take: limit,
            }),
            this.prismaService.order.count({ where }),
        ])

        return {
            data: orders.map((order) => ({
                id: order.id,
                userId: order.userId,
                status: order.status,
                receiver: order.receiver as any,
                shopId: order.shopId,
                paymentId: order.paymentId,
                createdById: order.createdById,
                updatedById: order.updatedById,
                deletedById: order.deletedById,
                deletedAt: order.deletedAt ? order.deletedAt.toISOString() : null,
                createdAt: order.createdAt.toISOString(),
                updatedAt: order.updatedAt.toISOString(),
                items: order.items.map((item) => ({
                    id: item.id,
                    productName: item.productName,
                    skuPrice: item.skuPrice,
                    image: item.image,
                    skuValue: item.skuValue,
                    quantity: item.quantity,
                    productTranslations: item.productTranslations as any,
                })),
                payment: {
                    id: order.payment.id,
                    status: order.payment.status,
                    createdAt: order.payment.createdAt.toISOString(),
                    updatedAt: order.payment.updatedAt.toISOString(),
                },
                user: order.user as any,
                shop: order.shop as any,
            })) as OrderDetailType[],
            totalItems,
            page,
            limit,
            totalPages: Math.ceil(totalItems / limit),
        }
    }

    async updateStatus(orderId: number, userId: number, body: UpdateOrderStatusBodyType): Promise<OrderDetailType> {
        // Check if order exists and belongs to user
        const existingOrder = await this.prismaService.order.findFirst({
            where: {
                id: orderId,
                userId,
                deletedAt: null,
            },
        })

        if (!existingOrder) {
            throw OrderNotFoundException
        }

        // Update order status
        await this.prismaService.order.update({
            where: { id: orderId },
            data: {
                status: body.status,
                updatedById: userId,
            },
        })

        // Return updated order
        return this.findById(orderId, userId, ALL_LANGUAGE_CODE)
    }
}
