import z, { email, string } from 'zod'
import { UserSchema } from 'src/shared/models/shared-user.models'
import { TypeVerificationcode } from 'src/shared/constants/auth.constant'

export const RegisterBodySchema = UserSchema.pick({
  email: true,
  name: true,
  phoneNumber: true,
  password: true,
})
  .extend({
    confirmPassword: z
      .string()
      .trim()
      .min(1, 'Vui lòng xác nhận mật khẩu')
      .pipe(z.string().min(6, 'Mật khẩu xác nhận phải từ 6 ký tự').max(100)),
    code: z.string().length(6), // Email OTP code
  })
  .strict()
  .superRefine(({ confirmPassword, password }, ctx) => {
    if (password !== confirmPassword) {
      ctx.addIssue({
        code: 'custom',
        message: 'Mật khẩu xác nhận không khớp',
        path: ['comfirmPassword'],
      })
    }
  })

export const RegisterResSchema = UserSchema.omit({
  password: true,
  totpSecret: true,
})

export const VerificationCode = z.object({
  id: z.number(),
  email: email(),
  code: z.string().length(6),
  type: z.enum([
    TypeVerificationcode.FORGOT_PASSWORD,
    TypeVerificationcode.REGISTER,
    TypeVerificationcode.LOGIN,
    TypeVerificationcode.DISABLE_2FA,
  ]),
  expiresAt: z.date(),
  createdAt: z.date(),
})

export const LoginBodySchema = UserSchema.pick({
  email: true,
  password: true,
})
  .extend({
    // totpCode: z.string().length(6).optional(), // 2FA code
    // code: z.string().length(6).optional(), // Email OTP code
    code: z
      .string()
      .trim()
      .min(1, 'Mã OTP không được để trống') // Bước 1: Check trống
      .pipe(
        z.string().length(6, 'Mã OTP phải có đúng 6 ký tự'), // Bước 2: Check độ dài
      ),
  })
  .strict()

export const LoginResSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
})

export const RefreshTokenBodySchema = z
  .object({
    refreshToken: z.string(),
  })
  .strict()

export const RefreshTokenSchema = z.object({
  token: z.string(),
  userId: z.number(),
  deviceId: z.number(),
  expiresAt: z.date(),
  createdAt: z.date(),
})
export const RefreshTokenResponSchema = LoginResSchema

export const SendOTPBodySchema = VerificationCode.pick({
  email: true,
  type: true,
}).strict()

export const DeviceSchema = z.object({
  id: z.number(),
  userId: z.number(),
  userAgent: z.string(),
  ip: z.string(),
  lastActive: z.date(),
  createdAt: z.date(),
  isActive: z.boolean(),
})

export const RoleSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string(),
  isActive: z.boolean(),
  createdById: z.number().nullable(),
  updatedById: z.number().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
  deletedById: z.number().nullable(),
})

export const GoogleAuthStateTypeSChema = DeviceSchema.pick({
  userAgent: true,
  ip: true,
})
export const GetAuthorizationUriResSchema = z.object({
  url: z.string(),
})

export const ForgotPasswordBodySchema = z
  .object({
    email: email(),
    code: string().length(6),
    newPassword: string().min(6).max(100),
    confirmNewPassword: string().min(6).max(100),
  })
  .strict()
  .superRefine(({ newPassword, confirmNewPassword }, ctx) => {
    if (newPassword !== confirmNewPassword) {
      ctx.addIssue({
        code: 'custom',
        message: 'Mật khẩu xác nhận không khớp',
        path: ['comfirmPassword'],
      })
    }
  })

export const changePasswordSchema = z
  .object({
    password: string().min(6).max(100),
    newPassword: string().min(6).max(100),
    confirmNewPassword: string().min(6).max(100),
  })

  .strict()
  .superRefine(({ confirmNewPassword, newPassword }, ctx) => {
    if (newPassword !== confirmNewPassword) {
      ctx.addIssue({
        code: 'custom',
        message: 'Mật khẩu xác nhận không khớp',
        path: ['comfirmPassword'],
      })
    }
  })

export const DisableTwoFABodySchema = z
  .object({
    totpCode: string().length(6).optional(),
    code: string().length(6).optional(),
  })
  .superRefine(({ totpCode, code }, ctx) => {
    const message = 'Bạn phải cung cấp mã xác thực 2FA hoặc mã OTP . Không được cung cấp cả 2 mã'
    if (totpCode !== undefined && code !== undefined) {
      ctx.addIssue({
        path: ['totpCode'],
        message,
        code: 'custom',
      })
      ctx.addIssue({
        path: ['code'],
        message,
        code: 'custom',
      })
    }
  })

export const TwoFAResSchema = z.object({
  sercet: z.string(),
  url: z.string(),
})

export type RegisterBodyTpe = z.infer<typeof RegisterBodySchema>
export type LoginType = z.infer<typeof LoginBodySchema>
export type LoginResType = z.infer<typeof LoginResSchema>
export type VerificationCodeType = z.infer<typeof VerificationCode>
export type SendOTPBodyType = z.infer<typeof SendOTPBodySchema>
export type RegisterResType = z.infer<typeof RegisterResSchema>
export type RoleType = z.infer<typeof RoleSchema>
export type DeviceType = z.infer<typeof DeviceSchema>
export type RefreshTokenBodyType = z.infer<typeof RefreshTokenBodySchema>
export type RefreshTokenType = z.infer<typeof RefreshTokenSchema>
export type RefreshTokenResponType = LoginResType
export type LogoutBodyType = z.infer<typeof RefreshTokenBodySchema>
export type GoogleAuthStateType = z.infer<typeof GoogleAuthStateTypeSChema>
export type GetAuthorizationUrlResType = z.infer<typeof GetAuthorizationUriResSchema>
export type DisableTwoFABodyType = z.infer<typeof DisableTwoFABodySchema>
export type ForgotPasswordBodyType = z.infer<typeof ForgotPasswordBodySchema>
export type changePasswordType = z.infer<typeof changePasswordSchema>
export type TwoFAResType = z.infer<typeof TwoFAResSchema>
