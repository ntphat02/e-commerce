import { Body, Controller, Get, Ip, Post, Query, Req, Res, UseGuards } from '@nestjs/common'
import { AuthService } from './auth.service'
import {
  DisableTwoFABodyDTO,
  ForgotPasswordBodyDTO,
  GetAuthorizationUrlResDTO,
  LoginBodyDTO,
  LoginResponseDTO,
  LogoutBodyDTO,
  RefreshTokenBodyDTO,
  RefreshTokenResponseDTO,
  RegisterBodyDTO,
  RegisterResponseDTO,
  SendOTPBodyDTO,
  Two2FABodyResDTO,
} from './auth.dto'
import { ZodSerializerDto } from 'nestjs-zod'
import { UserAgent } from 'src/shared/decorators/user-agent.decorator'
import { EmptyBodyDTO, MessageResDTO } from 'src/shared/dtos/res.dto'
import { IsPublic } from 'src/shared/decorators/auth.decorator'
import { GoogleService } from './google.service'
import type { Request, Response } from 'express'
import envConfig from 'src/shared/config'
import { TokenService } from 'src/shared/services/token.service'
import { DisableTwoFABodyType } from './auth.model'

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly googleService: GoogleService,
    private readonly tokenServie: TokenService,
  ) {}

  @IsPublic()
  @ZodSerializerDto(RegisterResponseDTO)
  @Post('register')
  async register(@Body() body: RegisterBodyDTO) {
    return await this.authService.register(body)
  }

  @IsPublic()
  @ZodSerializerDto(LoginResponseDTO)
  @Post('login')
  async login(@Body() body: LoginBodyDTO, @UserAgent() userAgent: string, @Ip() ip: string) {
    return await this.authService.login({
      ...body,
      userAgent,
      ip,
    })
  }
  @ZodSerializerDto(GetAuthorizationUrlResDTO)
  @Get('google-link')
  getAuthorizationUrl(@UserAgent() userAgent: string, @Ip() ip: string) {
    return this.googleService.getGoogleAuthorizationUrl({ userAgent, ip })
  }

  //callback-gg
  @Get('google/callback')
  async googleCallback(@Query('code') code: string, @Query('state') state: string, @Res() res: Response) {
    try {
      const data = await this.googleService.googleCallback({ code, state })
      return res.redirect(
        `${envConfig.GOOGLE_CLIENT_REDIRECT_URI}?accessToken=${data.accessToken}&refreshToken=${data.refreshToken}`,
      )
    } catch (error) {
      return res.redirect(`${envConfig.GOOGLE_CLIENT_REDIRECT_URI}?error=Google+authentication+failed`)
    }
  }

  @IsPublic()
  @Post('refresh-token')
  @ZodSerializerDto(RefreshTokenResponseDTO)
  async refreshToken(
    @Body() body: RefreshTokenBodyDTO,

    @UserAgent() userAgent: string,
    @Ip() ip: string,
  ) {
    return await this.authService.refreshToken({
      refreshToken: body.refreshToken,
      userAgent,
      ip,
    })
  }

  @IsPublic()
  @Post('send-otp')
  @ZodSerializerDto(MessageResDTO)
  async sendOTP(@Body() body: SendOTPBodyDTO) {
    return await this.authService.sendOTP(body)
  }

  @Post('logout')
  @ZodSerializerDto(MessageResDTO)
  async logout(@Body() body: LogoutBodyDTO) {
    return await this.authService.logout(body.refreshToken)
  }

  @Post('forgot-password')
  @ZodSerializerDto(MessageResDTO)
  async fogotPassword(@Body() body: ForgotPasswordBodyDTO) {
    return await this.authService.forgotPassword(body)
  }

  @Post('2fa/setup')
  @ZodSerializerDto(Two2FABodyResDTO)
  async twofactor(@Body() _: EmptyBodyDTO, @Req() req: Request) {
    const accessToken = req.headers['authorization']?.split(' ')[1] as string
    const { userId } = await this.tokenServie.verifyAccessToken(accessToken)
    return await this.authService.setupTwoFactorAuth(userId)
  }

  @Post('2fa/disable')
  @ZodSerializerDto(MessageResDTO)
  async disableTwofactor(@Body() body: DisableTwoFABodyDTO, @Req() req: Request) {
    const accessToken = req.headers['authorization']?.split(' ')[1] as string
    const { userId } = await this.tokenServie.verifyAccessToken(accessToken)
    return await this.authService.disableTwoFactorAuth({
      ...body,
      userId,
    })
  }
}
