import { S3 } from '@aws-sdk/client-s3'
import { Injectable } from '@nestjs/common'
import envConfig from '../config'
import { Upload } from '@aws-sdk/lib-storage'
import { readFileSync } from 'fs'

@Injectable()
export class S3Service {
  private s3: S3
  constructor() {
    this.s3 = new S3({
      region: envConfig.S3_REGION,
      credentials: {
        secretAccessKey: envConfig.S3_SECRET_KEY,
        accessKeyId: envConfig.S3_ACCESS_KEY,
      },
    })
  }

  uploadFile({ fileName, filePath, contentType }: { fileName: string; filePath: string; contentType: string }) {
    const parallelUploads3 = new Upload({
      client: this.s3,
      params: { Bucket: envConfig.S3_NAME, Key: fileName, Body: readFileSync(filePath), ContentType: contentType },

      // optional tags
      tags: [],

      queueSize: 4,

      partSize: 1024 * 1024 * 5,

      leavePartsOnError: false,
    })

    return parallelUploads3.done()
  }
}

// const testUpload = new S3Service()
// testUpload.uploadFile({
//   fileName: 'images/test.png',
//   filePath: 'D:/Downloads/Nestjs/e-commerce/upload/558c7496-1b3b-4363-ba56-3f0c0a3966a2.png',
//   contentType: 'images/png',
// })
