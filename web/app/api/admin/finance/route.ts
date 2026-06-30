/**
 * 寺庙端 · 财务报表
 * GET /api/admin/finance?templeId=&type=&from=&to=&page=
 */
import { prisma } from '@/lib/db'
import { ok, fail } from '@/lib/response'
import { requireTempleAccess } from '@/lib/auth'

export async function GET(req: Request) {
  const url = new URL(req.url)
  const templeId = url.searchParams.get('templeId') || ''
  if (!templeId) return fail(500000, '缺少 templeId')
  const access = await requireTempleAccess(req, templeId)
  if (!access.ok) return access.error

  const type = url.searchParams.get('type')
  const from = url.searchParams.get('from')
  const to = url.searchParams.get('to')
  const page = Math.max(1, parseInt(url.searchParams.get('page') || '1'))
  const pageSize = 30

  const where: any = { templeId }
  if (type) where.type = type
  if (from) where.createdAt = { ...where.createdAt, gte: new Date(from) }
  if (to) where.createdAt = { ...where.createdAt, lte: new Date(to) }

  const [list, total, summary, byType] = await Promise.all([
    prisma.financeRecord.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { order: { select: { orderNo: true, status: true } } },
    }),
    prisma.financeRecord.count({ where }),
    prisma.financeRecord.aggregate({
      where,
      _sum: { amount: true },
      _count: { _all: true },
    }),
    prisma.financeRecord.groupBy({
      by: ['type'],
      where,
      _sum: { amount: true },
      _count: { _all: true },
    }),
  ])

  // 当前余额
  const last = await prisma.financeRecord.findFirst({
    where: { templeId },
    orderBy: { createdAt: 'desc' },
  })

  return ok({
    list,
    total,
    page,
    pageSize,
    balance: last?.balance || 0,
    summary: {
      amount: summary._sum.amount || 0,
      count: summary._count._all,
    },
    byType,
  })
}
