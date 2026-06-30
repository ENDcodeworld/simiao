/**
 * 删除寺庙自办活动
 * DELETE /api/admin/calendar/events/:id
 */
import { prisma } from '@/lib/db'
import { ok, fail } from '@/lib/response'
import { requireTempleAccess } from '@/lib/auth'

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const e = await prisma.calendarEvent.findUnique({ where: { id: params.id } })
  if (!e) return fail(200002, '活动不存在')

  const access = await requireTempleAccess(req, e.templeId || '')
  if (!access.ok) return access.error

  await prisma.calendarEvent.delete({ where: { id: e.id } })
  return ok({ deleted: true })
}
