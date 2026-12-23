import Link from "@/components/Link"
import { ArrowRightIcon } from "lucide-react"

export default function StoreNotFound() {
    return (
        <div className="min-h-[70vh] mx-6 flex flex-col items-center justify-center text-center">
            <h1 className="text-2xl sm:text-4xl font-semibold text-slate-400">This store is not available</h1>
            <Link href="/shop" className="bg-slate-700 text-white flex items-center gap-2 mt-8 p-2 px-6 max-sm:text-sm rounded-full">
                Go to shop <ArrowRightIcon size={18} />
            </Link>
        </div>
    )
}
