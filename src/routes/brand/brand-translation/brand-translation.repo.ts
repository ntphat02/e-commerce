import { Injectable } from '@nestjs/common'
import { PrismaService } from 'src/shared/services/prisma.service'
import {
  BrandTranslationType,
  CreateBrandTranslationType,
  GetBrandTranslationDetailResType,
  GetBrandTranslationParamType,
  UpdateBrandTranslationType,
} from './brand-translation.models'
import { GetBrandTranslationDetailResDTO } from './brand-translation.dto'

@Injectable()
export class BrandTranslationRepo {
  constructor(private readonly prismaService: PrismaService) {}
  findById(id: GetBrandTranslationParamType): Promise<GetBrandTranslationDetailResType> {
    return this.prismaService.brandTranslation.findFirstOrThrow({
      where: {
        id: id.brandTranslationId,
        deletedAt: null,
      },
    })
  }

  create({
    body,
    createdById,
  }: {
    body: CreateBrandTranslationType
    createdById: number
  }): Promise<BrandTranslationType> {
    return this.prismaService.brandTranslation.create({
      data: {
        ...body,
        createdById,
      },
    }) as any
  }

  update({
    body,
    updatedById,
    id,
  }: {
    body: UpdateBrandTranslationType
    updatedById: number
    id: number
  }): Promise<GetBrandTranslationDetailResType> {
    return this.prismaService.brandTranslation.update({
      where: {
        id,
        deletedAt: null,
      },
      data: {
        ...body,
        updatedById,
      },
    })
  }

  delete({ deletedById, id }: { deletedById: number; id: number }, isHard?: boolean): Promise<BrandTranslationType> {
    return isHard
      ? this.prismaService.brandTranslation.delete({
          where: {
            id,
          },
        })
      : (this.prismaService.brandTranslation.update({
          where: {
            id,
            deletedAt: null,
          },
          data: {
            deletedAt: new Date(),
            deletedById,
          },
        }) as any)
  }
}
