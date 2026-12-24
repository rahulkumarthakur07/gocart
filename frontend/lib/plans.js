const count = (value, singular, plural) =>
    value == null ? `Unlimited ${plural}` : `${value} ${value === 1 ? singular : plural}`

export function planFeatures(plan) {
    return [
        count(plan.maxProducts, 'product', 'products'),
        count(plan.maxActiveOffers, 'active offer', 'active offers'),
        count(plan.maxShareLinks, 'tracked link', 'tracked links'),
        count(plan.maxStaff, 'staff member', 'staff members'),
        'Your own store page',
        plan.templates?.length > 0 && `${plan.templates.length === 1 ? 'Template' : 'Templates'}: ${plan.templates.map(({ name }) => name).join(', ')}`,
        ...(plan.integrations || []).map(({ name }) => name),
        plan.inventoryAlerts && 'Low stock alerts',
        plan.salesReports && 'Sales reports',
        plan.advancedReports && 'Advanced reports',
        plan.priorityListing && 'Priority listing in the shop',
    ].filter(Boolean)
}
