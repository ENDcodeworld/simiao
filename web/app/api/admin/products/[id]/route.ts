/**
 * 寺庙端 · 商品编辑 / 上下架
 * PATCH  /api/admin/products/:id
 * DELETE /api/admin/products/:id
 */
import { z } from 'zod'
import { prisma } from '@/lib/db'
import { ok, fail } from '@/lib/response'
import { requireTempleAccess } from '@/lib/auth'

const Body = z.object({
  name: z.string().min(1).max(50).optional(),
  description: z.string().min(1).max(500).optional(),
  price: z.number().int().min(1).optional(),
  cost: z.number().int().min(0).optional(),
  coverImage: z.string().optional(),
  stock: z.number().int().min(-1).optional(),
  sort: z.number().int().optional(),
  status: z.enum(['on_sale', 'off_shelf', 'draft']).optional(),
})

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const json = await req.json().catch(() => ({}))
  const parsed = Body.safeParse(json)
  if (!parsed.success) return fail(500000, '参数错误')
  const data = parsed.data

  const product = await prisma.product.findUnique({ where: { id: params.id } })
  if (!product) return fail(200002, '商品不存在')

  const access = await requireTempleAccess(req, product.templeId)
  if (!access.ok) return access.error

  const updated = await prisma.product.update({
    where: { id: product.id },
    data,
  })
  return ok({ product: updated })
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const product = await prisma.product.findUnique({
    where: { id: params.id },
    include: { items: true },
  })
  if (!product) return fail(200002, '商品不存在')
  if (product.items.length > 0) {
    return fail(500002, '该商品已有订单记录，无法删除，建议下架')
  }

  const access = await requireTempleAccess(req, product.templeId)
  if (!access.ok) return access.error

  await prisma.product.delete({ where: { id: product.id } })
  return ok({ deleted: true })
}
