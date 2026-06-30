/**
 * 寺庙端 / 平台端 · 仪表盘统计
 * GET /api/admin/dashboard?templeId=xxx&range=7d|30d|90d|all
 */
import { z } from 'zod'
import { prisma } from '@/lib/db'
import { ok, fail } from '@/lib/response'
import { requireTempleAccess } from '@/lib/auth'

const Query = z.object({
  templeId: z.string().min(1),
  range: z.enum(['7d', '30d', '90d', 'all']).default('30d'),
})

function rangeStart(range: string): Date {
  const d = new Date()
  if (range === '7d') d.setDate(d.getDate() - 7)
  else if (range === '30d') d.setDate(d.getDate() - 30)
  else if (range === '90d') d.setDate(d.getDate() - 90)
  else d.setFullYear(d.getFullYear() - 5) // all
  return d
}

export async function GET(req: Request) {
  const url = new URL(req.url)
  const parsed = Query.safeParse({
    templeId: url.searchParams.get('templeId'),
    range: url.searchParams.get('range') || '30d',
  })
  if (!parsed.success) return fail(500000, '参数错误')
  const { templeId, range } = parsed.data

  const access = await requireTempleAccess(req, templeId)
  if (!access.ok) return access.error

  const since = rangeStart(range)
  const [
    revenueAgg,
    orderCount,
    paidCount,
    doneCount,
    refundAgg,
    todayOrders,
    pendingOrders,
    topProducts,
    dailySeries,
    recentOrders,
  ] = await Promise.all([
    // 总营收
    prisma.order.aggregate({
      where: {
        templeId,
        status: { in: ['paid', 'fulfilled', 'done'] },
        payTime: { gte: since },
      },
      _sum: { totalAmount: true },
    }),
    // 总订单
    prisma.order.count({
      where: { templeId, createdAt: { gte: since } },
    }),
    // 已支付
    prisma.order.count({
      where: { templeId, status: { in: ['paid', 'fulfilled', 'done'] }, payTime: { gte: since } },
    }),
    // 已完成
    prisma.order.count({
      where: { templeId, status: 'done', doneTime: { gte: since } },
    }),
    // 退款总额
    prisma.order.aggregate({
      where: { templeId, status: { in: ['refunded', 'refunding'] }, refundTime: { gte: since } },
      _sum: { refundAmount: true },
    }),
    // 今日订单
    prisma.order.count({
      where: {
        templeId,
        createdAt: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
        },
      },
    }),
    // 待处理
    prisma.order.count({
      where: { templeId, status: { in: ['paid', 'fulfilled'] } },
    }),
    // Top 5 商品
    prisma.offeringItem.groupBy({
      by: ['productId'],
      where: {
        order: { templeId, status: { in: ['paid', 'fulfilled', 'done'] } },
      },
      _sum: { quantity: true, subtotal: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 5,
    }),
    // 30 天日营收序列
    prisma.$queryRaw<
      { date: string; revenue: number; orders: number }[]
    >`
      SELECT
        date(createdAt) as date,
        SUM(CASE WHEN status IN ('paid','fulfilled','done') THEN totalAmount ELSE 0 END) as revenue,
        COUNT(*) as orders
      FROM "Order"
      WHERE templeId = ${templeId}
        AND createdAt >= datetime('now', '-30 day')
      GROUP BY date(createdAt)
      ORDER BY date ASC
    `,
    // 最近 10 单
    prisma.order.findMany({
      where: { templeId },
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: {
        id: true,
        orderNo: true,
        status: true,
        totalAmount: true,
        createdAt: true,
        user: { select: { nickname: true } },
        items: { select: { quantity: true, product: { select: { name: true } } } },
      },
    }),
  ])

  // 查 top 商品的详情
  const topProductIds = topProducts.map((p) => p.productId)
  const topProductDetails = await prisma.product.findMany({
    where: { id: { in: topProductIds } },
    select: { id: true, name: true, coverImage: true, price: true, category: true },
  })
  const topProductMap = new Map(topProductDetails.map((p) => [p.id, p]))
  const topProductsFull = topProducts.map((p) => ({
    ...p,
    product: topProductMap.get(p.productId),
  }))

  const revenue = revenueAgg._sum.totalAmount || 0
  const refund = refundAgg._sum.refundAmount || 0
  const netRevenue = revenue - refund
  const conversion = orderCount > 0 ? (paidCount / orderCount) * 100 : 0
  const completion = paidCount > 0 ? (doneCount / paidCount) * 100 : 0

  return ok({
    summary: {
      revenue,
      refund,
      netRevenue,
      orderCount,
      paidCount,
      doneCount,
      conversion: Number(conversion.toFixed(1)),
      completion: Number(completion.toFixed(1)),
      todayOrders,
      pendingOrders,
    },
    topProducts: topProductsFull,
    dailySeries,
    recentOrders,
    range,
  })
}
