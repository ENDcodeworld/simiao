/**
 * 提醒订阅
 * GET    /api/calendar/reminders
 * POST   /api/calendar/reminders  { eventTitle, eventDate, daysBefore: 1|3|7 }
 * DELETE /api/calendar/reminders/:id
 */
import { z } from 'zod'
import { prisma } from '@/lib/db'
import { ok, fail } from '@/lib/response'
import { requireUser } from '@/lib/auth'

const Body = z.object({
  eventTitle: z.string().min(1).max(100),
  eventDate: z.string().min(10),
  eventType: z.string().optional(),
  templeId: z.string().optional(),
  daysBefore: z.number().int().min(0).max(30).default(1),
  channel: z.enum(['app', 'wechat', 'sms']).default('app'),
})

export async function GET(req: Request) {
  const { session, error } = await requireUser(req)
  if (error) return error
  const list = await prisma.calendarReminder.findMany({
    where: { userId: session!.userId },
    orderBy: { remindAt: 'asc' },
  })
  return ok({ list })
}

export async function POST(req: Request) {
  const { session, error } = await requireUser(req)
  if (error) return error

  const json = await req.json().catch(() => ({}))
  const parsed = Body.safeParse(json)
  if (!parsed.success) return fail(500000, '参数错误')
  const data = parsed.data

  const eventDate = new Date(data.eventDate)
  const remindAt = new Date(eventDate)
  remindAt.setDate(remindAt.getDate() - data.daysBefore)
  remindAt.setHours(9, 0, 0, 0)

  const r = await prisma.calendarReminder.create({
    data: {
      userId: session!.userId,
      eventTitle: data.eventTitle,
      eventDate: eventDate,
      eventType: data.eventType,
      templeId: data.templeId,
      daysBefore: data.daysBefore,
      channel: data.channel,
      remindAt,
    },
  })
  return ok({ reminder: r })
}
