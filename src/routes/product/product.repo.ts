import { Injectable, UnauthorizedException } from '@nestjs/common'
import { PrismaService } from 'src/shared/services/prisma.service'
import {
  CreateProductBodyType,
  GetProductDetailType,
  GetProductResType,
  ProductType,
  UpdateProductBodyType,
} from './product.models'
import { ALL_LANGUAGE_CODE, ORDER_TYPE, SORT_BY, SORT_BY_TYPE } from 'src/shared/constants/other.constant'
import { Prisma } from '@prisma/client'

@Injectable()
export class ProductRepo {
  constructor(private readonly prismaService: PrismaService) {}

  async list({
    page,
    limit,
    name,
    brandId,
    categories,
    createdById,
    maxPrice,
    minPrice,
    isPublic,
    languageId,
    orderBy,
    sortBy,
  }: {
    page: number
    limit: number
    name?: string
    brandId?: number[]
    categories?: number[]
    minPrice?: number
    maxPrice?: number
    createdById?: number
    isPublic?: boolean
    languageId: string
    orderBy: ORDER_TYPE
    sortBy: SORT_BY_TYPE
  }): Promise<GetProductResType> {
    const skip = (page - 1) * limit
    const take = limit
    let where: Prisma.ProductWhereInput = {
      deletedAt: null,
      createdById: createdById ? createdById : undefined,
    }
    if (isPublic === true) {
      where.publishedAt = {
        lte: new Date(),
        not: null,
      }
    } else if (isPublic === false) {
      where = {
        ...where,
        OR: [{ publishedAt: null }, { publishedAt: { gt: new Date() } }],
      }
    }

    if (name) {
      where.name = {
        contains: name,
        mode: 'insensitive',
      }
    }

    if (categories && categories.length > 0) {
      where.categories = {
        some: {
          id: {
            in: categories,
          },
        },
      }
    }

    if (brandId && brandId.length > 0) {
      where.brandId = {
        in: brandId,
      }
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.basePrice = {
        // minPrice<=x<=maxPrice
        gte: minPrice,
        lte: maxPrice,
      }
    }

    let caculatedOrderBy: Prisma.ProductOrderByWithRelationInput | Prisma.ProductOrderByWithRelationInput[] = {
      createdAt: orderBy,
    }

    if (sortBy === SORT_BY.Price) {
      caculatedOrderBy = {
        basePrice: orderBy,
      }
    }

    const [totalItems, data] = await Promise.all([
      this.prismaService.product.count({
        where,
      }),
      this.prismaService.product.findMany({
        where,
        include: {
          productTranslations: {
            where: languageId === ALL_LANGUAGE_CODE ? { deletedAt: null } : { languageId, deletedAt: null },
          },
        },

        orderBy: caculatedOrderBy,

        skip,
        take,
      }),
    ])
    return {
      data,
      totalItems,
      page: page,
      limit: limit,
      totalPages: Math.ceil(totalItems / limit),
    }
  }

  findById(productId: number): Promise<ProductType | null> {
    return this.prismaService.product.findUnique({
      where: {
        id: productId,
        deletedAt: null,
      },
    })
  }

  getDeital({
    productId,
    languageId,
    isPublic,
  }: {
    productId: number
    languageId: string
    isPublic?: boolean
  }): Promise<GetProductDetailType | null> {
    let where: Prisma.ProductWhereUniqueInput = {
      id: productId,
      deletedAt: null,
    }

    if (isPublic === true) {
      where.publishedAt = {
        lte: new Date(),
        not: null,
      }
    } else if (isPublic === false) {
      where = {
        ...where,
        OR: [{ publishedAt: null }, { publishedAt: { gte: new Date() } }],
      }
    }
    return this.prismaService.product.findUnique({
      where,

      include: {
        productTranslations: {
          where: languageId === ALL_LANGUAGE_CODE ? { deletedAt: null } : { languageId, deletedAt: null },
        },
        skus: {
          where: {
            deletedAt: null,
          },
        },
        brand: {
          include: {
            brandTranslations: {
              where: languageId === ALL_LANGUAGE_CODE ? { deletedAt: null } : { languageId, deletedAt: null },
            },
          },
        },
        categories: {
          where: {
            deletedAt: null,
          },
          include: {
            categoryTranslations: {
              where: languageId === ALL_LANGUAGE_CODE ? { deletedAt: null } : { languageId, deletedAt: null },
            },
          },
        },
      },
    })
  }

  create({ createdById, data }: { createdById: number; data: CreateProductBodyType }): Promise<GetProductDetailType> {
    const { skus, categories, brandId, ...productData } = data

    return this.prismaService.product.create({
      data: {
        ...productData,
        brand: {
          connect: { id: brandId },
        },
        createdBy: {
          connect: { id: createdById },
        },
        categories: {
          connect: categories.map((category) => ({ id: category })),
        },
        skus: {
          createMany: {
            data: skus.map((sku) => ({
              ...sku,
              createdById,
            })),
          },
        },
      },
      include: {
        productTranslations: {
          where: { deletedAt: null },
        },
        skus: {
          where: { deletedAt: null },
        },
        brand: {
          include: {
            brandTranslations: {
              where: { deletedAt: null },
            },
          },
        },
        categories: {
          where: {
            deletedAt: null,
          },
          include: {
            categoryTranslations: {
              where: { deletedAt: null },
            },
          },
        },
      },
    }) as any
  }
  // async update({ data, updatedById, id }: { data: UpdateProductBodyType; updatedById: number; id: number }) {
  //   const { skus: skusPayload, categories, ...productData } = data

  //   // Lấy danh sách SKU trong db
  //   const exitsingSkus = await this.prismaService.sKU.findMany({
  //     where: {
  //       productId: id,
  //       deletedAt: null,
  //     },
  //   })

  //   //1. SKU tồn tại trong db nhưng không tồn tại ở payload =>thì sẽ bị xóa
  //   const skuToDelete = exitsingSkus.filter((sku) => skusPayload.every((dataSku) => dataSku.value !== sku.value))
  //   console.log(skuToDelete)

  //   //lấy danh sách id sku
  //   const skuIdsToDelete = skuToDelete.map((skus) => skus.id)

  //   // Mapping ID vào dataPayload (vì người dùng gửi lên không có Id)
  //   const skuWithId = skusPayload.map((dataSku) => {
  //     const exitsingSku = exitsingSkus.find((s) => s.value === dataSku.value)
  //     return {
  //       ...dataSku,
  //       id: exitsingSku ? exitsingSku.id : null,
  //     }
  //   })
  //   //2. SKU tồn tại trong db và có trong payload =>   cập nhật
  //   const skusToUpdate = skuWithId.filter((sku) => sku.id !== null)
  //   //3. SKU không tồn tại trong db nhưng tồn tại trong payload =>  thêm mới
  //   const skusToCreate = skuWithId
  //     .filter((sku) => sku.id === null)
  //     .map((sku) => {
  //       const { id: skuId, ...data } = sku
  //       return {
  //         ...data,
  //         productId: id,
  //         createdById: updatedById,
  //       }
  //     })

  //   const [product] = await this.prismaService.$transaction([
  //     this.prismaService.product.update({
  //       where: {
  //         id,
  //         deletedAt: null,
  //       },
  //       data: {
  //         ...productData,
  //         updatedById,
  //         categories: {
  //           connect: categories.map((category) => ({ id: category })),
  //         },
  //       },
  //     }),
  //     //xóa mềm các skus trong db nhưng không có trong payload
  //     this.prismaService.sKU.updateMany({
  //       where: {
  //         id: {
  //           in: skuIdsToDelete,
  //         },
  //       },
  //       data: {
  //         deletedById: updatedById,
  //         deletedAt: new Date(),
  //       },
  //     }),

  //     // cập nhật các skus có trong payload
  //     ...skusToUpdate.map((sku) =>
  //       this.prismaService.sKU.update({
  //         where: {
  //           id: sku.id as number,
  //         },
  //         data: {
  //           value: sku.value,
  //           price: sku.price,
  //           stock: sku.stock,
  //           image: sku.image,
  //           updatedById,
  //         },
  //       }),
  //     ),

  //     //thêm mới các sku không có trong db

  //     this.prismaService.sKU.createMany({
  //       data: skusToCreate,
  //     }),
  //   ])
  //   return product
  // }

  async update({
    id,
    updatedById,
    data,
  }: {
    id: number
    updatedById: number
    data: UpdateProductBodyType
  }): Promise<ProductType> {
    const { skus: dataSkus, categories, ...productData } = data
    // SKU đã tồn tại trong DB nhưng không có trong data payload thì sẽ bị xóa
    // SKU đã tồn tại trong DB nhưng có trong data payload thì sẽ được cập nhật
    // SKY không tồn tại trong DB nhưng có trong data payload thì sẽ được thêm mới

    // 1. Lấy danh sách SKU hiện tại trong DB
    const existingSKUs = await this.prismaService.sKU.findMany({
      where: {
        productId: id,
        deletedAt: null,
      },
    })

    // 2. Tìm các SKUs cần xóa (tồn tại trong DB nhưng không có trong data payload)
    const skusToDelete = existingSKUs.filter((sku) => dataSkus.every((dataSku) => dataSku.value !== sku.value))
    const skuIdsToDelete = skusToDelete.map((sku) => sku.id)

    // 3. Mapping ID vào trong data payload
    const skusWithId = dataSkus.map((dataSku) => {
      const existingSku = existingSKUs.find((existingSKU) => existingSKU.value === dataSku.value)
      return {
        ...dataSku,
        id: existingSku ? existingSku.id : null,
      }
    })

    // 4. Tìm các skus để cập nhật
    const skusToUpdate = skusWithId.filter((sku) => sku.id !== null)

    // 5. Tìm các skus để thêm mới
    const skusToCreate = skusWithId
      .filter((sku) => sku.id === null)
      .map((sku) => {
        const { id: skuId, ...data } = sku
        return {
          ...data,
          productId: id,
          createdById: updatedById,
        }
      }) as any
    const [product] = await this.prismaService.$transaction([
      // Cập nhật Product
      this.prismaService.product.update({
        where: {
          id,
          deletedAt: null,
        },
        data: {
          ...productData,
          updatedById,
          categories: {
            connect: categories.map((category) => ({ id: category })),
          },
        },
      }),
      // Xóa mềm các SKU không có trong data payload
      this.prismaService.sKU.updateMany({
        where: {
          id: {
            in: skuIdsToDelete,
          },
        },
        data: {
          deletedAt: new Date(),
          deletedById: updatedById,
        },
      }),
      // Cập nhật các SKU có trong data payload
      ...skusToUpdate.map((sku) =>
        this.prismaService.sKU.update({
          where: {
            id: sku.id as number,
          },
          data: {
            value: sku.value,
            price: sku.price,
            stock: sku.stock,
            image: sku.image,
            updatedById,
          },
        }),
      ),
      // Thêm mới các SKU không có trong DB
      this.prismaService.sKU.createMany({
        data: skusToCreate,
      }),
    ])

    return product as any
  }

  async delete({ id, deletedById }: { id: number; deletedById: number }, isHard?: boolean): Promise<ProductType> {
    if (isHard) {
      const [product] = await Promise.all([
        this.prismaService.product.delete({
          where: {
            id,
          },
        }),
        this.prismaService.sKU.deleteMany({
          where: {
            productId: id,
          },
        }),
      ])
      return product
    }
    const now = new Date()
    const [product] = await Promise.all([
      this.prismaService.product.update({
        where: {
          id,
          deletedAt: null,
        },
        data: {
          deletedAt: now,
          deletedById,
        },
      }),
      this.prismaService.sKU.updateMany({
        where: {
          productId: id,
          deletedAt: null,
        },
        data: {
          deletedAt: now,
          deletedById,
        },
      }),
    ])
    return product
  }
}
