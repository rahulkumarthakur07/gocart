import { prisma } from './prisma.js'
import { AppError } from './http.js'
import { getEffectivePlan } from './plans.js'
import { bool, idList } from './validate.js'

// The catalog lives in code. Admins choose the plans that include an app (PlanIntegration) and
// can turn it off for every store (IntegrationSwitch).
export const INTEGRATIONS = [
  {
    key: 'smtp',
    name: 'Email SMTP',
    description: 'Send store mail from your own mail server, including staff invites.',
    configurable: true,
  },
  {
    key: 'whatsapp',
    name: 'WhatsApp chat',
    description: 'A floating chat button for instant customer support on WhatsApp.',
    configurable: true,
  },
  {
    key: 'tawk',
    name: 'Tawk.to',
    description: 'Live chat on your store page, with visitor monitoring and tickets. It needs a free tawk.to account.',
    configurable: true,
  },
  {
    key: 'stripe',
    name: 'Card payments',
    description: 'Accept cards at checkout. Stripe stays off until card checkout is enabled for the marketplace.',
    configurable: false,
  },
  {
    key: 'cod',
    name: 'Cash on delivery',
    description: 'Shoppers pay when the order arrives. This is the live checkout method.',
    // The only way to pay, so no plan or switch takes it away.
    always: true,
    configurable: false,
  },
]

export function getIntegration(key) {
  return INTEGRATIONS.find((item) => item.key === key) || null
}

// The keys that are turned off for everyone.
export async function switchedOff(client = prisma) {
  const rows = await client.integrationSwitch.findMany({ where: { enabled: false }, select: { key: true } })
  return new Set(rows.map((row) => row.key))
}

const plansWithApps = (client) =>
  client.plan.findMany({ include: { integrations: { select: { key: true } } }, orderBy: { sortOrder: 'asc' } })

const planIncludes = (plan, integration) =>
  Boolean(integration.always || plan?.integrations.some((row) => row.key === integration.key))

export async function accessForStore(storeId, client = prisma) {
  const [plan, grants, plans, off, smtp] = await Promise.all([
    getEffectivePlan(storeId, client),
    client.storeIntegration.findMany({ where: { storeId } }),
    plansWithApps(client),
    switchedOff(client),
    client.storeSmtp.findUnique({ where: { storeId } }),
  ])
  const byKey = Object.fromEntries(grants.map((row) => [row.key, row]))
  return { plan, grants: byKey, plans, off, smtp }
}

export function serializeIntegration(integration, { plan, grants, plans, off, smtp }) {
  const row = grants[integration.key]
  const available = !off.has(integration.key)
  const included = planIncludes(plans.find((item) => item.id === plan.id), integration)
  const granted = Boolean(row?.granted)
  const allowed = available && (included || granted)
  // The cheapest plan on offer that has it, or null.
  const minPlan = plans.find((item) => item.isActive && planIncludes(item, integration))
  return {
    key: integration.key,
    name: integration.name,
    description: integration.description,
    minPlan: minPlan ? { id: minPlan.id, name: minPlan.name } : null,
    configurable: integration.configurable,
    available,
    included,
    granted,
    allowed,
    requestStatus: row?.requestStatus || null,
    requestedAt: row?.requestedAt || null,
    enabled: allowed && (integration.key === 'smtp' ? Boolean(smtp?.enabled) : Boolean(integration.always || row?.enabled)),
    configured: integration.key === 'smtp' ? Boolean(smtp?.host && smtp?.fromEmail) : Object.keys(row?.settings ?? {}).length > 0,
  }
}

export async function catalogForStore(storeId, client = prisma) {
  const access = await accessForStore(storeId, client)
  return {
    plan: { id: access.plan.id, name: access.plan.name, sortOrder: access.plan.sortOrder },
    integrations: INTEGRATIONS.map((item) => serializeIntegration(item, access)).filter((item) => item.available),
  }
}

function assertAvailable({ available, name }) {
  if (!available) throw new AppError(403, `${name} is turned off for all stores at the moment`)
}

export async function assertIntegrationAllowed(storeId, key, client = prisma) {
  const integration = getIntegration(key)
  if (!integration) throw new AppError(404, 'Integration not found')
  const access = await accessForStore(storeId, client)
  const item = serializeIntegration(integration, access)
  assertAvailable(item)
  if (!item.allowed) {
    throw new AppError(403, `${integration.name} is not included in your ${access.plan.name} plan`)
  }
  return item
}

export async function requestIntegration(storeId, key) {
  const integration = getIntegration(key)
  if (!integration) throw new AppError(404, 'Integration not found')
  const access = await accessForStore(storeId)
  const item = serializeIntegration(integration, access)
  assertAvailable(item)
  if (item.allowed) {
    throw new AppError(400, `${integration.name} is already included for this store`)
  }
  if (item.requestStatus === 'pending') {
    throw new AppError(409, `${integration.name} is already requested`)
  }
  await prisma.storeIntegration.upsert({
    where: { storeId_key: { storeId, key } },
    create: { storeId, key, requestStatus: 'pending', requestedAt: new Date() },
    update: { requestStatus: 'pending', requestedAt: new Date(), granted: false },
  })
  return catalogForStore(storeId)
}

// Everything an admin decides about integrations: the switch and plans of each, and the stores
// that asked for one or have it on top of their plan.
export async function adminIntegrationBoard() {
  const [plans, off, rows, chats, smtp] = await Promise.all([
    plansWithApps(prisma),
    switchedOff(),
    prisma.storeIntegration.findMany({
      where: { OR: [{ requestStatus: 'pending' }, { granted: true }] },
      include: { store: { select: { id: true, name: true, username: true, subscription: { include: { plan: true } } } } },
      orderBy: { requestedAt: 'asc' },
    }),
    prisma.storeIntegration.groupBy({ by: ['key'], where: { enabled: true }, _count: true }),
    prisma.storeSmtp.count({ where: { enabled: true } }),
  ])
  const show = (row) => ({
    id: row.id,
    key: row.key,
    name: getIntegration(row.key)?.name || row.key,
    requestStatus: row.requestStatus,
    requestedAt: row.requestedAt,
    store: { id: row.store.id, name: row.store.name, username: row.store.username },
    plan: row.store.subscription?.plan
      ? { id: row.store.subscription.plan.id, name: row.store.subscription.plan.name }
      : null,
  })
  return {
    integrations: INTEGRATIONS.map((item) => ({
      key: item.key,
      name: item.name,
      description: item.description,
      configurable: item.configurable,
      always: Boolean(item.always),
      enabled: !off.has(item.key),
      planIds: plans.filter((plan) => planIncludes(plan, item)).map((plan) => plan.id),
      // Stores that turned it on themselves.
      stores: item.key === 'smtp' ? smtp : chats.find((row) => row.key === item.key)?._count ?? 0,
    })),
    plans: plans.map(({ id, name, isActive }) => ({ id, name, isActive })),
    requests: rows.filter((row) => row.requestStatus === 'pending').map(show),
    grants: rows.filter((row) => row.granted).map(show),
  }
}

// body: { enabled } and/or { planIds }. What stores set up stays, so turning it on again
// brings everything back.
export async function saveIntegration(key, body) {
  const integration = getIntegration(key)
  if (!integration) throw new AppError(404, 'Integration not found')
  if (integration.always) throw new AppError(400, `${integration.name} is the only way to pay, so it stays on for every plan`)
  const enabled = body.enabled === undefined ? undefined : bool(body.enabled, 'Enabled')
  const planIds = body.planIds === undefined ? undefined : idList(body.planIds, 'Plans')
  await prisma.$transaction(async (tx) => {
    if (enabled !== undefined) {
      await tx.integrationSwitch.upsert({ where: { key }, create: { key, enabled }, update: { enabled } })
    }
    if (planIds) {
      if ((await tx.plan.count({ where: { id: { in: planIds } } })) !== planIds.length) throw new AppError(400, 'Unknown plan')
      await tx.planIntegration.deleteMany({ where: { key } })
      await tx.planIntegration.createMany({ data: planIds.map((planId) => ({ planId, key })) })
    }
  })
  return adminIntegrationBoard()
}

// approve or decline a request, or revoke what a store was given on top of its plan.
export async function reviewIntegrationRequest(id, action) {
  if (!['approve', 'decline', 'revoke'].includes(action)) {
    throw new AppError(400, 'Action must be approve, decline or revoke')
  }
  const row = await prisma.storeIntegration.findUnique({ where: { id } })
  if (!row || (action === 'revoke' ? !row.granted : row.requestStatus !== 'pending')) {
    throw new AppError(404, action === 'revoke' ? 'This store has no extra access' : 'Integration request not found')
  }
  return prisma.storeIntegration.update({
    where: { id },
    data:
      action === 'approve'
        ? { granted: true, requestStatus: 'approved' }
        : { granted: false, requestStatus: action === 'revoke' ? null : 'declined' },
  })
}
