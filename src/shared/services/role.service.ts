import { Injectable } from '@nestjs/common'
import { RoleName } from '../constants/role.constant'
import { PrismaService } from './prisma.service'
@Injectable()
export class RoleServices {
  private roleCache: number | null = null
  constructor(private prismaService: PrismaService) {}

  async getClientRoleId() {
    if (this.roleCache) {
      return this.roleCache
    }

    const role = await this.prismaService.role.findUniqueOrThrow({
      where: {
        name: RoleName.Client,
      },
    })
    console.log(role)

    this.roleCache = role.id
    return role.id
  }
}
