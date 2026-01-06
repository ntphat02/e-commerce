import { Body, Controller, Get, Post, Query, Req, Res } from '@nestjs/common'
import type { Request, Response } from 'express'
import { ZodSerializerDto } from 'nestjs-zod'
import { PaymentService } from './payment.service'
import { ActiveUser } from 'src/shared/decorators/active-user.decorator'
import {
    CreatePaymentUrlBodyDTO,
    CreatePaymentUrlResDTO,
    PaymentCallbackResDTO,
    VNPayCallbackQueryDTO,
    VNPayIPNBodyDTO,
    VNPayIPNResDTO,
} from './payment.dto'
import { Public } from 'src/shared/decorators/public.decorator'

@Controller('payment')
export class PaymentController {
    constructor(private readonly paymentService: PaymentService) { }

    @Post('vnpay/create')
    @ZodSerializerDto(CreatePaymentUrlResDTO)
    createPaymentUrl(
        @ActiveUser('userId') userId: number,
        @Body() body: CreatePaymentUrlBodyDTO,
        @Req() req: Request,
    ) {
        const ipAddr = req.ip || req.socket.remoteAddress || '127.0.0.1'
        return this.paymentService.createPaymentUrl(userId, body, ipAddr)
    }

    @Public()
    @Get('vnpay/callback')
    async handleCallback(@Query() query: VNPayCallbackQueryDTO, @Res() res: Response) {
        const result = await this.paymentService.handleCallback(query)

        // Redirect to frontend with result
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3001'

        if (result.success) {
            // Redirect to success page
            return res.redirect(
                `${frontendUrl}/payment/success?orderId=${result.orderId}&transactionId=${result.transactionId}&amount=${result.amount}`,
            )
        } else {
            // Redirect to failure page
            return res.redirect(`${frontendUrl}/payment/failure?message=${encodeURIComponent(result.message)}`)
        }
    }

    @Public()
    @Post('vnpay/ipn')
    @ZodSerializerDto(VNPayIPNResDTO)
    handleIPN(@Body() body: VNPayIPNBodyDTO) {
        return this.paymentService.handleIPN(body)
    }
}
