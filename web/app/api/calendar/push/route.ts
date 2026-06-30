/**
 * 提醒推送 - 定时任务调用
 * GET  /api/calendar/push
 * 逻辑：找出所有 remindAt <= now 且 read = false 的提醒，
 *       发送推送（这里用日志+数据库标记，生产对接微信模板/极光/小米推送），
 *       标记为已读。
 *
 * 部署：Vercel Cron / Linux crontab：
 *   0 * * * *   # 每小时
 */
import { prisma } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  // 鉴权：使用 cron secret
  const auth = req.headers.get('authorization') || ''
  if (auth !== `Bearer ${process.env.CRON_SECRET || 'dev-cron'}`) {
    return new Response('unauthorized', { status: 401 })
  }

  const now = new Date()
  const due = await prisma.calendarReminder.findMany({
    where: {
      remindAt: { lte: now },
      read: false,
    },
    include: { user: { select: { id: true, openId: true } } },
  })

  const sent: string[] = []
  for (const r of due) {
    // 真实推送对接示例：
    //   await sendWxTemplate(r.user.openId, { ... })
    //   await sendJPush(r.user.id, { ... })
    // 演示：仅打日志
    console.log(
      `[reminder] user=${r.userId} event="${r.eventTitle}" at=${r.eventDate} channel=${r.channel}`
    )
    sent.push(r.id)
  }
  if (sent.length > 0) {
    await prisma.calendarReminder.updateMany({
      where: { id: { in: sent } },
      data: { read: true },
    })
  }

  return new Response(
    JSON.stringify({ ok: true, count: sent.length }),
    { headers: { 'Content-Type': 'application/json' } }
  )
}
