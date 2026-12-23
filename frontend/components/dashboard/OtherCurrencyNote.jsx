// Says which orders a total leaves out: amounts in different currencies are never added up.
const OtherCurrencyNote = ({ count, currency }) => count > 0 && (
    <p className="mt-3 text-sm text-slate-500">
        Money totals only count orders in {currency?.code || 'the default currency'}. {count === 1 ? '1 order in another currency is' : `${count} orders in other currencies are`} left out.
    </p>
)

export default OtherCurrencyNote
