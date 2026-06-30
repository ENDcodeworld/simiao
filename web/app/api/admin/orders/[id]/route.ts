/**
 * 寺庙端 · 订单状态变更
 * PATCH /api/admin/orders/:id
 * body: { action: 'fulfill' | 'done' | 'cancel' | 'refund' | 'remark', proofImages?, remark?, refundAmount? }
 */
import { z } from 'zod'
import { prisma } from '@/lib/db'
import { ok, fail } from '@/lib/response'
import { requireTempleAccess } from '@/lib/auth'

const Body = z.object({
  action: z.enum(['fulfill', 'done', 'cancel', 'refund', 'remark']),
  proofImages: z.array(z.string()).optional(),
  remark: z.string().max(500).optional(),
  refundAmount: z.number().int().min(0).optional(),
})

const PLATFORM_FEE_RATE = 0.05

type FinanceEntry = {
  templeId: string
  orderId: string
  type: string
  amount: number
  remark: string
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const json = await req.json().catch(() => ({}))
  const parsed = Body.safeParse(json)
  if (!parsed.success) return fail(500000, '参数错误')
  const { action, proofImages, remark, refundAmount } = parsed.data

  const order = await prisma.order.findUnique({ where: { id: params.id } })
  if (!order) return fail(200002, '订单不存在')

  const access = await requireTempleAccess(req, order.templeId)
  if (!access.ok) return access.error

  const operator = access.user.id
  const now = new Date()
  let eventType = action
  let updateData: any = {}
  const financeEntries: FinanceEntry[] = []

  switch (action) {
    case 'fulfill':
      if (order.status !== 'paid') return fail(500001, '仅"已支付"订单可接单')
      updateData = { status: 'fulfilled', fulfillTime: now }
      break
    case 'done':
      if (!['paid', 'fulfilled'].includes(order.status))
        return fail(500001, '当前状态不可标记完成')
      updateData = {
        status: 'done',
        doneTime: now,
        proofImages: proofImages ? JSON.stringify(proofImages) : order.proofImages,
      }
      {
        const fee = Math.floor(order.totalAmount * PLATFORM_FEE_RATE)
        financeEntries.push({
          templeId: order.templeId,
          orderId: order.id,
          type: 'income',
          amount: order.totalAmount,
          remark: `订单 ${order.orderNo} 收入`,
        })
        financeEntries.push({
          templeId: order.templeId,
          orderId: order.id,
          type: 'fee',
          amount: -fee,
          remark: `平台服务费 ${(PLATFORM_FEE_RATE * 100).toFixed(0)}%`,
        })
      }
      eventType = 'done'
      break
    case 'cancel':
      if (order.status === 'done') return fail(500001, '已完成订单不可取消')
      updateData = { status: 'canceled', cancelTime: now, remark: remark || order.remark }
      break
    case 'refund':
      if (!['paid', 'fulfilled', 'done'].includes(order.status))
        return fail(500001, '当前状态不可退款')
      {
        const refund = refundAmount ?? order.totalAmount
        updateData = {
          status: 'refunded',
          refundAmount: refund,
          refundTime: now,
        }
        financeEntries.push({
          templeId: order.templeId,
          orderId: order.id,
          type: 'refund',
          amount: -refund,
          remark: `订单 ${order.orderNo} 退款`,
        })
      }
      break
    case 'remark':
      updateData = { remark: remark || order.remark }
      eventType = 'remark'
      break
  }

  // 事务：更新订单 + 写事件 + 写财务（依次执行余额累加）
  const updated = await prisma.$transaction(async (tx) => {
    const u = await tx.order.update({ where: { id: order.id }, data: updateData })
    await tx.orderEvent.create({
      data: {
        orderId: order.id,
        type: eventType,
        operator,
        payload: JSON.stringify({ proofImages, remark, refundAmount }),
      },
    })
    // 写财务流水（依次累加 balance）
    for (const f of financeEntries) {
      const last = await tx.financeRecord.findFirst({
        where: { templeId: f.templeId },
        orderBy: { createdAt: 'desc' },
      })
      const balance = (last?.balance || 0) + f.amount
      await tx.financeRecord.create({
        data: {
          templeId: f.templeId,
          orderId: f.orderId,
          type: f.type,
          amount: f.amount,
          balance,
          remark: f.remark,
        },
      })
    }
    return u
  })

  return ok({ order: updated })
}
