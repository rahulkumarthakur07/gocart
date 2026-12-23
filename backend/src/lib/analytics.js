import { prisma } from './prisma.js'

const DAY = 24 * 60 * 60 * 1000

// Days are UTC days, like the dates on the charts.
export const startOfDay = (date = new Date()) => new Date(date.toISOString().slice(0, 10))

// The first day of a period of `days` days that ends today.
export const periodStart = (days) => new Date(startOfDay().getTime() - (days - 1) * DAY)

// Visitors of a store next to its orders. Orders from before visits were first recorded are
// left out of `conversion`: nobody counted the visitors behind them.
export async function storeTraffic(storeId, since) {
  const [totals, first] = await Promise.all([
    prisma.$queryRaw`
      SELECT COUNT(DISTINCT "visitorId")::int AS "visitors",
             COUNT(DISTINCT "visitorId") FILTER (WHERE "productId" IS NOT NULL)::int AS "productVisitors",
             COUNT("productId")::int AS "productViews"
      FROM "StoreVisit" WHERE "storeId" = ${storeId} AND "day" >= ${since}`,
    prisma.storeVisit.findFirst({ where: { storeId }, orderBy: { day: 'asc' }, select: { day: true } }),
  ])
  const placed = (from) => prisma.order.count({ where: { storeId, status: { not: 'CANCELLED' }, createdAt: { gte: from } } })
  const [orders, trackedOrders] = await Promise.all([
    placed(since),
    first ? placed(first.day > since ? first.day : since) : 0,
  ])
  const [{ visitors, productVisitors, productViews }] = totals
  return {
    visitors,
    productVisitors,
    productViews,
    orders,
    trackedOrders,
    trackedSince: first?.day ?? null,
    // Orders per 100 visitors, with one decimal. Null without visitors.
    conversion: visitors ? Math.round((trackedOrders / visitors) * 1000) / 10 : null,
  }
}

export function visitorsPerDay(storeId, since) {
  return prisma.$queryRaw`
    SELECT "day", COUNT(DISTINCT "visitorId")::int AS "visitors"
    FROM "StoreVisit" WHERE "storeId" = ${storeId} AND "day" >= ${since}
    GROUP BY "day"`
}

// One row for every day since `since`, so quiet days show as 0.
export function daySeries(since) {
  const rows = new Map()
  for (let time = since.getTime(); time <= Date.now(); time += DAY) {
    const date = new Date(time).toISOString().slice(0, 10)
    rows.set(date, { date, visitors: 0, orders: 0, sales: 0 })
  }
  return rows
}
