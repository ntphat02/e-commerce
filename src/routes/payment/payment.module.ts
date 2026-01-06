import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { PaymentController } from './payment.controller'
import { PaymentService } from './payment.service'
import { PaymentRepo } from './payment.repo'
import { VNPayService } from './vnpay.service'

@Module({
    imports: [ConfigModule],
    controllers: [PaymentController],
    providers: [PaymentService, PaymentRepo, VNPayService],
    exports: [PaymentService],
})
export class PaymentModule { }
