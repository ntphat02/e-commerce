import { Injectable, NotFoundException } from '@nestjs/common'
import { ProductRepo } from './product.repo'
import { GetProductQueryType } from './product.models'
import { I18nContext } from 'nestjs-i18n'

@Injectable()
export class ProductService {
  constructor(private readonly productRepo: ProductRepo) {}

  async list(props: { query: GetProductQueryType }) {
    const data = await this.productRepo.list({
      page: props.query.page,
      limit: props.query.limit,
      isPublic: true,
      languageId: I18nContext.current()?.lang as string,
    })
    return data
  }

  async getDeital(props: { productId: number }) {
    const product = await this.productRepo.getDeital({
      productId: props.productId,
      languageId: I18nContext.current()?.lang as string,
      isPublic: true,
    })
    if (!product) {
      throw new NotFoundException('Không tìm thấy sản phẩm')
    }
    return product
  }
}
