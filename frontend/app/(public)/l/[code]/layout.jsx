// A tracked link only passes shoppers on, so search engines keep the page behind it instead.
export const metadata = { robots: { index: false, follow: false } }

export default function ShareLinkLayout({ children }) {
    return children
}
