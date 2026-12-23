'use client'
import Image from "next/image"
import { imageUrl } from "@/lib/images"

// Picture of a person or store, or their initial when there is none.
const Avatar = ({ src, name, size = 32, className = "rounded-full" }) => {
    const style = { width: size, height: size }
    const url = imageUrl(src)

    if (url) {
        return <Image src={url} alt="" width={size} height={size} className={`shrink-0 object-cover ${className}`} style={style} />
    }

    return (
        <span
            className={`inline-flex shrink-0 items-center justify-center bg-violet-100 font-medium text-violet-700 ${className}`}
            style={{ ...style, fontSize: Math.max(12, size / 3) }}
        >
            {(name || 'Y').slice(0, 1).toUpperCase()}
        </span>
    )
}

export default Avatar
