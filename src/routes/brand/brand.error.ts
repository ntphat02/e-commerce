import { UnprocessableEntityException } from '@nestjs/common'

export const BrandNotExistsException = new UnprocessableEntityException([
  {
    message: 'Error.BrandNotExists',
    path: 'id',
  },
])
