import { UnauthorizedException } from '@nestjs/common'

export const PasswordIsNotTrue = new UnauthorizedException([
  {
    message: "'Mật khẩu cũ không đúng'",
    path: 'password',
  },
])

export const NotCompareOldPassword = new UnauthorizedException([
  {
    message: "'Không được trùng mới mật khẩu cũ'",
    path: 'newPassword',
  },
])
