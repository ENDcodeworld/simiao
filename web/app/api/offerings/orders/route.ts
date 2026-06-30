import { z } from 'zod'
import { prisma } from '@/lib/db'
import { ok, fail } from '@/lib/response'
import { requireUser } from '@/lib/auth'
import { containsSensitiveWord } from '@/lib/compliance'

const Body = z.object({
  templeId: z.string().min(1),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(99),
      })
    )
    .min(1),
  blessing: z.string().max(200).optional(),
})

export async function POST(req: Request) {
  const idempotencyKey = req.headers.get('idempotency-key')
  if (!idempotencyKey) return fail(500000, '缺少 Idempotency-Key')

  const { session, error } = await requireUser(req)
  if (error) return error

  const json = await req.json().catch(() => null)
  const parsed = Body.safeParse(json)
  if (!parsed.success) return fail(500000, '参数错误')
  const { templeId, items, blessing } = parsed.data

  if (blessing && containsSensitiveWord(blessing)) {
    return fail(400001, '祈福语包含不当内容')
  }

  // 幂等
  const exists = await prisma.order.findUnique({
    where: { orderNo: idempotencyKey },
    include: { items: true },
  })
  if (exists) {
    return ok({ orderId: exists.id, orderNo: exists.orderNo, total: exists.totalAmount })
  }

  const productIds = items.map((i) => i.productId)
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, status: 'on_sale', templeId },
  })
  if (products.length !== new Set(productIds).size) {
    return fail(200003, '部分商品不可用')
  }

  const priceMap = new Map(products.map((p) => [p.id, p.price]))
  let total = 0
  const lineItems = items.map((i) => {
    const p = priceMap.get(i.productId)!
    total += p * i.quantity
    return { productId: i.productId, price: p, quantity: i.quantity, subtotal: p * i.quantity }
  })

  const order = await prisma.order.create({
    data: {
      orderNo: idempotencyKey,
      userId: session!.userId,
      templeId,
      totalAmount: total,
      blessing: blessing ?? null,
      items: { create: lineItems },
    },
    include: { items: true },
  })
  return ok({ orderId: order.id, orderNo: order.orderNo, total: order.totalAmount })
}

export async function GET(req: Request) {
  const { session, error } = await requireUser(req)
  if (error) return error
  const list = await prisma.order.findMany({
    where: { userId: session!.userId },
    orderBy: { createdAt: 'desc' },
    include: { items: true, temple: { select: { id: true, name: true } } },
  })
  return ok({ list })
}
