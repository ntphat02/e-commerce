import { Injectable } from '@nestjs/common'
import { I18nContext } from 'nestjs-i18n'
import { CartRepo } from './cart.repo'
import { AddToCartBodyType, DeleteCartBodyType, UpdateCartItemBodyType } from './cart.model'
import { PaginationQueryType } from 'src/shared/models/request.model'
import { NotFoundCartItemException } from './cart.error'

@Injectable()
export class CartService {
  constructor(private readonly cartRepo: CartRepo) {}

  getCart(userId: number, query: PaginationQueryType) {
    const languageId = I18nContext.current()?.lang as string
    return this.cartRepo.list2({
      userId,
      languageId,
      page: query.page,
      limit: query.limit,
    })
  }

  addToCart(userId: number, body: AddToCartBodyType) {
    return this.cartRepo.create(userId, body)
  }

  updateCartItem({ userId, body, cartItemId }: { userId: number; cartItemId: number; body: UpdateCartItemBodyType }) {
    return this.cartRepo.update({
      userId,
      body,
      cartItemId,
    })
  }

  async deleteCart(userId: number, body: DeleteCartBodyType) {
    const { count } = await this.cartRepo.deleteMany(userId, body.cartItemIds)
    return {
      message: `${count} item(s) deleted from cart`,
    }
  }

  async deleteCartItem(userId: number, cartItemId: number) {
    const { count } = await this.cartRepo.deleteMany(userId, [cartItemId])
    if (count === 0) {
      throw NotFoundCartItemException
    }
    return {
      message: 'Cart item deleted successfully',
    }
  }
}
