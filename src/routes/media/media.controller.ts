import {
  Controller,
  FileTypeValidator,
  MaxFileSizeValidator,
  ParseFilePipe,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'

@Controller('media')
export class MediaController {
  constructor() {}

  @Post('images/upload')
  @UseInterceptors(FileInterceptor('file'))
  uploadFile(@UploadedFile() file: Express.Multer.File) {
    new ParseFilePipe({
      validators: [
        new MaxFileSizeValidator({ maxSize: 10 }),
        new FileTypeValidator({ fileType: /\.(gif|jpe?g|tiff?|png|webp|bmp)$/ }),
      ],
    })
  }
}
