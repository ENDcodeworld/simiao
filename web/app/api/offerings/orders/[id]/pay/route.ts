import { prisma } from '@/lib/db'
import { ok, fail } from '@/lib/response'
import { requireUser } from '@/lib/auth'

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const { session, error } = await requireUser(req)
  if (error) return error
  const order = await prisma.order.findUnique({ where: { id: params.id } })
  if (!order) return fail(300001, '订单不存在')
  if (order.userId !== session!.userId) return fail(100003, '无权限')
  if (order.status !== 'pending') return fail(300002, '订单状态不允许支付')

  // mock 支付：直接置为 paid
  const updated = await prisma.order.update({
    where: { id: order.id },
    data: {
      status: 'paid',
      payMethod: 'mock',
      payTime: new Date(),
    },
  })
  return ok({ status: updated.status, orderId: updated.id })
}
