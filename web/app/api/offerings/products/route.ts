import { prisma } from '@/lib/db'
import { ok, fail } from '@/lib/response'

export async function GET(req: Request) {
  const url = new URL(req.url)
  const templeId = url.searchParams.get('templeId')
  const category = url.searchParams.get('category')
  const where: any = { status: 'on_sale' }
  if (templeId) where.templeId = templeId
  if (category) where.category = category
  const list = await prisma.product.findMany({ where, orderBy: { createdAt: 'desc' } })
  return ok({ list })
}
