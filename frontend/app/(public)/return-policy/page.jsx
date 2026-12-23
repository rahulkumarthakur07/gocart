import PolicyPage from "@/components/PolicyPage"

export const metadata = { title: 'Returns and refunds - Yetiwize', description: 'How to send something back and get your money back.' }

export default function ReturnPolicy() {
    return (
        <PolicyPage
            title="Returns and refunds"
            updated="December 24, 2026"
            intro="Each store decides how long it takes returns. You find it on the product page, for example “Returns within 7 days of delivery”. An order keeps the time that applied when you placed it."
            sections={[
                ['How to return something', [
                    'Open My Orders and choose Return items next to the delivered order.',
                    'Say what you want to send back and why. Describe any damage.',
                    'The store approves or declines, and tells you how to send the items. You see its answer in My Orders.',
                    'Once this is settled, the store gives you your money back and the refund appears with your order.',
                ]],
                ['What you get back', 'The refund is normally what you paid for the items, after discounts. Whether the delivery charge and the cost of sending items back are covered is up to the store, unless the law says otherwise. Ask the store if the item arrived damaged or was the wrong one.'],
                ['How you are paid back', 'You pay stores in cash on delivery, so the store also pays you back directly, for example in cash or by bank transfer. Yetiwize does not hold the money.'],
                ['Condition of the items', 'Send items back unused and in their packaging, unless they arrived damaged or were not what you ordered. For hygiene or safety, a store may decline items such as opened cosmetics or food.'],
                ['Cancelling before delivery', 'Until the store starts to prepare your order you can cancel it yourself in My Orders, and pay nothing.'],
                ['If you do not agree with the store', 'Write to the store first. If that does not help, contact us with your order number. Your rights by law are not limited by this policy.'],
            ]}
        />
    )
}
