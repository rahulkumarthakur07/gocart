'use client'
import NextLink from "next/link"
import { useNavigate } from "@/lib/navigation"

// The link for every page of the site. It is next/link, with the history rules of
// lib/navigation.js. A click that opens a new tab stays with the browser.
const Link = ({ href, replace, scroll, ...props }) => {
    const navigate = useNavigate()
    return <NextLink href={href} onNavigate={(event) => { event.preventDefault(); navigate(href, { replace, scroll }) }} {...props} />
}

export default Link
