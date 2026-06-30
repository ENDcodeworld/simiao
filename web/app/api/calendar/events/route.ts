/**
 * 日历事件 - C 端查询
 * GET /api/calendar/events?from=2026-01-01&to=2026-12-31&templeId=xxx
 */
import { prisma } from '@/lib/db'
import { ok, fail } from '@/lib/response'
import { expandAll, expandJieQi, expandLunar1_15, expandBuddhaFests, expandLunarFests, type CalendarEventLite } from '@/lib/lunar'

function inRange(date: string, from?: string, to?: string) {
  if (from && date < from) return false
  if (to && date > to) return false
  return true
}

export async function GET(req: Request) {
  const url = new URL(req.url)
  const from = url.searchParams.get('from') || ''
  const to = url.searchParams.get('to') || ''
  const templeId = url.searchParams.get('templeId') || ''

  const yearFrom = from ? parseInt(from.slice(0, 4)) : new Date().getFullYear()
  const yearTo = to ? parseInt(to.slice(0, 4)) : yearFrom + 1

  // 1. 通用事件
  const general: CalendarEventLite[] = expandAll(yearFrom, yearTo)
    .filter((e) => inRange(e.date, from, to))

  // 2. 寺庙自办事件
  let templeEvents: any[] = []
  if (templeId) {
    const tpl = await prisma.calendarEvent.findMany({
      where: {
        templeId,
        OR: [
          { recurring: null },
          { recurring: 'year' },
        ],
      },
    })
    templeEvents = tpl.map((e) => ({
      date: isoDate(e.startDate),
      title: e.title,
      type: e.type as any,
      description: e.description,
      lunar: e.lunar,
      templeId: e.templeId,
      recurring: e.recurring,
    }))
    if (from) templeEvents = templeEvents.filter((e) => inRange(e.date, from, to))
  }

  // 3. 合并
  const map = new Map<string, CalendarEventLite & { sources: string[] }>()
  for (const e of general) {
    const k = e.date + '|' + e.title
    if (!map.has(k)) map.set(k, { ...e, sources: ['通用'] })
  }
  for (const e of templeEvents) {
    const k = e.date + '|' + e.title
    if (map.has(k)) {
      map.get(k)!.sources.push('寺庙')
    } else {
      map.set(k, { ...e, sources: ['寺庙'] })
    }
  }
  const all = Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date))

  return ok({ list: all })
}

function isoDate(d: Date | string) {
  if (typeof d === 'string') return d
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${dd}`
}
