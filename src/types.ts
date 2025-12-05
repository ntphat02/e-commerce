import { VariantsType } from './routes/product/product.models'

declare global {
  namespace PrismaJson {
    type Variants = VariantsType
  }
}
