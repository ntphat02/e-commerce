import { Injectable, NotFoundException } from '@nestjs/common'
import { ProductTranslationRepo } from './product-translation.repo'
import { CreateProductTranslationBodyType, UpdateProductTranslationBodyType } from './product-translation.models'
import { isNotFoundPrismaError } from 'src/shared/helpers'

@Injectable()
export class ProductTranslationService {
  constructor(private readonly productTranslationRepo: ProductTranslationRepo) {}
  async findById(id: number) {
    const result = await this.productTranslationRepo.findById(id)
    if (!result) {
      throw new NotFoundException('Không tìm thấy')
    }

    return result
  }

  createProductTranslation({ data, createdById }: { data: CreateProductTranslationBodyType; createdById: number }) {
    return this.productTranslationRepo.create({ data, createdById })
  }

  async updateProductTranslation({
    data,
    updatedById,
    id,
  }: {
    data: UpdateProductTranslationBodyType
    updatedById: number
    id: number
  }) {
    try {
      const result = await this.productTranslationRepo.update({ data, updatedById, id })
      return result
    } catch (error) {
      if (isNotFoundPrismaError(error)) {
        throw new NotFoundException('Không tìm thấy sản phẩm để cập nhật')
      }
    }
  }

  async deleteProductTranslation({ id, deletedById }: { id: number; deletedById: number }) {
    try {
      await this.productTranslationRepo.delete({
        id,
        deletedById,
      })

      return 'Đã xóa thành công'
    } catch (error) {
      if (isNotFoundPrismaError(error)) {
        throw new NotFoundException('Không tìm thấy sản phẩm để xóa')
      }
    }
  }
}
