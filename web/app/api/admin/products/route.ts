/**
 * 寺庙端 · 商品管理
 * GET    /api/admin/products?templeId=&status=&keyword=&page=&pageSize=
 * POST   /api/admin/products  body: { templeId, name, description, price, cost, category, coverImage, stock }
 * PATCH  /api/admin/products/:id  body: { ... }
 * DELETE /api/admin/products/:id
 */
import { z } from 'zod'
import { prisma } from '@/lib/db'
import { ok, fail } from '@/lib/response'
import { requireTempleAccess } from '@/lib/auth'

const CreateBody = z.object({
  templeId: z.string().min(1),
  name: z.string().min(1).max(50),
  description: z.string().min(1).max(500),
  price: z.number().int().min(1),
  cost: z.number().int().min(0).default(0),
  category: z.enum(['incense', 'lamp', 'blessing', 'other']),
  coverImage: z.string().optional(),
  stock: z.number().int().min(-1).default(-1),
  sort: z.number().int().default(0),
})

export async function GET(req: Request) {
  const url = new URL(req.url)
  const templeId = url.searchParams.get('templeId') || ''
  if (!templeId) return fail(500000, '缺少 templeId')
  const access = await requireTempleAccess(req, templeId)
  if (!access.ok) return access.error

  const status = url.searchParams.get('status')
  const keyword = url.searchParams.get('keyword')
  const where: any = { templeId }
  if (status) where.status = status
  if (keyword) where.name = { contains: keyword }

  const list = await prisma.product.findMany({
    where,
    orderBy: [{ sort: 'asc' }, { createdAt: 'desc' }],
  })
  return ok({ list })
}

export async function POST(req: Request) {
  const json = await req.json().catch(() => ({}))
  const parsed = CreateBody.safeParse(json)
  if (!parsed.success) {
    return fail(500000, '参数错误：' + JSON.stringify(parsed.error.issues))
  }
  const data = parsed.data

  const access = await requireTempleAccess(req, data.templeId)
  if (!access.ok) return access.error

  const product = await prisma.product.create({ data })
  return ok({ product })
}
