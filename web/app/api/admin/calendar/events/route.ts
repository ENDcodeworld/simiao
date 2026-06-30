/**
 * 寺庙自办活动 - 后台管理
 * GET   /api/admin/calendar/events?templeId=
 * POST  /api/admin/calendar/events
 * DELETE /api/admin/calendar/events/:id
 */
import { z } from 'zod'
import { prisma } from '@/lib/db'
import { ok, fail } from '@/lib/response'
import { requireTempleAccess } from '@/lib/auth'

const Body = z.object({
  templeId: z.string().min(1),
  title: z.string().min(1).max(80),
  description: z.string().max(2000).optional(),
  type: z.enum(['temple_fest', 'buddha_fest', 'lunar_1_15', 'solar_fest', 'lunar_fest']),
  startDate: z.string().min(10),
  endDate: z.string().optional(),
  lunar: z.string().optional(),
  cover: z.string().optional(),
  recurring: z.enum(['', 'year', 'monthly']).optional(),
})

export async function GET(req: Request) {
  const url = new URL(req.url)
  const templeId = url.searchParams.get('templeId') || ''
  if (!templeId) return fail(500000, '缺少 templeId')
  const access = await requireTempleAccess(req, templeId)
  if (!access.ok) return access.error

  const list = await prisma.calendarEvent.findMany({
    where: { templeId },
    orderBy: { startDate: 'asc' },
  })
  return ok({ list })
}

export async function POST(req: Request) {
  const json = await req.json().catch(() => ({}))
  const parsed = Body.safeParse(json)
  if (!parsed.success) return fail(500000, '参数错误')
  const data = parsed.data

  const access = await requireTempleAccess(req, data.templeId)
  if (!access.ok) return access.error

  const e = await prisma.calendarEvent.create({
    data: {
      templeId: data.templeId,
      title: data.title,
      description: data.description,
      type: data.type,
      startDate: new Date(data.startDate),
      endDate: data.endDate ? new Date(data.endDate) : null,
      lunar: data.lunar,
      cover: data.cover,
      recurring: data.recurring || null,
    },
  })
  return ok({ event: e })
}
