import { themedPage } from "@/lib/store-page"

export const dynamic = 'force-dynamic'

const { generateMetadata, Page } = themedPage('product', 'Product', (_store, productId) => `/product/${productId}`)

export { generateMetadata }
export default Page
