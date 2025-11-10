import { Global, Module } from '@nestjs/common'
import { PrismaService } from './services/prisma.service'
import { HashingService } from './services/hashing.service'
import { TransformInterceptor } from './interceptor/transform.interceptor'
import { TokenService } from './services/token.service'
import { JwtModule } from '@nestjs/jwt'
import { AccessTokenAuthGuard } from './guards/access-token.guard'
import { ApiKeyGuard } from './guards/api-key.guard'
import { RoleServices } from './services/role.service'
const sharedService = [
  PrismaService,
  HashingService,
  TransformInterceptor,
  TokenService,
  AccessTokenAuthGuard,
  ApiKeyGuard,
  RoleServices,
]
@Global()
@Module({
  providers: sharedService,
  exports: sharedService,
  imports: [JwtModule],
})
export class SharedModule {}
