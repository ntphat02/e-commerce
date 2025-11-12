import { ConflictException, Injectable, UnprocessableEntityException } from '@nestjs/common'
import { HashingService } from 'src/shared/services/hashing.service'
import { generateRandomOTP, isUniqueConstraintError } from 'src/shared/helpers'
import { RoleServices } from 'src/shared/services/role.service'
import { addMilliseconds } from 'date-fns'
import { AuthRepository } from './auth.respon'
import { RegisterBodyDTO } from './auth.dto'
import { SendOTPBodyType } from './auth.model'
import { ShareUserRepository } from 'src/shared/repositories/shared.user.repo'
import ms from 'ms'
import envConfig from 'src/shared/config'
import { OTP_EXPIRES_IN } from 'src/shared/constants/auth.constant'

@Injectable()
export class AuthService {
  constructor(
    private readonly hashingService: HashingService,
    private readonly authRepository: AuthRepository,
    private readonly roleService: RoleServices,
    private readonly sharedUserRepository: ShareUserRepository,
  ) {}
  async register(body: RegisterBodyDTO) {
    try {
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

    return verificationCode
    //tạo otp
  }
}
