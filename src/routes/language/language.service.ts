import { Injectable, UnprocessableEntityException } from '@nestjs/common'
import { LanguageRepo } from './language.repo'
import { CreateLanguageBodyType, GetLanguageParamsType, UpdateLanguageBodyType } from './language.model'
import { isNotFoundError, isUniqueConstraintError } from 'src/shared/helpers'
import { LanguageAlreadyExitsException, NotFoundLanguage } from './language.error'

@Injectable()
export class LanguageService {
  constructor(private readonly languageRepo: LanguageRepo) {}
  findAll() {
    return this.languageRepo.findAll()
  }

  async findById(id: string) {
    const language = await this.languageRepo.findById(id)
    if (!language) {
      throw NotFoundLanguage
    }
    return language
  }

  async createLanguage({ data, createdById }: { data: CreateLanguageBodyType; createdById: number }) {
    try {
      return await this.languageRepo.createLanguage({ createdById, data })
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw LanguageAlreadyExitsException
      }
      throw error
    }
  }

  async updateLanguage({ data, updatedById, id }: { data: UpdateLanguageBodyType; updatedById: number; id: string }) {
    try {
      const update = await this.languageRepo.updateLanguage({ data, updatedById, id })
      return update
    } catch (error) {
      if (isNotFoundError(error)) {
        throw NotFoundLanguage
      }
    }
  }

  async deleteLanguage(id: string) {
    //xóa cứng luôn không xóa mềm vì nếu xóa mềm sẽ tạo lại không được vì còn tồn tại

    try {
      await this.languageRepo.deleteLanguage(id, true)
      return {
        message: 'Đã xóa thành công',
      }
    } catch (error) {
      if (isNotFoundError(error)) {
        throw NotFoundLanguage
      }
    }
  }
}
