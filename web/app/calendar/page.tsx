'use client'
/**
 * 法会日历 · 用户端
 * - 当年 / 跨年节日总览
 * - 按月分组
 * - 一键订阅提醒
 * - 今日宜忌简版
 */
import { useEffect, useState } from 'react'
import { AppShell } from '@/components/AppShell'
import { request } from '@/lib/api-client'
import { daysFromNow } from '@/lib/lunar'
import { IconBell, IconScripture, IconCheck, IconPlus } from '@/components/Icons'

type EventItem = {
  date: string
  title: string
  type: string
  lunar?: string
  description?: string
  sources: string[]
}

const TYPE_META: Record<string, { tone: string; icon: string; label: string }> = {
  solar_term:    { tone: 'text-emerald-700 bg-emerald-50',   icon: '🌱', label: '节气' },
  lunar_fest:    { tone: 'text-temple-700 bg-temple-50',    icon: '🏮', label: '传统节' },
  daoist_fest:   { tone: 'text-gold-700 bg-gold-100',       icon: '☯️', label: '道诞' },
  lunar_1_15:    { tone: 'text-ink-500 bg-cream-200',       icon: '🌕', label: '朔望' },
  temple_fest:   { tone: 'text-temple-700 bg-temple-100',   icon: '🏛', label: '观办' },
  solar_fest:    { tone: 'text-ink-500 bg-cream-200',       icon: '🎉', label: '公历' },
}

function fmtLunar(date: Date): string {
  // 轻量版：避免 SSR 时调用 lunar-javascript
  return '' // 客户端 useEffect 中填充
}

export default function CalendarPage() {
  const [list, setList] = useState<EventItem[]>([])
  const [reminders, setReminders] = useState<any[]>([])
  const [todayLunar, setTodayLunar] = useState<{ ymd: string; jieQi: string }>({ ymd: '', jieQi: '' })
  const [subscribing, setSubscribing] = useState<string | null>(null)

  async function load() {
    const y = new Date().getFullYear()
    const r = await request<{ list: EventItem[] }>(
      `/calendar/events?from=${y}-01-01&to=${y + 1}-12-31`
    )
    setList(r.list)
  }
  async function loadReminders() {
    try {
      const r = await request<{ list: any[] }>(`/calendar/reminders`)
      setReminders(r.list)
    } catch {}
  }
  useEffect(() => {
    load()
    loadReminders()
    // 客户端动态加载农历（避开 SSR）
    import('@/lib/lunar').then((m) => {
      try {
        const l = m.lunarOf(new Date())
        setTodayLunar({ ymd: l.ymd, jieQi: l.jieQi })
      } catch {}
    })
  }, [])

  async function subscribe(e: EventItem, daysBefore = 1) {
    setSubscribing(e.title)
    try {
      await request('/calendar/reminders', {
        method: 'POST',
        body: JSON.stringify({
          eventTitle: e.title,
          eventDate: e.date,
          eventType: e.type,
          daysBefore,
        }),
      })
      loadReminders()
      alert(`已订阅：${e.title}（提前 ${daysBefore} 天提醒）`)
    } catch (err: any) {
      if (err.message?.includes('未登录')) {
        alert('请先登录后再订阅')
      } else {
        alert(err.message || '订阅失败')
      }
    } finally {
      setSubscribing(null)
    }
  }

  // 按月分组
  const grouped: Record<string, EventItem[]> = {}
  for (const e of list) {
    const m = e.date.slice(0, 7)
    if (!grouped[m]) grouped[m] = []
    grouped[m].push(e)
  }
  const months = Object.keys(grouped).sort()
  const today = new Date()
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  const todayEvents = list.filter((e) => e.date === todayStr)

  // 已订阅的 eventTitle
  const subscribedSet = new Set(reminders.map((r) => r.eventTitle + '_' + new Date(r.eventDate).toISOString().slice(0, 10)))

  return (
    <AppShell title="法会日历">
      <main className="container-page pb-24">
        {/* 今日 */}
        <section className="paper relative mt-2 overflow-hidden p-5">
          <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gold-200/40 blur-2xl" />
          <div className="relative flex items-center justify-between">
            <div>
              <p className="text-2xs text-ink-500">今日 · {todayLunar.ymd || '加载中…'}</p>
              <p className="mt-1 font-serif text-2xl font-semibold text-temple-700">
                {todayLunar.jieQi || (todayEvents[0]?.title) || '吉日'}
              </p>
              <p className="mt-0.5 text-2xs text-ink-500">
                {todayEvents.length > 0
                  ? todayEvents.map((e) => e.title).join(' · ')
                  : '本日为普通日，可常行善事，积少成多。'}
              </p>
            </div>
            <div className="grid h-16 w-16 place-items-center rounded-2xl bg-temple-50 text-2xl">
              {todayLunar.jieQi ? '🌱' : todayEvents[0] ? '🏮' : '☯️'}
            </div>
          </div>
        </section>

        {/* 我的提醒 */}
        {reminders.length > 0 && (
          <section className="paper mt-3 p-4">
            <h2 className="flex items-center gap-2 text-sm font-medium text-ink-700">
              <IconBell size={16} className="text-temple-700" />
              我的提醒（{reminders.length}）
            </h2>
            <ul className="mt-2 space-y-2 text-2xs">
              {reminders.slice(0, 5).map((r) => {
                const d = new Date(r.eventDate)
                const days = daysFromNow(d)
                return (
                  <li key={r.id} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-ink-700">{r.eventTitle}</p>
                      <p className="text-ink-400">
                        {d.toLocaleDateString('zh-CN')} · 提前 {r.daysBefore ?? 1} 天
                      </p>
                    </div>
                    {days >= 0 && days <= 7 && (
                      <span className="rounded-full bg-gold-100 px-2 py-0.5 text-gold-700">
                        还有 {days} 天
                      </span>
                    )}
                  </li>
                )
              })}
            </ul>
          </section>
        )}

        {/* 月度事件列表 */}
        {months.map((m) => {
          const [year, mm] = m.split('-')
          const monthDate = new Date(parseInt(year), parseInt(mm) - 1, 1)
          return (
            <section key={m} className="paper mt-3 p-4">
              <h2 className="mb-3 flex items-center gap-2 font-serif text-base text-ink-700">
                <span className="seal" style={{ width: 28, height: 28, fontSize: 12 }}>{mm}</span>
                {monthDate.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long' })}
                <span className="ml-auto text-2xs text-ink-400">{grouped[m].length} 个</span>
              </h2>
              <ul className="space-y-2">
                {grouped[m].map((e, i) => {
                  const meta = TYPE_META[e.type] || TYPE_META.solar_fest
                  const d = new Date(e.date)
                  const days = daysFromNow(d)
                  const subKey = e.title + '_' + e.date
                  const subed = subscribedSet.has(subKey)
                  return (
                    <li key={i} className="flex items-start gap-3 rounded-xl border border-line bg-cream-50/50 p-3">
                      <div className="text-center">
                        <p className="font-serif text-xl font-semibold text-temple-700">
                          {d.getDate()}
                        </p>
                        <p className="text-2xs text-ink-400">
                          {['周日','周一','周二','周三','周四','周五','周六'][d.getDay()]}
                        </p>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-base">{meta.icon}</span>
                          <h3 className="truncate text-sm font-medium text-ink-700">
                            {e.title}
                          </h3>
                          {e.sources?.includes('宫观') && (
                            <span className="rounded-full bg-temple-100 px-1.5 py-0.5 text-2xs text-temple-700">
                              宫观
                            </span>
                          )}
                        </div>
                        {e.lunar && (
                          <p className="mt-0.5 text-2xs text-ink-400">{e.lunar}</p>
                        )}
                        {days >= 0 && days <= 30 && (
                          <p className="mt-0.5 text-2xs text-gold-700">
                            还有 {days} 天
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => subscribe(e)}
                        disabled={subscribing === e.title || subed}
                        className={
                          subed
                            ? 'rounded-full bg-cream-200 px-2.5 py-1 text-2xs text-ink-500'
                            : 'btn-gold px-2.5 py-1 text-2xs'
                        }
                      >
                        {subed ? <><IconCheck size={12} className="inline" /> 已订</> : <><IconPlus size={12} className="inline" /> 提醒</>}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}

        <p className="mt-4 text-center text-2xs text-ink-400">
          日历数据来源：传统农历、《二十四节气》、佛诞日<br />
          订阅后会在 App 内推送提前提醒
        </p>
      </main>
    </AppShell>
  )
}
