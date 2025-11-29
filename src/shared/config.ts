import fs from 'fs'
import path from 'path'
import dotenv from 'dotenv'
import z, { number } from 'zod'
dotenv.config({
  path: '.env',
})
if (!fs.existsSync(path.resolve('.env'))) {
  console.log('Không tìm thấy file .env')
  process.exit(1)
}

const ConfigSchema = z.object({
  DATABASE_URL: z.string(),
  ACCESS_TOKEN_SECRET: z.string(),
  REFRESH_TOKEN_SECRET: z.string(),
  ACCESS_TOKEN_EXPIRES_IN: z.string(),
  REFRESH_TOKEN_EXPIRES_IN: z.string(),
  SECRET_API_KEY: z.string(),
  ADMIN_NAME: z.string(),
  ADMIN_PASSWORD: z.string(),
  ADMIN_EMAIL: z.string(),
  ADMIN_NUMBER: z.string(),
  // OTP_EXPIRES_IN: z.string(),
  RESEND_API_KEY: z.string(),
  GOOGLE_CLIENT_ID: z.string(),
  GOOGLE_CLIENT_SECRET: z.string(),
  GOOGLE_REDIRECT_URI: z.string(),
  GOOGLE_CLIENT_REDIRECT_URI: z.string(),
  PREFIX_PATH: z.string(),
  S3_REGION: z.string(),
  S3_ACCESS_KEY: z.string(),
  S3_SECRET_KEY: z.string(),
  S3_NAME: z.string(),
})

const configServer = ConfigSchema.safeParse(process.env)
if (!configServer.success) {
  console.log('Các giá trị trong file .env không hợp lệ:')
  console.error(configServer.error)
  process.exit(1)
}
//class-validation
// class ConfigSchema {
//   @IsString()
//   DATABASE_URL: string
//   @IsString()
//   ACCESS_TOKEN_SECRET: string
//   @IsString()
//   REFRESH_TOKEN_SECRET: string
//   @IsString()
//   ACCESS_TOKEN_EXPIRES_IN: string
//   @IsString()
//   REFRESH_TOKEN_EXPIRES_IN: string
//   @IsString()
//   SECRET_API_KEY: string
// }

// const configServer = plainToInstance(ConfigSchema, process.env)
// const error = validateSync(configServer)

// if (error.length > 0) {
//   console.log('Các giá trị trong file .env không hợp lệ:')

//   const message = error.map((item) => {
//     return {
//       property: item.property,
//       constraints: item.constraints,
//       value: item.value,
//     }
//   })

//   throw message
// }
const envConfig = configServer.data
export default envConfig
