import { createZodDto } from 'nestjs-zod'
import {
    CreateOrderBodySchema,
    GetOrderParamsSchema,
    GetOrdersQuerySchema,
    GetOrdersResSchema,
    OrderDetailSchema,
    OrderSchema,
    UpdateOrderStatusBodySchema,
} from './order.model'

export class OrderDTO extends createZodDto(OrderSchema) { }

export class OrderDetailDTO extends createZodDto(OrderDetailSchema) { }

export class CreateOrderBodyDTO extends createZodDto(CreateOrderBodySchema) { }

export class GetOrdersResDTO extends createZodDto(GetOrdersResSchema) { }

export class GetOrderParamsDTO extends createZodDto(GetOrderParamsSchema) { }

export class UpdateOrderStatusBodyDTO extends createZodDto(UpdateOrderStatusBodySchema) { }

export class GetOrdersQueryDTO extends createZodDto(GetOrdersQuerySchema) { }
