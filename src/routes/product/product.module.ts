import { Module } from '@nestjs/common'
import { ProductController } from './product.controller'
import { ProductService } from './product.service'
import { ProductRepo } from './product.repo'
import { ProductManageController } from './manage-product.controller'
import { ProductManageService } from './manage-product.service'

@Module({
  controllers: [ProductController, ProductManageController],
  providers: [ProductService, ProductRepo, ProductManageService],
})
export class ProductModule {}
