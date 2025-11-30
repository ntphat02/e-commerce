import { UnprocessableEntityException } from '@nestjs/common'

export const BrandTranslationNotExistsException = new UnprocessableEntityException([
  {
    message: 'Error.BrandTranslationNotExists',
    path: 'id',
  },
])
