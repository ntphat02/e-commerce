// Trong file MediaController.ts
import {
  Controller,
  FileTypeValidator,
  Get,
  MaxFileSizeValidator,
  Param,
  ParseFilePipe,
  Post,
  Res,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common'
import { FilesInterceptor } from '@nestjs/platform-express'
import envConfig from 'src/shared/config'
import type { Request, Response } from 'express'
import path from 'path'
import { UPLOAD_DIR } from 'src/shared/constants/other.constant'
import { IsPublic } from 'src/shared/decorators/auth.decorator'
import { error, log } from 'console'
import { S3Service } from 'src/shared/services/S3.service'
import { ParseFilePipeUnlick } from './parse-file-with-unlink.pipe'
@Controller('media')
export class MediaController {
  constructor(private readonly s3Service: S3Service) {}

  @Post('images/upload')
  @UseInterceptors(FilesInterceptor('files', 50))
  async uploadFile(
    @UploadedFiles(
      new ParseFilePipeUnlick({
        validators: [
          new MaxFileSizeValidator({ maxSize: 1024 }), // 2MB
          // Sửa regex để khớp với MIME Types: image/jpeg, image/png, v.v.
          new FileTypeValidator({
            fileType: /.(jpg|jpeg|png|webp)$/i,
            skipMagicNumbersValidation: true,
          }),
        ],
      }),
    )
    files: Array<Express.Multer.File>,
  ) {
    const result = await Promise.all(
      files.map((file) => {
        return this.s3Service
          .uploadFile({
            fileName: file.filename,
            filePath: file.path,
            contentType: file.mimetype,
          })
          .then((res) => {
            return { url: res.Location }
          })
      }),
    )
    return result
  }

  @Get('static/:fileName')
  @IsPublic()
  serveFile(@Param('fileName') fileName: string, @Res() res: Response) {
    return res.sendFile(path.resolve(UPLOAD_DIR, fileName), (error) => {
      if (error) {
        res.status(404).json({
          message: 'File not found',
          statusCode: 404,
        })
      }
    })
  }
}
