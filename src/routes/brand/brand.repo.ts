import { PrismaService } from 'src/shared/services/prisma.service'
import {
  BrandIncludeTranslationType,
  BrandType,
  CreateBrandType,
  GetBrandDetailResType,
  GetBrandQueryType,
  UpdateBrandType,
} from './brand.models'
import { GetListBrandResDTO } from './brand.dto'
import { Injectable } from '@nestjs/common'
import { ALL_LANGUAGE_CODE } from 'src/shared/constants/other.constant'

@Injectable()
export class BrandRepo {
  constructor(private readonly prismaService: PrismaService) {}

  async getList(pagination: GetBrandQueryType, languageId: string): Promise<GetListBrandResDTO> {
    const skip = (pagination.page - 1) * pagination.limit
    const take = pagination.limit
    const [totalItems, data] = await Promise.all([
      this.prismaService.brand.count({
        where: {
          deletedAt: null,
        },
      }),
      this.prismaService.brand.findMany({
        where: {
          deletedAt: null,
        },
        include: {
          brandTranslations: {
            where: languageId === ALL_LANGUAGE_CODE ? { deletedAt: null } : { deletedAt: null, languageId },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take,
      }),
    ])
    return {
      data,
      totalItems,
      page: pagination.page,
      limit: pagination.limit,
      totalPages: Math.ceil(totalItems / pagination.limit),
    } as any
  }

  findById(id: number, languageId?: string): Promise<GetListBrandResDTO> {
    return this.prismaService.brand.findFirstOrThrow({
      where: {
        id,
        deletedAt: null,
      },
      include: {
        brandTranslations: {
          where: languageId === ALL_LANGUAGE_CODE ? { deletedAt: null } : { deletedAt: null, languageId },
        },
      },
    }) as any
  }

  create({
    data,
    createdById,
  }: {
    data: CreateBrandType
    createdById: number | null
  }): Promise<BrandIncludeTranslationType> {
    return this.prismaService.brand.create({
      data: {
        ...data,
        createdById,
      },
      include: {
        brandTranslations: {
          where: { deletedAt: null },
        },
      },
    }) as any
  }

  update({
    data,
    updatedById,
    id,
  }: {
    data: UpdateBrandType
    updatedById: number
    id: number
  }): Promise<BrandIncludeTranslationType> {
    return this.prismaService.brand.update({
      where: {
        id,
        deletedAt: null,
      },
      data: {
        ...data,
        updatedById,
      },
    }) as any
  }

  delete({ deletedById, id }: { deletedById: number; id: number }, isHard?: boolean): Promise<BrandType> {
    return isHard
      ? this.prismaService.brand.delete({
          where: {
            id,
          },
        })
      : this.prismaService.brand.update({
          where: {
            id,
            deletedAt: null,
          },
          data: {
            deletedAt: new Date(),
            deletedById,
          },
        })
  }
}
