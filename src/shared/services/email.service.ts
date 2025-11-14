import { Injectable } from '@nestjs/common'
import { Resend } from 'resend'
import envConfig from '../config'
import * as fs from 'fs'
import path from 'path'
const otpTemplate = fs.readFileSync(path.resolve('src/shared/template-html/otp-template.html'), 'utf-8')

@Injectable()
export class EmailService {
  private resend: Resend
  constructor() {
    this.resend = new Resend(envConfig.RESEND_API_KEY)
  }

  sendOTP(payload: { email: string; code: string }) {
    const subject = 'Mã xác thực OTP của bạn'

    return this.resend.emails.send({
      from: 'NTP <no-reply@nguyentienphat.io.vn>',
      to: [payload.email],
      subject: 'Mã OTP',
      html: otpTemplate.replaceAll('{{subject}}', subject).replaceAll('{{code}}', payload.code),
    })
  }
}
