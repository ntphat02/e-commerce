import { Module } from '@nestjs/common'
import { MediaController } from './media.controller'
import { MulterModule } from '@nestjs/platform-express'
import multer from 'multer'
import path from 'path'
import { generateRandomFileName } from 'src/shared/helpers'
import fs, { existsSync, mkdir, mkdirSync } from 'fs'
import { UPLOAD_DIR } from 'src/shared/constants/other.constant'
import { S3Service } from 'src/shared/services/S3.service'
import { MediaService } from './media.service'
// path.resolve  dùng để tạo đường dẫn

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, UPLOAD_DIR)
  },
  filename: function (req, file, cb) {
    const newFileName = generateRandomFileName(file.originalname)

    cb(null, newFileName)
  },
})

@Module({
  imports: [
    MulterModule.register({
      storage,
    }),
  ],
  providers: [S3Service, MediaService],
  controllers: [MediaController],
})
export class MediaModule {
  constructor() {
    if (!existsSync(UPLOAD_DIR)) {
      mkdirSync(UPLOAD_DIR, { recursive: true })
    }
  }
}
