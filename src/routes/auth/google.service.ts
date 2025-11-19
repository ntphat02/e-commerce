import { Injectable } from '@nestjs/common'
import { GoogleAuthStateType } from './auth.model'
import { google, oauth2_v2 } from 'googleapis'
import envConfig from 'src/shared/config'
import { OAuth2Client } from 'google-auth-library'
import { AuthService } from './auth.service'
import { AuthRepository } from './auth.respo'
import { RoleServices } from 'src/shared/services/role.service'
import { HashingService } from 'src/shared/services/hashing.service'
import { v4 as uuidv4 } from 'uuid'
import { log } from 'node:console'
@Injectable()
export class GoogleService {
  private oauth2Client: OAuth2Client
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly roleService: RoleServices,
    private readonly hashingService: HashingService,
    private readonly authService: AuthService,
  ) {
    this.oauth2Client = new google.auth.OAuth2(
      envConfig.GOOGLE_CLIENT_ID,
      envConfig.GOOGLE_CLIENT_SECRET,
      envConfig.GOOGLE_REDIRECT_URI,
    )
  }

  getGoogleAuthorizationUrl({ userAgent, ip }: GoogleAuthStateType) {
    const scope = ['https://www.googleapis.com/auth/userinfo.profile', 'https://www.googleapis.com/auth/userinfo.email']

    //chuyển object sang string base64 an toàn bỏ lên
    const stateString = Buffer.from(
      JSON.stringify({
        userAgent,
        ip,
      }),
    ).toString('base64')

    const url = this.oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope,
      include_granted_scopes: true,
      state: stateString,
    })
    return { url }
  }

  async googleCallback({ code, state }: { code: string; state: string }) {
    try {
      let userAgent = 'Unknow'
      let ip = 'Unknow'
      // lấy state từ url
      try {
        // nếu có thì chuyển về từ base64 về json
        if (state) {
          const clientInfo = JSON.parse(Buffer.from(state, 'base64').toString()) as GoogleAuthStateType
          userAgent = clientInfo.userAgent
          ip = clientInfo.ip
        }
      } catch (error) {
        console.log('Error parsing state:', error)
      }

      // dùng code để lấy token
      const { tokens } = await this.oauth2Client.getToken(code)
      console.log('Google tokens:', tokens)

      //Dùng để gắn thông tin vào tokens
      this.oauth2Client.setCredentials(tokens)

      // lấy thông tin user
      const oauth2 = google.oauth2({
        auth: this.oauth2Client,
        version: 'v2',
      })

      const { data } = await oauth2.userinfo.get()
      // check email
      if (!data.email) {
        throw new Error('Không thể lấy email từ Google')
      }

      let user = await this.authRepository.findUnipheUserIncludeRole({
        email: data.email,
      })

      if (!user) {
        const clientRoleId = await this.roleService.getClientRoleId()
        const randomPassword = uuidv4()
        const hashedPassword = await this.hashingService.hash(randomPassword)
        user = await this.authRepository.createUserInclueRole({
          email: data.email,
          name: data.name ?? 'No Name',
          password: hashedPassword,
          roleId: clientRoleId,
          phoneNumber: '',
          avatar: data.picture ?? '',
        })
      }

      const devece = await this.authRepository.createDevice({
        userId: user.id,
        userAgent,
        ip,
      })

      const authTokens = await this.authService.generateTokens({
        userId: user.id,
        roleId: user.roleId,
        deviceId: devece.id,
        roleName: user.role.name,
      })
      return authTokens
    } catch (error) {
      console.log('Google callback error:', error)

      throw error
    }
  }
}
