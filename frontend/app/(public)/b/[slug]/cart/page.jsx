import { themedPage } from "@/lib/store-page"

export const dynamic = 'force-dynamic'

const { generateMetadata, Page } = themedPage('cart', 'Cart', () => '/cart')

export { generateMetadata }
export default Page
