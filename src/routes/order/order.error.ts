import { BadRequestException, NotFoundException } from '@nestjs/common'

export const EmptyCartException = new BadRequestException({
    message: 'Giỏ hàng trống',
    code: 'EMPTY_CART',
})

export const InvalidCartItemsException = new BadRequestException({
    message: 'Một số sản phẩm trong giỏ hàng không hợp lệ',
    code: 'INVALID_CART_ITEMS',
})

export const OrderNotFoundException = new NotFoundException({
    message: 'Không tìm thấy đơn hàng',
    code: 'ORDER_NOT_FOUND',
})

export const InsufficientStockException = new BadRequestException({
    message: 'Không đủ hàng trong kho',
    code: 'INSUFFICIENT_STOCK',
})

export const ProductNotAvailableException = new BadRequestException({
    message: 'Sản phẩm không còn khả dụng',
    code: 'PRODUCT_NOT_AVAILABLE',
})
