import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common'
import { ProductRepo } from './product.repo'
import { CreateProductBodyType, GetManageProductQueryType, UpdateProductBodyType } from './product.models'
import { I18nContext } from 'nestjs-i18n'
import { isNotFoundPrismaError } from 'src/shared/helpers'
import { RoleName } from 'src/shared/constants/role.constant'

@Injectable()
export class ProductManageService {
  constructor(private readonly productRepo: ProductRepo) {}

  //kiểm tra nếu người dùng không phải là người tại sản phẩm hoặc admin thì không cho tiếp tục
  validatePrivilege({
    userIdResquest,
    roleNameResquest,
    createdById,
  }: {
    userIdResquest: number
    roleNameResquest: string
    createdById: number | undefined | null
  }) {
    if (userIdResquest !== createdById && roleNameResquest !== RoleName.Admin) {
      throw new ForbiddenException()
    }
    return true
  }

  //Xem danh sách sản phẩm của 1 shop, bắt buộc phải truyền query param là "createdById"
  async list(props: { query: GetManageProductQueryType; userIdResquest: number; roleNameResquest: string }) {
    this.validatePrivilege({
      userIdResquest: props.userIdResquest,
      roleNameResquest: props.roleNameResquest,
      createdById: props.query.createdById,
    })

    const data = await this.productRepo.list({
      page: props.query.page,
      limit: props.query.limit,
      languageId: I18nContext.current()?.lang as string,
      createdById: props.query.createdById,
      isPublic: props.query.isPublic,
      brandId: props.query.brandId,
      name: props.query.name,
      categories: props.query.categories,
      minPrice: props.query.minPrice,
      maxPrice: props.query.maxPrice,
      orderBy: props.query.orderBy,
      sortBy: props.query.sortBy,
    })

    this.validatePrivilege({
      userIdResquest: props.userIdResquest,
      roleNameResquest: props.roleNameResquest,
      createdById: props.query.createdById,
    })
    return data
  }

  async getDetail(props: { productId: number; userIdResquest: number; roleNameResquest: string }) {
    const product = await this.productRepo.getDeital({
      productId: props.productId,
      languageId: I18nContext.current()?.lang as string,
    })
    if (!product) {
      throw new NotFoundException()
    }
    this.validatePrivilege({
      userIdResquest: props.userIdResquest,
      roleNameResquest: props.roleNameResquest,
      createdById: product.createdById,
    })
    return product
  }

  createProduct({ data, createdById }: { data: CreateProductBodyType; createdById: number }) {
    return this.productRepo.create({ createdById, data })
  }

  async updateProduct({
    productId,
    data,
    updatedById,
    roleNameResquest,
  }: {
    productId: number
    data: UpdateProductBodyType
    updatedById: number
    roleNameResquest: string
  }) {
    const product = await this.productRepo.findById(productId)
    if (!product) {
      throw new NotFoundException('Không tìm thấy sản phẩm ')
    }

    this.validatePrivilege({
      userIdResquest: updatedById,
      roleNameResquest,
      createdById: product.createdById,
    })

    try {
      const result = await this.productRepo.update({ data, updatedById, id: productId })
      return result
    } catch (error) {
      if (isNotFoundPrismaError(error)) {
        throw new NotFoundException('Không tìm thấy sản phẩm để cập nhật')
      }
    }
  }

  async deleteProduct({
    productId,
    deletedById,
    roleNameResquest,
  }: {
    productId: number
    deletedById: number
    roleNameResquest: string
  }) {
    const product = await this.productRepo.findById(productId)
    if (!product) {
      throw new NotFoundException('Không tìm thấy sản phẩm ')
    }

    this.validatePrivilege({
      userIdResquest: deletedById,
      roleNameResquest,
      createdById: product.createdById,
    })
    try {
      await this.productRepo.delete({
        id: productId,
        deletedById,
      })

      return {
        message: 'Đã xóa thành công',
      }
    } catch (error) {
      if (isNotFoundPrismaError(error)) {
        throw new NotFoundException('Không tìm thấy sản phẩm để xóa')
      }
    }
  }
}
