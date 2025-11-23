import { NotFoundException } from '@nestjs/common'

export const NotFoundPermission = new NotFoundException([
  {
    message: 'Không tìm thấy Permission',
    path: 'id',
  },
])
