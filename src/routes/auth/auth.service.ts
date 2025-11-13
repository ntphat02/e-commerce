import { Injectable, UnprocessableEntityException } from '@nestjs/common'
import { HashingService } from 'src/shared/services/hashing.service'
import { generateRandomOTP, isUniqueConstraintError } from 'src/shared/helpers'
import { RoleServices } from 'src/shared/services/role.service'
import { addMilliseconds } from 'date-fns'
import { AuthRepository } from './auth.respo'
import { RegisterBodyDTO } from './auth.dto'
import { SendOTPBodyType } from './auth.model'
import { ShareUserRepository } from 'src/shared/repositories/shared.user.repo'
import ms from 'ms'
import { OTP_EXPIRES_IN, TypeVerificationcode } from 'src/shared/constants/auth.constant'
import { log } from 'console'
import { EmailService } from 'src/shared/services/email.service'

@Injectable()
export class AuthService {
  constructor(
    private readonly hashingService: HashingService,
    private readonly authRepository: AuthRepository,
    private readonly roleService: RoleServices,
    private readonly sharedUserRepository: ShareUserRepository,
    private readonly emailService: EmailService,
  ) {}
  async register(body: RegisterBodyDTO) {
    try {
      const verificationCode = await this.authRepository.findUniqueVerificationCode({
        email: body.email,
        code: body.code,
        type: TypeVerificationcode.REGISTER,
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
