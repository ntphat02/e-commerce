import { Injectable } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import envConfig from '../config'
import { SignOptions } from 'jsonwebtoken'
import {
  AccessTokenPayload,
  AccessTokenPayloadCreate,
  RefreshTokenPayload,
  RefreshTokenPayloadCreate,
} from '../types.jwt'
import { v4 as uuidv4 } from 'uuid'
@Injectable()
export class TokenService {
  constructor(private readonly jwtServices: JwtService) {}

  signAccessToken(payload: AccessTokenPayloadCreate) {
    return this.jwtServices.sign(
      { ...payload, uuid: uuidv4() },
      {
        secret: envConfig.ACCESS_TOKEN_SECRET,
        expiresIn: envConfig.ACCESS_TOKEN_EXPIRES_IN as SignOptions['expiresIn'],
        algorithm: 'HS256',
      },
    )
  }

  signRefreshToken(payload: RefreshTokenPayloadCreate) {
    return this.jwtServices.sign(
      { ...payload, uuid: uuidv4() },
      {
        secret: envConfig.REFRESH_TOKEN_SECRET,
        expiresIn: envConfig.REFRESH_TOKEN_EXPIRES_IN as SignOptions['expiresIn'],
        algorithm: 'HS256',
      },
    )
  }

  verifyAccessToken(token: string): Promise<AccessTokenPayload> {
    return this.jwtServices.verifyAsync(token, {
      secret: envConfig.ACCESS_TOKEN_SECRET,
    })
  }

  verifyRefreshToken(token: string): Promise<RefreshTokenPayload> {
    return this.jwtServices.verifyAsync(token, {
      secret: envConfig.REFRESH_TOKEN_SECRET,
    })
  }

  // verifyAccessToken(token: string): Promise<AccessTokenPayload> {
  //   return this.jwtServices.verifyAsync(token, {
  //     secret: envConfig.ACCESS_TOKEN_SECRET,
  //   })
  // }

  // verifyRefreshToken(token: string): Promise<RefreshTokenPayload> {
  //   return this.jwtServices.verifyAsync(token, {
  //     secret: envConfig.REFRESH_TOKEN_SECRET,
  //   })
  // }
}
