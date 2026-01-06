import { Injectable } from '@nestjs/common'
import { I18nContext } from 'nestjs-i18n'
import { OrderRepo } from './order.repo'
import { CreateOrderBodyType, GetOrdersQueryType, UpdateOrderStatusBodyType } from './order.model'

@Injectable()
export class OrderService {
    constructor(private readonly orderRepo: OrderRepo) { }

    createOrder(userId: number, body: CreateOrderBodyType) {
        const languageId = I18nContext.current()?.lang as string
        return this.orderRepo.create(userId, body, languageId)
    }

    getOrders(userId: number, query: GetOrdersQueryType) {
        const languageId = I18nContext.current()?.lang as string
        return this.orderRepo.findMany(userId, query, languageId)
    }

    getOrderDetail(userId: number, orderId: number) {
        const languageId = I18nContext.current()?.lang as string
        return this.orderRepo.findById(orderId, userId, languageId)
    }

    updateOrderStatus(userId: number, orderId: number, body: UpdateOrderStatusBodyType) {
        return this.orderRepo.updateStatus(orderId, userId, body)
    }
}
