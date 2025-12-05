import { Injectable } from '@nestjs/common'
import { CreateBrandType, GetBrandQueryType, UpdateBrandType } from './brand.models'
import { BrandRepo } from './brand.repo'
import { isNotFoundError, isUniqueConstraintError } from 'src/shared/helpers'
import { BrandNotExistsException } from './brand.error'
import { I18nContext, I18nService } from 'nestjs-i18n'
import { I18nTranslations } from 'src/generated/i18n.generated'

@Injectable()
export class BrandService {
  constructor(private readonly brandRepo: BrandRepo) {}
  getList(pagination: GetBrandQueryType) {
    return this.brandRepo.getList(pagination, I18nContext.current()?.lang as string)
  }

  async findById(id: number) {
    try {
      const brand = await this.brandRepo.findById(id, I18nContext.current()?.lang as string)
      return brand
    } catch (error) {
      if (isNotFoundError(error)) {
        throw BrandNotExistsException
      }
      throw error
    }
  }

  async createBrand({ data, createdById }: { data: CreateBrandType; createdById: number }) {
    const brand = await this.brandRepo.create({ data, createdById })

    return brand
  }

  async updateBrand({ data, updatedById, id }: { data: UpdateBrandType; updatedById: number; id: number }) {
    try {
      const brand = await this.brandRepo.update({ data, updatedById, id })
      return brand
    } catch (error) {
      if (isNotFoundError(error)) {
        throw BrandNotExistsException
      }
    }
  }

  async deleteBrand({ deletedById, id }: { deletedById: number; id: number }) {
    try {
      await this.brandRepo.delete({ deletedById, id })

      return {
        message: 'Đã xóa thành công',
      }
    } catch (error) {
      if (isNotFoundError(error)) {
        throw BrandNotExistsException
      }
    }
  }
}
