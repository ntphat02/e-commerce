import { VariantsType } from './product/product.models'

declare global {
  namespace PrismaJson {
    type Variants = VariantsType
  }
}
