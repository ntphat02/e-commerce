import z, { email } from 'zod'
import { UserSchema } from 'src/shared/models/shared-user.models'
import { TypeVerificationcode } from 'src/shared/constants/auth.constant'

export const RegisterBodySchema = UserSchema.pick({
  email: true,
  name: true,
  phoneNumber: true,
  password: true,
})
  .extend({
    confirmPassword: z.string().min(6).max(100),
    code: z.string().length(6),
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

export type RegisterBodyTpe = z.infer<typeof RegisterBodySchema>

export const RegisterResSchema = UserSchema.omit({
  password: true,
  totpSecret: true,
})

export type RegisterResType = z.infer<typeof RegisterResSchema>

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

export type VerificationCodeType = z.infer<typeof VerificationCode>

export const SendOTPBodySchema = VerificationCode.pick({
  email: true,
  type: true,
}).strict()

export type SendOTPBodyType = z.infer<typeof SendOTPBodySchema>
