import PolicyPage from "@/components/PolicyPage"

export const metadata = { title: 'Privacy policy - Yetiwize', description: 'What Yetiwize and its stores know about you, and why.' }

export default function Privacy() {
    return (
        <PolicyPage
            title="Privacy policy"
            updated="December 24, 2026"
            intro="Yetiwize is a marketplace: independent stores sell here, and we run the website. This page says which personal data we keep, what it is for and who sees it."
            sections={[
                ['What we keep', [
                    'Your account: name, email address, an optional picture, and your password in a form that cannot be read back.',
                    'Delivery addresses you save, with the name and phone number for each.',
                    'Your orders, returns, reviews and the cart you left.',
                    'If you open a store: its name, description, logo, contact details, address and, if you pick one, its place on the map.',
                    'Your email address if you sign up for a newsletter.',
                ]],
                ['Visits and storage in your browser', 'We count visits to stores and products with a random number that is kept in your browser. It does not contain your name or email address.', 'Stores can share links that count who opened them, with the same number and the time. Your browser remembers the last one of each store for 7 days. If you order there in that time, the store sees which link the order came from.', 'Your browser also remembers that you are signed in, your cart and a few choices such as closing the offer banner. We do not use advertising trackers.'],
                ['Protecting accounts', 'To stop password guessing we count sign-in attempts for a short time, by email address and internet address. Both are stored scrambled.'],
                ['Who sees your data', [
                    'A store you order from sees your name, email address, delivery address, phone number and that order, so it can deliver it. Its staff may see this too.',
                    'Reviews are public, with your name and picture.',
                    'Our administrators can see accounts, stores and orders to run and support the marketplace.',
                    'Companies that work for us, such as our hosting and email providers, process data on our behalf.',
                    'If you open a map, it is loaded from OpenStreetMap, which then sees your internet address.',
                    'Some stores offer chat through WhatsApp or tawk.to. What you write there also falls under the privacy policy of that service.',
                ], 'We do not sell personal data.'],
                ['How long we keep it', 'Account data stays until you ask us to delete it. Orders are kept longer where stores need them for their records or the law asks for it.'],
                ['Your choices', 'You can change your name, picture and addresses in your account. To get a copy of your data, correct it or have your account deleted, contact us.'],
            ]}
        />
    )
}
