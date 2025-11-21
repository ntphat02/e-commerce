import { NotFoundException, UnprocessableEntityException } from '@nestjs/common'

export const LanguageAlreadyExitsException = new UnprocessableEntityException([
  {
    message: 'Error.LanguageAlreadyExits',
    path: 'id',
  },
])

export const NotFoundLanguage = new NotFoundException([
  {
    message: 'Error.LanguageNotFound',
    path: 'id',
  },
])
