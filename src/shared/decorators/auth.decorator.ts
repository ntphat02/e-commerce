import { SetMetadata } from '@nestjs/common'
import { AuthType, ConditionGuard } from '../constants/auth.constant'
export const AUTH_TYPE_KEY = 'auth_type_key'
export const Auth = (authType: AuthType[], options?: { condition: ConditionGuard }) => {
  return SetMetadata(AUTH_TYPE_KEY, {
    authType,
    options: options ?? { condition: ConditionGuard.AND },
  })
}

export const IsPublic = () => Auth([AuthType.None])
