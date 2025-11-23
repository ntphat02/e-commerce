import { BadRequestException, ForbiddenException, Inject, Injectable, NotFoundException } from '@nestjs/common'
import { RoleRepo } from './role.repo'
import { CreateRoleBodyType, GetRolesQueryType, UpdateRoleBodyType } from './role.models'
import { ProhibitedActionOnBaseRoleException, RoleAlreadyExistsException } from './role.error'
import { isUniqueConstraintError } from 'src/shared/helpers'
import { RoleName } from 'src/shared/constants/role.constant'

@Injectable()
export class RoleService {
  constructor(private roleRepo: RoleRepo) {}

  async list(pagination: GetRolesQueryType) {
    const data = await this.roleRepo.list(pagination)
    return data
  }

  async findById(id: number) {
    const role = await this.roleRepo.findById(id)
    if (!role) {
      throw NotFoundException
    }
    return role
  }

  async create({ data, createdById }: { data: CreateRoleBodyType; createdById: number }) {
    try {
      const role = await this.roleRepo.create({
        createdById,
        data,
      })
      return role
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw RoleAlreadyExistsException
      }
      throw error
    }
  }

  /**
   * Kiểm tra xem role có phải là 1 trong 3 role cơ bản không
   */
  // private async verifyRole(roleId: number) {
  //   const role = await this.roleRepo.findById(roleId)
  //   if (!role) {
  //     throw NotFoundException
  //   }
  //   const baseRoles: string[] = [RoleName.Admin, RoleName.Client, RoleName.Seller]

  //   if (baseRoles.includes(role.name)) {
  //     throw ProhibitedActionOnBaseRoleException
  //   }
  // }

  async update({ id, data, updatedById }: { id: number; data: UpdateRoleBodyType; updatedById: number }) {
    try {
      const role = await this.roleRepo.findById(id)
      if (!role) {
        throw new NotFoundException()
      }
      if (role.name === RoleName.Admin) {
        throw new ForbiddenException('Không được cập nhật')
      }
      const updatedRole = await this.roleRepo.update({
        id,
        updatedById,
        data,
      })

      return updatedRole
    } catch (error) {
      // if (isNotFoundPrismaError(error)) {
      //   throw NotFoundRecordException
      // }
      // if (isUniqueConstraintPrismaError(error)) {
      //   throw RoleAlreadyExistsException
      // }
      // throw error
    }
  }

  async delete({ id, deletedById }: { id: number; deletedById: number }) {
    try {
      // await this.verifyRole(id)
      const role = await this.roleRepo.findById(id)
      if (!role) {
        throw new NotFoundException()
      }
      const arrayRoles: string[] = [RoleName.Admin, RoleName.Client, RoleName.Seller]
      if (arrayRoles.includes(role.name)) {
        throw new ForbiddenException('Không được Xóa')
      }
      await this.roleRepo.delete({
        id,
        deletedById,
      })

      return {
        message: 'Delete successfully',
      }
    } catch (error) {
      // if (isNotFoundPrismaError(error)) {
      //   throw NotFoundRecordException
      // }
      throw error
    }
  }
}
