import { Injectable, UnprocessableEntityException } from '@nestjs/common'
import { HashingService } from 'src/shared/services/hashing.service'
import { generateRandomOTP, isUniqueConstraintError } from 'src/shared/helpers'
import { RoleServices } from 'src/shared/services/role.service'
import { addMilliseconds } from 'date-fns'
import { AuthRepository } from './auth.respo'
import { LoginBodyDTO, RegisterBodyDTO } from './auth.dto'
import { LoginResType, LoginType, SendOTPBodyType } from './auth.model'
import { ShareUserRepository } from 'src/shared/repositories/shared.user.repo'
import ms from 'ms'
import { OTP_EXPIRES_IN, TypeVerificationcode } from 'src/shared/constants/auth.constant'
import { log } from 'console'
import { EmailService } from 'src/shared/services/email.service'
import { TokenService } from 'src/shared/services/token.service'
import { AccessTokenPayloadCreate } from 'src/shared/types.jwt'
import envConfig from 'src/shared/config'

@Injectable()
export class AuthService {
  constructor(
    private readonly hashingService: HashingService,
    private readonly authRepository: AuthRepository,
    private readonly roleService: RoleServices,
    private readonly sharedUserRepository: ShareUserRepository,
    private readonly emailService: EmailService,
    private readonly tokenService: TokenService,
  ) {}
  async register(body: RegisterBodyDTO) {
    try {
      const verificationCode = await this.authRepository.findUniqueVerificationCode({
        email: body.email,
        code: body.code,
        type: TypeVerificationcode.REGISTER,
      })
      console.log('verificationCode', verificationCode)

      // không tìm thấy
      if (!verificationCode) {
        throw new UnprocessableEntityException([
          {
            message: 'Mã xác nhận không hợp lệ',
            path: 'code',
          },
        ])
      }

      //hết hạn
      if (verificationCode.expiresAt < new Date()) {
        throw new UnprocessableEntityException([
          {
            message: 'Mã xác nhận đã hết hạn',
            path: 'code',
          },
        ])
      }

      const hashedPassword = await this.hashingService.hash(body.password)
      const clientRoleId = await this.roleService.getClientRoleId()
      return await this.authRepository.createUser({
        email: body.email,
        name: body.name,
        phoneNumber: body.phoneNumber,
        password: hashedPassword,
        roleId: clientRoleId,
      })
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw new UnprocessableEntityException([
          {
            path: 'email',
            message: 'Email đã được sử dụng',
          },
        ])
      }
      throw error
    }
  }

  async login(body: LoginType & { userAgent: string; ip: string }) {
    // kiểm tra gmail
    const user = await this.authRepository.findUnipheUserIncludeRole({
      email: body.email,
    })

    if (!user) {
      throw new UnprocessableEntityException([
        {
          message: 'Email không tồn tại',
          code: 'email',
        },
      ])
    }
    // kiểm tra password
    const password = await this.hashingService.compare(body.password, user.password)
    if (!password) {
      throw new UnprocessableEntityException([
        {
          message: 'Mật khẩu không đúng',
          code: 'password',
        },
      ])
    }
    //tạo device và token

    const device = await this.authRepository.createDevice({
      userId: user.id,
      userAgent: body.userAgent,
      ip: body.ip,
    })
    const tokens = await this.generateTokens({
      userId: user.id,
      deviceId: device.id,
      roleId: user.roleId,
      roleName: user.role.name,
    })
    return tokens
  }

  async generateTokens({ userId, deviceId, roleId, roleName }: AccessTokenPayloadCreate) {
    const [accessToken, refreshToken] = await Promise.all([
      this.tokenService.signAccessToken({
        userId,
        deviceId,
        roleId,
        roleName,
      }),
      this.tokenService.signRefreshToken({ userId }),
    ])

    const decodedRefreshToken = await this.tokenService.verifyRefreshToken(refreshToken)

    await this.authRepository.createRefreshToken({
      token: refreshToken,
      userId,
      expiresAt: new Date(decodedRefreshToken.exp * 1000),
      deviceId,
    })

    return { accessToken, refreshToken }
  }

  async sendOTP(body: SendOTPBodyType) {
    // kiểm tra email có tồn tại không
    const user = await this.sharedUserRepository.findUniphe({
      email: body.email,
    })

    if (user) {
      throw new UnprocessableEntityException([
        {
          path: 'email',
          message: 'Email đã được sử dụng',
        },
      ])
    }

    const otp = generateRandomOTP()

    const verificationCode = await this.authRepository.createOTPVerificationToken({
      email: body.email,
      code: otp,
      type: body.type,
      expiresAt: addMilliseconds(new Date(), ms(OTP_EXPIRES_IN)),
    })

    //3 gửi otp
    const { error } = await this.emailService.sendOTP({
      email: body.email,
      code: otp,
    })

    if (error) {
      throw new UnprocessableEntityException([
        {
          message: 'Gửi mã OTP thất bại',
          path: 'code',
        },
      ])
    }

    return verificationCode
    //tạo otp
  }
}
