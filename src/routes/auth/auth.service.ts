import { Injectable, UnprocessableEntityException } from '@nestjs/common'
import { HashingService } from 'src/shared/services/hashing.service'
import { generateRandomOTP, isUniqueConstraintError } from 'src/shared/helpers'
import { RoleServices } from 'src/shared/services/role.service'
import { addMilliseconds } from 'date-fns'
import { AuthRepository } from './auth.respo'
import { LoginBodyDTO, RegisterBodyDTO } from './auth.dto'
import {
  DisableTwoFABodyType,
  ForgotPasswordBodyType,
  LoginResType,
  LoginType,
  RefreshTokenBodyType,
  SendOTPBodyType,
} from './auth.model'
import { ShareUserRepository } from 'src/shared/repositories/shared.user.repo'
import ms from 'ms'
import { OTP_EXPIRES_IN, TypeVerificationcode } from 'src/shared/constants/auth.constant'
import { log } from 'console'
import { EmailService } from 'src/shared/services/email.service'
import { TokenService } from 'src/shared/services/token.service'
import { AccessTokenPayloadCreate } from 'src/shared/types.jwt'
import envConfig from 'src/shared/config'
import { TwoFactorAuthService } from 'src/shared/services/2fa.service'
import { email, number } from 'zod'

@Injectable()
export class AuthService {
  constructor(
    private readonly hashingService: HashingService,
    private readonly authRepository: AuthRepository,
    private readonly roleService: RoleServices,
    private readonly sharedUserRepository: ShareUserRepository,
    private readonly emailService: EmailService,
    private readonly tokenService: TokenService,
    private readonly twoFactorAuthService: TwoFactorAuthService,
  ) {}

  async verificationCode({ email, code, type }: { email: string; code: string; type: TypeVerificationcode }) {
    const verificationCode = await this.authRepository.findUniqueVerificationCode({
      email_code_type: {
        email,
        code,
        type,
      },
    })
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
    return verificationCode
  }

  async register(body: RegisterBodyDTO) {
    try {
      await this.verificationCode({
        email: body.email,
        code: body.code,
        type: TypeVerificationcode.REGISTER,
      })

      const hashedPassword = await this.hashingService.hash(body.password)
      const clientRoleId = await this.roleService.getClientRoleId()
      const [user] = await Promise.all([
        this.authRepository.createUser({
          email: body.email,
          name: body.name,
          phoneNumber: body.phoneNumber,
          password: hashedPassword,
          roleId: clientRoleId,
        }),
        this.authRepository.deleteVerificationCode({
          email_code_type: {
            email: body.email,
            code: body.code,
            type: TypeVerificationcode.REGISTER,
          },
        }),
      ])
      return user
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

    // kiểm tra  totpsecret
    if (user.totpSecret) {
      if (!body.totpCode && !body.code) {
        throw new UnprocessableEntityException({
          message: 'Bạn chưa xác thực tài khoản',
          path: 'totpCode or code ',
        })
      }

      if (body.totpCode) {
        const isVaild = this.twoFactorAuthService.verifyTOTP({
          email: body.email,
          secret: user.totpSecret,
          token: body.totpCode,
        })

        if (!isVaild) {
          throw new UnprocessableEntityException('Xác thực 2 lớp thất bại')
        }
      } else if (body.code) {
        await this.verificationCode({
          email: user.email,
          code: body.code,
          type: TypeVerificationcode.LOGIN,
        })
      }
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

  async refreshToken({ refreshToken, userAgent, ip }: RefreshTokenBodyType & { userAgent: string; ip: string }) {
    try {
      //kiểm tra token có hợp lệ không
      const { userId } = await this.tokenService.verifyRefreshToken(refreshToken)

      // kiểm tra token có tồn tại không

      const refreshTokenDb = await this.authRepository.findRefreshTokenWithUserAndRole({ token: refreshToken })

      // nếu không có
      if (!refreshTokenDb) {
        throw new UnprocessableEntityException('Refresh token không hợp lệ')
      }

      const {
        deviceId,
        user: { roleId, name: roleName },
      } = refreshTokenDb

      const $updateDevice = this.authRepository.updateDevice(deviceId, { userAgent, ip })
      const $deleteRefreshToken = this.authRepository.deleteRefreshToken({ token: refreshToken })
      const $token = this.generateTokens({ userId, deviceId, roleId, roleName })
      // //promise all
      const [, , tokens] = await Promise.all([$updateDevice, $deleteRefreshToken, $token])

      return tokens
    } catch (error) {
      if (error instanceof UnprocessableEntityException) {
        throw error
      }
      throw new UnprocessableEntityException(' Refresh token không hợp lệ')
    }
  }

  async sendOTP(body: SendOTPBodyType) {
    // kiểm tra email có tồn tại không
    const user = await this.sharedUserRepository.findUniphe({
      email: body.email,
    })

    if (body.type === TypeVerificationcode.REGISTER && user) {
      throw new UnprocessableEntityException('Email đã tồn tại')
    }

    if (body.type === TypeVerificationcode.FORGOT_PASSWORD && !user) {
      throw new UnprocessableEntityException('Email không tồn tại')
    }

    const otp = generateRandomOTP()

    await this.authRepository.createOTPVerificationToken({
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

    return {
      message: 'Gửi mã OTP thành công',
    }
    //tạo otp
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

  async logout(refreshToken: string) {
    try {
      const { userId } = await this.tokenService.verifyRefreshToken(refreshToken)

      const deleteRefreshToken = await this.authRepository.deleteRefreshToken({ token: refreshToken })
      const { deviceId } = deleteRefreshToken
      await this.authRepository.updateDevice(deviceId, { isActive: false })
      return {
        message: 'Đăng xuất thành công',
      }
    } catch (error) {
      throw new UnprocessableEntityException(' Refresh token không hợp lệ')
    }
  }

  async forgotPassword(body: ForgotPasswordBodyType) {
    const { email, code, newPassword } = body
    const user = await this.sharedUserRepository.findUniphe({ email })

    if (!user) {
      throw new UnprocessableEntityException('Email không tồn tại')
    }

    await this.verificationCode({
      email,
      code,
      type: TypeVerificationcode.FORGOT_PASSWORD,
    })

    const isSamePassword = await this.hashingService.compare(newPassword, user.password)
    if (isSamePassword) {
      throw new UnprocessableEntityException('Không được giống password cũ')
    }

    const hashedPassword = await this.hashingService.hash(newPassword)

    await Promise.all([
      this.authRepository.updateUser({ id: user.id }, { password: hashedPassword }),
      this.authRepository.deleteVerificationCode({
        email_code_type: {
          email: body.email,
          code: body.code,
          type: TypeVerificationcode.REGISTER,
        },
      }),
    ])
    return {
      message: 'Đổi mật khẩu thành công',
    }
  }

  async setupTwoFactorAuth(userId: number) {
    // kiểm tra uesr
    const user = await this.sharedUserRepository.findUniphe({ id: userId })
    if (!user) {
      throw new UnprocessableEntityException('Email không tồn tại')
    }

    if (user.totpSecret) {
      throw new UnprocessableEntityException('OTP đã tồn tại')
    }

    const { secret, uri } = this.twoFactorAuthService.generateTOTPSecret(user.email)
    const UriandSecret = uri + secret

    await this.authRepository.updateUser({ id: userId }, { totpSecret: secret })

    return UriandSecret
  }

  async disableTwoFactorAuth(body: DisableTwoFABodyType & { userId: number }) {
    //kiểm tra user có tồn tại không
    const { userId, totpCode, code } = body
    const user = await this.sharedUserRepository.findUniphe({ id: userId })
    if (!user) {
      throw new UnprocessableEntityException('Không tìm thấy người dùng')
    }
    // nếu không có totpCode
    if (!user.totpSecret) {
      throw new UnprocessableEntityException('Xác tìm thấy mã')
    }

    // kiểm tra totp có hợp lệ không
    if (totpCode) {
      const isVaild = this.twoFactorAuthService.verifyTOTP({
        email: user.email,
        secret: user.totpSecret,
        token: totpCode,
      })
      if (!isVaild) {
        throw new UnprocessableEntityException({
          message: 'Mã xác nhận không hợp lệ',
          path: 'totpCode',
        })
      }
    } else if (code) {
      await this.verificationCode({
        email: user.email,
        code,
        type: TypeVerificationcode.DISABLE_2FA,
      })
    }
    await this.authRepository.updateUser({ id: userId }, { totpSecret: null })

    return {
      message: 'Đã tắt 2FA thành công ',
    }
  }
}
