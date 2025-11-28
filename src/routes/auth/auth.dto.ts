import { createZodDto } from 'nestjs-zod'
import {
  LoginBodySchema,
  LoginResSchema,
  RefreshTokenBodySchema,
  RegisterBodySchema,
  RegisterResSchema,
  SendOTPBodySchema,
  GetAuthorizationUriResSchema,
  ForgotPasswordBodySchema,
  TwoFAResSchema,
  DisableTwoFABodySchema,
  changePasswordSchema,
} from './auth.model'

export class RegisterBodyDTO extends createZodDto(RegisterBodySchema) {}
export class RegisterResponseDTO extends createZodDto(RegisterResSchema) {}
export class SendOTPBodyDTO extends createZodDto(SendOTPBodySchema) {}
export class LoginBodyDTO extends createZodDto(LoginBodySchema) {}
export class LoginResponseDTO extends createZodDto(LoginResSchema) {}
export class RefreshTokenBodyDTO extends createZodDto(RefreshTokenBodySchema) {}
export class RefreshTokenResponseDTO extends createZodDto(LoginResSchema) {}
export class LogoutBodyDTO extends createZodDto(RefreshTokenBodySchema) {}
export class GetAuthorizationUrlResDTO extends createZodDto(GetAuthorizationUriResSchema) {}
export class ForgotPasswordBodyDTO extends createZodDto(ForgotPasswordBodySchema) {}
export class changePasswordDTO extends createZodDto(changePasswordSchema) {}

export class DisableTwoFABodyDTO extends createZodDto(DisableTwoFABodySchema) {}
export class Two2FABodyResDTO extends createZodDto(TwoFAResSchema) {}
