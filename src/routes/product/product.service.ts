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
      languageId: I18nContext.current()?.lang as string,
      isPublic: true,
      brandId: props.query.brandId,
      name: props.query.name,
      categories: props.query.categories,
      minPrice: props.query.minPrice,
      createdById: props.query.createdById,
      maxPrice: props.query.maxPrice,
      orderBy: props.query.orderBy,
      sortBy: props.query.sortBy,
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
