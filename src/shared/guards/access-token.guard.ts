import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, ForbiddenException } from '@nestjs/common'
import { TokenService } from '../services/token.service'
import { REQUEST_USER_KEY } from '../constants/auth.constant'
import { AccessTokenPayload } from '../types.jwt'
import { PrismaService } from '../services/prisma.service'

@Injectable()
export class AccessTokenAuthGuard implements CanActivate {
  constructor(
    private readonly tokenService: TokenService,
    private readonly prismaService: PrismaService,
  ) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest()

    const decodedToken = await this.extraAndValidateToken(request)
    await this.validateUserPermission(decodedToken, request)
    return true
  }

  //1 lấy access Token từ header
  private extraAccessTokenFromHeader(request: any): string {
    const accessToken = request.headers['authorization']?.split(' ')[1]

    if (!accessToken) {
      throw new UnauthorizedException('Error.MissingAccessToken')
    }
    return accessToken
  }

  //2 lấy ra thông tin
  private async extraAndValidateToken(request: any): Promise<AccessTokenPayload> {
    const accessToken = this.extraAccessTokenFromHeader(request)
    try {
      const decodedAccessToken = await this.tokenService.verifyAccessToken(accessToken)
      request[REQUEST_USER_KEY] = decodedAccessToken
      return decodedAccessToken
    } catch (error) {
      throw new UnauthorizedException('Error.InvailidAccessToken')
    }
  }

  //3 phần quyên
  private async validateUserPermission(decodedAccessToken: AccessTokenPayload, request: any): Promise<void> {
    const roleId = decodedAccessToken.roleId
    const path = request.route.path
    const method = request.method
    const role = await this.prismaService.role
      .findFirstOrThrow({
        where: {
          id: roleId,
          deletedAt: null,
        },
        include: {
          permissions: {
            where: {
              deletedAt: null,
              path,
              method,
            },
          },
        },
      })
      .catch(() => {
        throw new ForbiddenException()
      })

    const canAccess = role.permissions.some((permission) => permission.method === method && permission.path === path)
    if (!canAccess) {
      throw new ForbiddenException()
    }
  }
}
