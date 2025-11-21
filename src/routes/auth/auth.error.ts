import { NotFoundException, UnprocessableEntityException } from '@nestjs/common'

export const InvalidVerificationCode = new UnprocessableEntityException([
  {
    message: 'Error.Invalid verification code',
    path: 'code',
  },
])

export const InvalidVerificationTotpCode = new UnprocessableEntityException([
  {
    message: 'Error.Invalid TOTP verification code',
    path: 'totpCode',
  },
])

export const VerificationCodeHasExpired = new UnprocessableEntityException([
  {
    message: 'Error.Your verification code has expired',
    path: 'code',
  },
])

export const IsEmailUsed = new UnprocessableEntityException([
  {
    message: 'Error.This email is already in use',
    path: 'email',
  },
])

export const EmailNotFound = new NotFoundException([
  {
    message: 'Error.Email not found',
    path: 'email',
  },
])

export const PasswordIsNotCorrect = new UnprocessableEntityException([
  {
    message: 'Error.Password is incorrect',
    path: 'password',
  },
])

// --- New errors translated to English ---

export const AccountNotVerified = new UnprocessableEntityException([
  {
    message: 'Error.Account is not verified',
    path: 'totpCode or code',
  },
])

export const TwoFactorAuthenticationFailed = new UnprocessableEntityException('Error.Two-factor authentication failed')

export const InvalidRefreshToken = new UnprocessableEntityException([
  { message: 'Error.Invalid refresh token', path: 'refreshToken' },
])

export const SendOtpFailed = new UnprocessableEntityException([
  {
    message: 'Error.Failed to send OTP',
    path: 'code',
  },
])

export const PasswordCannotBeSameAsOld = new UnprocessableEntityException([
  {
    message: 'Error.Password cannot be the same as the old one',
    path: 'newPassword',
  },
])

export const OtpAlreadyExists = new UnprocessableEntityException([
  { message: 'Error.OTP already exists', path: 'code' },
])

export const UserNotFound = new UnprocessableEntityException([
  {
    message: 'Error.User not found',
    path: 'id',
  },
])

export const CodeNotFound = new UnprocessableEntityException([
  {
    message: 'Error.Code not found',
    path: 'code',
  },
])
