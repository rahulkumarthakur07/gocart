// The asterisk after the label of a field that must be filled in. The field itself says so to
// screen readers, with `required` or aria-required. A field with only a placeholder has the
// asterisk in the placeholder.
const Required = () => <span aria-hidden className="text-red-500"> *</span>

export default Required
