import { Module } from '@nestjs/common'
import { BrandController } from './brand.controller'
import { BrandService } from './brand.service'
import { BrandRepo } from './brand.repo'

@Module({
  controllers: [BrandController],
  providers: [BrandService, BrandRepo],
})
export class BrandModule {}
