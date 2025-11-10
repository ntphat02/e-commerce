import { Module } from '@nestjs/common'
import { AppController } from './app.controller'
import { AppService } from './app.service'
import { ConfigModule } from '@nestjs/config'
import { SharedModule } from './shared/shared.module'
import { APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core'
import { AuthModule } from './routes/auth/auth.module'
import CustomZodValidationPipe from './shared/pipes/customzod-validation.pipe'
import { ZodSerializerInterceptor } from 'nestjs-zod'

@Module({
  imports: [ConfigModule.forRoot(), SharedModule, AuthModule],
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
