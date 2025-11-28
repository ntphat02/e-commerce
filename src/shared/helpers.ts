import { Prisma } from '@prisma/client'
import { randomInt } from 'crypto'
import { randomString } from 'node_modules/zod/v4/core/util.cjs'
import path from 'path'

import { v4 as uuidv4 } from 'uuid'
export function isUniqueConstraintError(error: any): error is Prisma.PrismaClientKnownRequestError {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002'
}

export function isNotFoundError(error: any): error is Prisma.PrismaClientKnownRequestError {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025'
}

export const generateRandomOTP = () => {
  return String(randomInt(100000, 1000000))
}

export const generateRandomFileName = (file: string) => {
  // path.extname => để lấy đuối ra ví dụ .jpb
  const ext = path.extname(file)

  return `${uuidv4()}${ext}`
}
