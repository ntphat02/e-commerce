import { BadRequestException, Injectable } from '@nestjs/common'
import {
  CreateBrandTranslationType,
  GetBrandTranslationParamType,
  UpdateBrandTranslationType,
} from './brand-translation.models'
import { BrandTranslationRepo } from './brand-translation.repo'
import { isNotFoundError } from 'src/shared/helpers'
import { BrandTranslationNotExistsException } from './brand-translation.error'
import { BrandNotExistsException } from '../brand.error'

@Injectable()
export class BrandTranslationService {
  constructor(private readonly brandTranslationRepo: BrandTranslationRepo) {}
  async findById(id: GetBrandTranslationParamType) {
    try {
      const result = await this.brandTranslationRepo.findById(id)
      return result
    } catch (error) {
      if (isNotFoundError(error)) {
        throw BrandTranslationNotExistsException
      }
    }
  }

  async creatBrandTranslation({ body, createdById }: { body: CreateBrandTranslationType; createdById: number }) {
    try {
      const brand = await this.brandTranslationRepo.create({ body, createdById })
      return brand
    } catch (error) {
      throw new BadRequestException(error.message)
    }
  }

  async updateBrandTranslation({
    body,
    updatedById,
    id,
  }: {
    body: UpdateBrandTranslationType
    updatedById: number
    id: number
  }) {
    try {
      const brand = await this.brandTranslationRepo.update({ body, updatedById, id })
      return brand
    } catch (error) {
      throw new BadRequestException(error.message)
    }
  }

  async deleteBrandTranslation({ deletedById, id }: { deletedById: number; id: number }) {
    try {
      await this.brandTranslationRepo.delete({ deletedById, id })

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
