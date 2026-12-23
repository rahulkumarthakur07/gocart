import upload_area from "./upload_area.svg"
import hero_model_img from "./hero_model_img.webp"
import hero_product_img1 from "./hero_product_img1.png"
import hero_product_img2 from "./hero_product_img2.png"
import { BarChart3Icon, BoxesIcon, ClockFadingIcon, HeadsetIcon, SendIcon, TagIcon } from "lucide-react";

export const assets = {
    upload_area, hero_model_img,
    hero_product_img1, hero_product_img2,
}

export const ourSpecsData = [
    { title: "Your store page", description: "Give your business a public shop with products, offers, and reviews.", icon: SendIcon, accent: '#05DF72' },
    { title: "Catalog and orders", description: "List products, take orders, and keep shoppers updated from one dashboard.", icon: ClockFadingIcon, accent: '#FF8904' },
    { title: "Store offers", description: "Put products on offer so shoppers see the sale on the store and in the shop.", icon: TagIcon, accent: '#A684FF' },
    { title: "Inventory and staff", description: "Track stock, invite staff, and keep the catalog moving as the team grows.", icon: BoxesIcon, accent: '#05DF72' },
    { title: "Sales reports", description: "See sales, low stock, and store performance when the plan includes reports.", icon: BarChart3Icon, accent: '#FF8904' },
    { title: "Plans that grow", description: "Start free, then add staff, offers, reports, and integrations as you grow.", icon: HeadsetIcon, accent: '#A684FF' }
]

