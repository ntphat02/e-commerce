import path from 'path'
import { TypeOf } from 'zod/v3'

export const UPLOAD_DIR = path.resolve('upload')

export const ALL_LANGUAGE_CODE = 'all'

export const ORDER_BY = {
  Asc: 'asc',
  Desc: 'desc',
} as const

export const SORT_BY = {
  Price: 'price',
  CreatedAt: 'createdAt',
} as const

export type ORDER_TYPE = (typeof ORDER_BY)[keyof typeof ORDER_BY]
export type SORT_BY_TYPE = (typeof SORT_BY)[keyof typeof SORT_BY]
