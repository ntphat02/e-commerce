import { NestFactory } from '@nestjs/core'
import { throws } from 'assert'
import { AppModule } from 'src/app.module'
import { HTTPMethod, RoleName } from 'src/shared/constants/role.constant'
import { PrismaService } from 'src/shared/services/prisma.service'
// const MODULE_SELLER = ['AUTH', 'MEDIA', 'MANAGE-PRODUCT', 'PRODUCT-TRANSLATION', 'PROFILE']
const MODULE_SELLER = ['auth', 'media', 'product-translations', 'users', 'manage-product']
// const SellerModule = ['AUTH', 'MEDIA', 'MANAGE-PRODUCT', 'PRODUCT-TRANSLATION', 'PROFILE', 'CART', 'ORDERS', 'REVIEWS']
// const ClientModule = ['AUTH', 'MEDIA', 'PROFILE', 'CART', 'ORDERS', 'REVIEWS']
const prisma = new PrismaService()
async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  await app.listen(3001)
  const server = app.getHttpAdapter().getInstance()
  const router = server.router
  const permissionsInDb = await prisma.permission.findMany({
    where: {
      deletedAt: null,
    },
  })
  const availableRoutes: { path: string; method: keyof typeof HTTPMethod; name: string }[] = router.stack
    .map((layer) => {
      if (layer.route) {
        const path = layer.route?.path
        const method = String(layer.route?.stack[0].method).toUpperCase() as keyof typeof HTTPMethod
        const module = path.split('/')[1]
        return {
          path,
          method,
          name: method + ' ' + path,
          module,
        }
      }
    })
    .filter((item) => item !== undefined)

  // Tạo object permissionInDbMap với key là [method-path]
  const permissionInDbMap: Record<string, (typeof permissionsInDb)[0]> = permissionsInDb.reduce((acc, item) => {
    acc[`${item.method}-${item.path}`] = item
    return acc
  }, {})
  // Tạo object availableRoutesMap với key là [method-path]
  const availableRoutesMap: Record<string, (typeof availableRoutes)[0]> = availableRoutes.reduce((acc, item) => {
    acc[`${item.method}-${item.path}`] = item
    return acc
  }, {})

  // Tìm permissions trong database mà không tồn tại trong availableRoutes
  const permissionsToDelete = permissionsInDb.filter((item) => {
    return !availableRoutesMap[`${item.method}-${item.path}`]
  })
  // Xóa permissions không tồn tại trong availableRoutes
  if (permissionsToDelete.length > 0) {
    const deleteResult = await prisma.permission.deleteMany({
      where: {
        id: {
          in: permissionsToDelete.map((item) => item.id),
        },
      },
    })
    console.log('Deleted permissions:', deleteResult.count)
  } else {
    console.log('No permissions to delete')
  }
  // Tìm routes mà không tồn tại trong permissionsInDb
  const routesToAdd = availableRoutes.filter((item) => {
    return !permissionInDbMap[`${item.method}-${item.path}`]
  })
  // Thêm các routes này dưới dạng permissions database
  if (routesToAdd.length > 0) {
    const permissionsToAdd = await prisma.permission.createMany({
      data: routesToAdd,
      skipDuplicates: true,
    })
    console.log('Added permissions:', permissionsToAdd.count)
  } else {
    console.log('No permissions to add')
  }

  // Lấy lại permissions trong database sau khi thêm mới (hoặc bị xóa)
  const updatedPermissionsInDb = await prisma.permission.findMany({
    where: {
      deletedAt: null,
    },
  })

  // Cập nhật lại các permissions trong Admin Role
  // const adminRole = await prisma.role.findFirstOrThrow({
  //   where: {
  //     name: RoleName.Admin,
  //     deletedAt: null,
  //   },
  // })

  // await prisma.role.update({
  //   where: {
  //     id: adminRole.id,
  //   },
  //   data: {
  //     permissions: {
  //       set: updatedPermissionsInDb.map((item) => ({ id: item.id })),
  //     },
  //   },
  // })

  const adminPermissionIds = updatedPermissionsInDb.map((item) => ({
    id: item.id,
  }))

  const sellerPermissionIds = updatedPermissionsInDb
    .filter((item) => MODULE_SELLER.includes(item.module))
    .map((item) => ({
      id: item.id,
    }))

  const userPermissionIds = updatedPermissionsInDb
    .filter((item) => item.module.includes('users'))
    .map((item) => ({
      id: item.id,
    }))

  await Promise.all([
    updateRole(adminPermissionIds, RoleName.Admin),
    updateRole(sellerPermissionIds, RoleName.Seller),
    updateRole(userPermissionIds, RoleName.Client),
  ])

  updateRole(adminPermissionIds, RoleName.Admin)
  updateRole(sellerPermissionIds, RoleName.Seller)
  updateRole(userPermissionIds, RoleName.Client)

  // role user
  // const userRole = await prisma.role.findFirstOrThrow({
  //   where: {
  //     name: RoleName.Client,
  //     deletedAt: null,
  //   },
  // })

  // const userPermissions = await prisma.permission.findMany({
  //   where: {
  //     module: 'users',
  //     deletedAt: null,
  //   },
  // })

  // await prisma.role.update({
  //   where: {
  //     id: userRole.id,
  //   },
  //   data: {
  //     permissions: {
  //       set: userPermissions.map((p) => ({ id: p.id })),
  //     },
  //   },
  // })
  process.exit(0)
}

const updateRole = async (permissionIds: { id: number }[], roleName: string) => {
  const adminRole = await prisma.role.findFirstOrThrow({
    where: {
      name: roleName,
      deletedAt: null,
    },
  })

  await prisma.role.update({
    where: {
      id: adminRole.id,
    },
    data: {
      permissions: {
        set: permissionIds,
      },
    },
  })
}

bootstrap()
