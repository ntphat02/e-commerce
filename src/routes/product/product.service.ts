import { Injectable, NotFoundException } from '@nestjs/common'
import { ProductRepo } from './product.repo'
import {
  CreateProductBodyType,
  GetProductParamsType,
  GetProductQueryType,
  UpdateProductBodyType,
} from './product.models'
import { I18nContext } from 'nestjs-i18n'
import { isNotFoundPrismaError } from 'src/shared/helpers'

@Injectable()
export class ProductService {
  constructor(private readonly productRepo: ProductRepo) {}

  async list(query: GetProductQueryType) {
    const data = await this.productRepo.list(query, I18nContext.current()?.lang as string)
    return data
  }

  async findById(id: number) {
    const product = await this.productRepo.findById(id, I18nContext.current()?.lang as string)
    if (!product) {
      throw new NotFoundException('Không tìm thấy sản phẩm')
    }
  }

  createProduct({ data, createdById }: { data: CreateProductBodyType; createdById: number }) {
    return this.productRepo.create({ createdById, data })
  }

  async updateProduct({ data, updatedById, id }: { data: UpdateProductBodyType; updatedById: number; id: number }) {
    try {
      const result = await this.productRepo.update({ data, updatedById, id })
      return result
    } catch (error) {
      if (isNotFoundPrismaError(error)) {
        throw new NotFoundException('Không tìm thấy sản phẩm để cập nhật')
      }
    }
  }

  async deleteProduct({ id, deletedById }: { id: number; deletedById: number }) {
    try {
      await this.productRepo.delete({
        id,
        deletedById,
      })

      return {
        message: 'Đã xóa thành công',
      }
    } catch (error) {
      if (isNotFoundPrismaError(error)) {
        throw new NotFoundException('Không tìm thấy sản phẩm để xóa')
      }
    }
  }
}
