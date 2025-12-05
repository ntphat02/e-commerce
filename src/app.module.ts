import { Module } from '@nestjs/common'
import { AppController } from './app.controller'
import { AppService } from './app.service'
import { ConfigModule } from '@nestjs/config'
import { SharedModule } from './shared/shared.module'
import { APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core'
import { AuthModule } from './routes/auth/auth.module'
import CustomZodValidationPipe from './shared/pipes/customzod-validation.pipe'
import { ZodSerializerInterceptor } from 'nestjs-zod'
import { LanguageModule } from './routes/language/language.module'
import { PermissionModule } from './routes/permission/permission.module'
import { RoleModule } from './routes/role/role.module'
import { UserModule } from './routes/user/user.module'
import { MediaModule } from './routes/media/media.module'
import { BrandModule } from './routes/brand/brand.module'
import { BrandTranslationModule } from './routes/brand/brand-translation/brand-translation.module'
<<<<<<< Updated upstream
=======
import { AcceptLanguageResolver, I18nModule, QueryResolver } from 'nestjs-i18n'
import path from 'path'
import { CategoryModule } from './routes/category/category.module'
import { CategoryTranslationModule } from './routes/category/category-translation/category-translation.module'
import { ProductModule } from './product/product.module'
import { ProductTranslationModule } from './product/product-translation/product-translation.module'

console.log(path.join(__dirname, '/i18n/'))
>>>>>>> Stashed changes

@Module({
  imports: [
    ConfigModule.forRoot(),
    SharedModule,
    AuthModule,
    LanguageModule,
    PermissionModule,
    RoleModule,
    UserModule,
    MediaModule,
    BrandModule,
    BrandTranslationModule,
<<<<<<< Updated upstream
=======
    CategoryModule,
    CategoryTranslationModule,
    ProductModule,
    ProductTranslationModule,
>>>>>>> Stashed changes
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_PIPE,
      useClass: CustomZodValidationPipe,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ZodSerializerInterceptor,
    },
  ],
})
export class AppModule {}
