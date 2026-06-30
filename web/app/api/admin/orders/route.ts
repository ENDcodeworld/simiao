/**
 * 寺庙端 · 订单管理
 * GET  /api/admin/orders?templeId=&status=&keyword=&page=&pageSize=
 * PATCH /api/admin/orders/:id  (状态变更：fulfilled / done / canceled / refunded)
 */
import { z } from 'zod'
import { prisma } from '@/lib/db'
import { ok, fail } from '@/lib/response'
import { requireTempleAccess } from '@/lib/auth'

// 平台抽佣比例（分）
const PLATFORM_FEE_RATE = 0.05

export async function GET(req: Request) {
  const url = new URL(req.url)
  const templeId = url.searchParams.get('templeId') || ''
  const status = url.searchParams.get('status') || ''
  const keyword = url.searchParams.get('keyword') || ''
  const page = Math.max(1, parseInt(url.searchParams.get('page') || '1'))
  const pageSize = Math.min(100, parseInt(url.searchParams.get('pageSize') || '20'))

  if (!templeId) return fail(500000, '缺少 templeId')
  const access = await requireTempleAccess(req, templeId)
  if (!access.ok) return access.error

  const where: any = { templeId }
  if (status) where.status = status
  if (keyword) {
    where.OR = [
      { orderNo: { contains: keyword } },
      { user: { nickname: { contains: keyword } } },
      { blessing: { contains: keyword } },
    ]
  }

  const [total, list] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        user: { select: { id: true, nickname: true, avatar: true, phone: true } },
        items: {
          include: { product: { select: { id: true, name: true, coverImage: true, price: true, category: true } } },
        },
        events: {
          orderBy: { createdAt: 'asc' },
        },
      },
    }),
  ])

  return ok({ list, total, page, pageSize })
}
