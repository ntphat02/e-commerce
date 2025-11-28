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
import { error } from 'console'
@Controller('media')
export class MediaController {
  constructor() {}

  @Post('images/upload')
  @UseInterceptors(FilesInterceptor('files', 50))
  uploadFile(
    @UploadedFiles(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 2 * 1024 * 1024 }), // 2MB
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
    // Sửa lỗi cú pháp, trả về array các object chứa URL
    return files.map((file) => ({
      url: `${envConfig.PREFIX_PATH}/${file.filename}`,
    }))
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
