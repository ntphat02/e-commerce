import { Injectable } from '@nestjs/common'
import { PrismaService } from 'src/shared/services/prisma.service'
import {
  CreatePermissionType,
  GetPermissionParamType,
  GetPermissionQueryType,
  GetPermissionResType,
  PermissionType,
  UpdatePermissionType,
} from './permission.models'
import { GetLanguageParamsType } from '../language/language.model'
@Injectable()
export class PermissionRepo {
  constructor(private readonly prismaService: PrismaService) {}
  async findList(pagination: GetPermissionQueryType): Promise<GetPermissionResType> {
    const skip = (pagination.page - 1) * pagination.limit
    const take = pagination.limit
    const [toTotalItems, data] = await Promise.all([
      this.prismaService.permission.count({
        where: {
          deletedAt: null,
        },
      }),

      this.prismaService.permission.findMany({
        where: {
          deletedAt: null,
        },
        skip,
        take,
      }),
    ])
    return {
      data,
      toTotalItems,
      page: pagination.page,
      limit: pagination.limit,
      totalPages: Math.ceil(toTotalItems / pagination.limit),
    } as any
  }

  findById(id: number) {
    return this.prismaService.permission.findFirstOrThrow({
      where: {
        id,
      },
    })
  }
  createPermission({
    data,
    createdById,
  }: {
    data: CreatePermissionType
    createdById: number
  }): Promise<PermissionType> {
    return this.prismaService.permission.create({
      data: {
        ...data,
        createdById,
      },
    }) as any
  }
  updatePermision({
    data,
    updatedById,
    id,
  }: {
    data: UpdatePermissionType
    updatedById: number
    id: number
  }): Promise<PermissionType> {
    return this.prismaService.permission.update({
      where: {
        id,
        deletedAt: null,
      },
      data: {
        ...data,
        updatedById,
      },
    }) as any
  }

  deletePermission(id: number, deleteSoft?: boolean) {
    return deleteSoft
      ? this.prismaService.permission.delete({
          where: {
            id,
          },
        })
      : (this.prismaService.permission.update({
          where: {
            id,
            deletedAt: null,
          },
          data: {
            deletedAt: new Date(),
          },
        }) as any)
  }
}
