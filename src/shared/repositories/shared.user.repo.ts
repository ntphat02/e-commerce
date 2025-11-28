import { Injectable } from '@nestjs/common'
import { PrismaService } from '../services/prisma.service'
import { UserType } from '../models/shared-user.models'
import { RoleType } from 'src/routes/auth/auth.model'
import { PermissionType } from 'src/routes/permission/permission.models'
type UserIncludeRolePermissionType = UserType & { role: RoleType } & { permission: PermissionType[] }
type WhereUniqueType = { id: number } | { email: string; [key: string]: any }
@Injectable()
export class ShareUserRepository {
  constructor(private readonly prismaService: PrismaService) {}
  async findUniphe(uniqueObject: { email: string } | { id: number }): Promise<UserType | null> {
    return this.prismaService.user.findUnique({
      where: uniqueObject,
    })
  }
}
