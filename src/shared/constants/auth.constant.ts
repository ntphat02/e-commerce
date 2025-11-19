export const REQUEST_USER_KEY = 'user'
export const AuthType = {
  Bearer: 'Bearer',
  None: 'None',
  APIkey: 'APIkey',
} as const

export type AuthType = (typeof AuthType)[keyof typeof AuthType]

export type AutypeDecoratorPaload = {
  authType: AuthType[]
  options: { condition: ConditionGuard }
}
export const ConditionGuard = {
  AND: 'and',
  OR: 'or',
} as const

export type ConditionGuard = (typeof ConditionGuard)[keyof typeof ConditionGuard]

export const StatusType = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  BLOCKED: 'BLOCKED',
} as const

export type StatusType = (typeof StatusType)[keyof typeof StatusType]

export const TypeVerificationcode = {
  REGISTER: 'REGISTER',
  FORGOT_PASSWORD: 'FORGOT_PASSWORD',
  LOGIN: 'LOGIN',
  DISABLE_2FA: 'DISABLE_2FA',
} as const

export type TypeVerificationcode = (typeof TypeVerificationcode)[keyof typeof TypeVerificationcode]
export const OTP_EXPIRES_IN = '5m'
