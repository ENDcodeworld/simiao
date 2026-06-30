/**
 * 取消提醒
 * DELETE /api/calendar/reminders/:id
 */
import { prisma } from '@/lib/db'
import { ok, fail } from '@/lib/response'
import { requireUser } from '@/lib/auth'

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const { session, error } = await requireUser(req)
  if (error) return error

  const r = await prisma.calendarReminder.findUnique({ where: { id: params.id } })
  if (!r) return fail(200002, '提醒不存在')
  if (r.userId !== session!.userId) return fail(100003, '无权操作')

  await prisma.calendarReminder.delete({ where: { id: r.id } })
  return ok({ deleted: true })
}
