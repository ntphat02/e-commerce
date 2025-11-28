import { Injectable } from '@nestjs/common'
import { PrismaService } from 'src/shared/services/prisma.service'

import { RoleType } from '../auth/auth.model'
import { PermissionType } from '../permission/permission.models'
import { UpdateProfileDTO } from './user.dto'
import { UserResType, UserType } from 'src/shared/models/shared-user.models'
type UserIncludeRolePermissionType = UserResType & { role: RoleType } & { permission: PermissionType[] }
type WhereUniqueType = { id: number; [key: string]: any } | { email: string; [key: string]: any }

@Injectable()
export class UserRepo {
  constructor(private prismaService: PrismaService) {}
  findUniqueIncludeRole(where: WhereUniqueType): Promise<UserIncludeRolePermissionType | null> {
    return this.prismaService.user.findUnique({
      where,
      include: {
        role: {
          include: {
            permissions: {
              where: { deletedAt: null },
            },
          },
        },
      },
    }) as any
  }
  updateProfile(where: WhereUniqueType, data: Partial<UserType>): Promise<UserResType> | null {
    return this.prismaService.user.update({
      where,
      data,
    })
  }

  findUnique(where: WhereUniqueType): Promise<UserType> {
    return this.prismaService.user.findUnique({
      where,
    }) as any
  }

  updateUser(where: WhereUniqueType, data: Partial<UserType>): Promise<UserType> | null {
    return this.prismaService.user.update({
      where,
      data,
    })
  }
}
