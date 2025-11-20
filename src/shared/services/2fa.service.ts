import { Injectable } from '@nestjs/common'
import * as OTPAuth from 'otpauth'
@Injectable()
export class TwoFactorAuthService {
  private createTOTP(emai: string, secret?: string) {
    return new OTPAuth.TOTP({
      issuer: 'E-Com',
      label: emai,
      algorithm: 'SHA1',
      digits: 6,
      period: 30,
      secret: secret || new OTPAuth.Secret(),
    })
  }

  generateTOTPSecret(email: string) {
    const totp = this.createTOTP(email)
    return {
      secret: totp.secret.base32,
      uri: totp.toString(),
    }
  }

  verifyTOTP({ email, token, secret }: { email: string; token: string; secret: string }): boolean {
    const totp = this.createTOTP(email, secret)
    let delta = totp.validate({ token, window: 1 })

    //nếu token sai gì delta = null
    return delta !== null
  }
}
//
