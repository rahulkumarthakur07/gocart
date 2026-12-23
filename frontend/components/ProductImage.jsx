'use client'
import Image from "next/image"
import { ImageIcon } from "lucide-react"
import { imageUrl, thumbUrl } from "@/lib/images"

// Shows the small version of an image; `full` is for the large view on the product page.
// next/image throws without a src, and a product may have no images yet.
const ProductImage = ({ src, alt = "", width = 45, height = 45, className = "", full }) => {
    const url = full ? imageUrl(src) : thumbUrl(src)
    if (!url) return <ImageIcon size={Math.min(width, 48)} strokeWidth={1.5} className="text-slate-300" aria-label="No image" />
    return <Image src={url} alt={alt} width={width} height={height} className={className} />
}

export default ProductImage
