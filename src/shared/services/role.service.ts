import { RoleName } from '../constants/role.constant'
import { PrismaService } from './prisma.service'

export class RoleServices {
  private roleCache: number | null = null
  constructor(private prisma: PrismaService) {}

  async getClientRoleId() {
    if (this.roleCache) {
      return this.roleCache
    }

    const role = await this.prisma.role.findUniqueOrThrow({
      where: {
        name: RoleName.Client,
      },
    })

    this.roleCache = role.id
    return role.id
  }
}
