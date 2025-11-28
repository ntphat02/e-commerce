import { Injectable, UnauthorizedException } from '@nestjs/common'
import { UserRepo } from './user.repo'
import { IsPublic } from 'src/shared/decorators/auth.decorator'
import { UserType } from 'src/shared/models/shared-user.models'
import { UpdateUserBodyType } from './uesr.models'
import { isNotFoundError, isUniqueConstraintError } from 'src/shared/helpers'
import { UserNotFound } from '../auth/auth.error'
import { changePasswordType } from '../auth/auth.model'
import { HashingService } from 'src/shared/services/hashing.service'
import { NotCompareOldPassword, PasswordIsNotTrue } from './user.error'
import { log } from 'node:console'

@Injectable()
export class UserService {
  constructor(
    private readonly userRepo: UserRepo,
    private readonly hashingService: HashingService,
  ) {}
  @IsPublic()
  async readProfile(userId: number) {
    return await this.userRepo.findUniqueIncludeRole({
      id: userId,
      deletedAt: null,
    })
  }

  async updateProfile({ body, userId }: { body: UpdateUserBodyType; userId: number }) {
    try {
      return await this.userRepo.updateProfile(
        {
          id: userId,
          deletedAt: null,
        },
        {
          ...body,
          updatedById: userId,
        },
      )
    } catch (error) {
      if (isNotFoundError(error)) {
        throw UserNotFound
      }
      throw error
    }
  }

  async changepassword({ body, id }: { body: changePasswordType; id: number }) {
    const user = await this.userRepo.findUnique({ id })
    if (!user) {
      throw UserNotFound
    }

    const checkPassword = await this.hashingService.compare(body.password, user.password)
    if (!checkPassword) {
      throw PasswordIsNotTrue
    }

    const checkComprePasswrod = await this.hashingService.compare(body.newPassword, user.password)

    if (checkComprePasswrod) {
      throw NotCompareOldPassword
    }

    const hashingNewPassword = await this.hashingService.hash(body.newPassword)

    await this.userRepo.updateUser({ id: user.id }, { password: hashingNewPassword })
    return {
      message: 'Đã mật khẩu thành công',
    }
  }
}
