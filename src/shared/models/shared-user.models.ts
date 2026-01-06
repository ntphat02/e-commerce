import z from 'zod'
import { StatusType } from '../constants/auth.constant'

export const UserSchema = z.object({
  id: z.number(),
  email: z
    .string()
    .trim()
    .min(1, 'Email không được để trống') // Bước 1: Check trống
    .pipe(
      z.string().email('Email không đúng định dạng'), // Bước 2: Chỉ chạy khi bước 1 pass
    ),
  name: z.string().trim().min(1, 'Tên không được để trống').pipe(z.string().max(100, 'Tên không được quá 100 ký tự')),
  password: z
    .string()
    .trim()
    .min(1, { message: 'Mật khẩu không được để trống' }) // Bước 1
    .pipe(
      z
        .string()
        .min(6, { message: 'Mật khẩu phải có ít nhất 6 ký tự' }) // Bước 2
        .max(100, { message: 'Mật khẩu không được quá 100 ký tự' }),
    ),
  phoneNumber: z
    .string()
    .trim()
    .min(1, 'Số điện thoại không được để trống')
    .pipe(
      z
        .string()
        .regex(
          /^(0|\+84)(3|5|7|8|9)[0-9]{8}$/,
          'Số điện thoại không đúng định dạng Việt Nam (ví dụ: 0912345678 hoặc +84912345678)',
        ),
    ),
  avatar: z.string().nullable(),
  status: z.enum([StatusType.ACTIVE, StatusType.INACTIVE, StatusType.BLOCKED]),
  roleId: z.number(),
  totpSecret: z.string().nullable(),
  createdById: z.number().nullable(),
  updatedById: z.number().nullable(),
  deletedAt: z.date().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
})

export const UserResShema = UserSchema.omit({
  password: true,
  totpSecret: true,
})
export type UserResType = z.infer<typeof UserResShema>
export type UserType = z.infer<typeof UserSchema>
