import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common'
import { CreatePermissionType, GetPermissionQueryType, UpdatePermissionType } from './permission.models'
import { PermissionRepo } from './perrmission.repo'
import { GetLanguageParamsType } from '../language/language.model'
import { isNotFoundError } from 'src/shared/helpers'
import { NotFoundPermission } from './permission.error'

@Injectable()
export class PermissionService {
  constructor(private readonly permissionRepo: PermissionRepo) {}
  async findList(pagination: GetPermissionQueryType) {
    try {
      return await this.permissionRepo.findList(pagination)
    } catch (error) {
      if (isNotFoundError(error)) {
        throw NotFoundPermission
      }
    }
  }
  async findById(id: number) {
    try {
      return await this.permissionRepo.findById(id)
    } catch (error) {
      if (isNotFoundError(error)) {
        throw NotFoundPermission
      }
    }
  }

  async createPermission({ data, createdById }: { data: CreatePermissionType; createdById: number }) {
    return await this.permissionRepo.createPermission({ data, createdById })
  }

  async updatePermision({ data, updatedById, id }: { data: UpdatePermissionType; updatedById: number; id: number }) {
    try {
      return await this.permissionRepo.updatePermision({ data, updatedById, id })
    } catch (error) {
      if (isNotFoundError(error)) {
        throw NotFoundPermission
      }
    }
  }

  async deletePermission(id: number) {
    await this.permissionRepo.deletePermission(id)
    return {
      message: 'Đã xóa thành công',
    }
  }
}
