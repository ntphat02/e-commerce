export const REQUEST_USER_KEY = 'user';
export const AuthType = {
  Bearer: 'Bearer',
  None: 'None',
  APIkey: 'APIkey',
} as const;

export type AuthType = (typeof AuthType)[keyof typeof AuthType];
export type AutypeDecoratorPaload = {
  authType: AuthType[];
  options: { condition: ConditionGuard };
};
export const ConditionGuard = {
  AND: 'and',
  OR: 'or',
} as const;

export type ConditionGuard =
  (typeof ConditionGuard)[keyof typeof ConditionGuard];
