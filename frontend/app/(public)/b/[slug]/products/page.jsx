import { themedPage } from "@/lib/store-page"

export const dynamic = 'force-dynamic'

const { generateMetadata, Page } = themedPage('products', 'Products', (store) => `/b/${store.slug}`)

export { generateMetadata }
export default Page
