import { prisma } from '@/lib/db'
import { ok, fail } from '@/lib/response'
import { requireUser } from '@/lib/auth'

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const { session, error } = await requireUser(req)
  if (error) return error
  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: { items: true, temple: true },
  })
  if (!order) return fail(300001, '订单不存在')
  if (order.userId !== session!.userId) return fail(100003, '无权限')
  return ok(order)
}
