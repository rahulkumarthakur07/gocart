import PolicyPage from "@/components/PolicyPage"

export const metadata = { title: 'Terms of use - Yetiwize', description: 'The rules for shopping and selling on Yetiwize.' }

export default function Terms() {
    return (
        <PolicyPage
            title="Terms of use"
            updated="December 24, 2026"
            intro="By creating an account, ordering or opening a store on Yetiwize you agree to these terms."
            sections={[
                ['Who sells to you', 'Every product is sold by the store named on its page, not by Yetiwize. When you order, you buy from that store. It is responsible for the product, the delivery and any return. A cart with products of several stores becomes one order for each store.'],
                ['Your account', 'Give correct details, keep your password to yourself and tell us if someone else uses your account. One person may not pretend to be another.'],
                ['Prices, delivery and payment', [
                    'Prices are set by the store and shown in its currency. The cart shows discounts and the delivery charge before you order.',
                    'You pay in cash when the order arrives, unless the checkout offers another way.',
                    'Stock is limited. A store may cancel an order it cannot fulfil, and you then pay nothing.',
                ]],
                ['Cancelling and returns', 'You can cancel an order in My Orders until the store starts to prepare it. After delivery, the return policy applies.'],
                ['Reviews', 'Review only what you bought, and be honest and respectful. We may remove reviews that are false, insulting or against the law.'],
                ['If you sell here', [
                    'Sell only what you own or may sell, describe it truthfully, and follow the law for your products, prices and taxes.',
                    'Deliver what was ordered, answer your customers, and use their data only for their order.',
                    'A new store may run on trial until we approve it. We may refuse or close a store that breaks these terms.',
                    'Paid plans last for the period shown on your subscription page. When one ends, the store continues with the limits of the free plan.',
                ]],
                ['What is not allowed', 'Illegal, dangerous, stolen or counterfeit goods, misleading offers, attempts to break into accounts or disturb the website, and collecting other people\'s data.'],
                ['Our responsibility', 'We work to keep the marketplace available and correct, but cannot promise that it never fails. We are not a party to the sale between you and a store. Rights that the law gives you as a consumer stay as they are.'],
                ['Changes', 'We may update these terms. The date at the top shows when that last happened.'],
            ]}
        />
    )
}
