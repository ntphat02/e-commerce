import { Module } from '@nestjs/common'
import { CategoryTranslationController } from 'src/routes/category/category-translation/category-translation.controller'
import { CategoryTranslationRepo } from 'src/routes/category/category-translation/category-translation.repo'
import { CategoryTranslationService } from 'src/routes/category/category-translation/category-translation.service'
import { CategoryRepo } from '../category.repo'

@Module({
  providers: [CategoryTranslationRepo, CategoryTranslationService, CategoryRepo],
  controllers: [CategoryTranslationController],
})
export class CategoryTranslationModule {}
