import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common'
import { ZodSerializerDto } from 'nestjs-zod'
import { OrderService } from './order.service'
import { ActiveUser } from 'src/shared/decorators/active-user.decorator'
import {
    CreateOrderBodyDTO,
    GetOrderParamsDTO,
    GetOrdersQueryDTO,
    GetOrdersResDTO,
    OrderDetailDTO,
    UpdateOrderStatusBodyDTO,
} from './order.dto'

@Controller('order')
export class OrderController {
    constructor(private readonly orderService: OrderService) { }

    @Post()
    @ZodSerializerDto(OrderDetailDTO)
    createOrder(@ActiveUser('userId') userId: number, @Body() body: CreateOrderBodyDTO) {
        return this.orderService.createOrder(userId, body)
    }

    @Get()
    @ZodSerializerDto(GetOrdersResDTO)
    getOrders(@ActiveUser('userId') userId: number, @Query() query: GetOrdersQueryDTO) {
        return this.orderService.getOrders(userId, query)
    }

    @Get(':orderId')
    @ZodSerializerDto(OrderDetailDTO)
    getOrderDetail(@ActiveUser('userId') userId: number, @Param() params: GetOrderParamsDTO) {
        return this.orderService.getOrderDetail(userId, params.orderId)
    }

    @Patch(':orderId/status')
    @ZodSerializerDto(OrderDetailDTO)
    updateOrderStatus(
        @ActiveUser('userId') userId: number,
        @Param() params: GetOrderParamsDTO,
        @Body() body: UpdateOrderStatusBodyDTO,
    ) {
        return this.orderService.updateOrderStatus(userId, params.orderId, body)
    }
}
