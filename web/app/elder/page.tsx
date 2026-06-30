'use client'
/**
 * 长辈模式专用页 —— 大图标 / 大按钮 / 极简
 * 路由：/elder
 */
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { AppShell } from '@/components/AppShell'
import { useElderMode } from '@/components/ElderModeContext'
import { VoiceReader } from '@/components/VoiceReader'
import { request, getToken } from '@/lib/api-client'
import { IconTemple, IconDivination, IconLamp, IconCalendar, IconBell, IconUser, IconHome, IconElder, IconVolume } from '@/components/Icons'

type PendingOrder = { id: string; orderNo: string; status: string; totalAmount: number }

export default function ElderHomePage() {
  const { elderly, set } = useElderMode()
  const [orderCount, setOrderCount] = useState<number | null>(null)
  const [pending, setPending] = useState<PendingOrder[]>([])
  const [reminderCount, setReminderCount] = useState<number | null>(null)

  useEffect(() => {
    if (!elderly) set(true) // 强制进入长辈模式
  }, [elderly, set])

  useEffect(() => {
    if (!getToken()) return
    request<{ list: PendingOrder[] }>(`/offerings/orders`)
      .then((r) => {
        setOrderCount(r.list.length)
        setPending(
          r.list.filter((o) => o.status === 'pending').slice(0, 3)
        )
      })
      .catch(() => setOrderCount(0))
    request<{ list: any[] }>(`/calendar/reminders`)
      .then((r) => setReminderCount(r.list.length))
      .catch(() => setReminderCount(0))
  }, [])

  const intro =
    '欢迎使用数字寺庙长辈版。这里有大字版界面，方便您使用。点击下方按钮，可以在线求签、请香供灯、查看日历。'

  return (
    <AppShell title="长辈版" showBack>
      <main className="container-page pb-24">
        {/* 顶部欢迎 */}
        <section className="paper relative mt-2 overflow-hidden p-5">
          <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gold-200/40 blur-2xl" />
          <div className="relative flex items-center gap-3">
            <div className="grid h-14 w-14 place-items-center rounded-full bg-temple-600 text-white shadow-card">
              <IconElder size={28} />
            </div>
            <div className="flex-1">
              <h1 className="font-serif text-xl text-ink-700">您好！</h1>
              <p className="mt-0.5 text-sm text-ink-500">为您准备了简单好用的功能</p>
            </div>
            <VoiceReader text={intro} />
          </div>
        </section>

        {/* 主功能 */}
        <section className="mt-3">
          <h2 className="mb-2 flex items-center gap-2 px-2 font-serif text-lg text-ink-700">
            <span className="seal" style={{ width: 32, height: 32, fontSize: 14 }}>用</span>
            常用功能
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <Link href="/fortune/draw" className="elder-tile">
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-temple-600 text-white">
                <IconDivination size={28} />
              </div>
              <span className="text-base font-medium text-ink-700">抽签</span>
              <span className="text-2xs text-ink-400">在线抽支签</span>
            </Link>
            <Link href="/ai" className="elder-tile">
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-gold-200 text-temple-700">
                ✍️
              </div>
              <span className="text-base font-medium text-ink-700">问小檀</span>
              <span className="text-2xs text-ink-400">文化咨询</span>
            </Link>
            <Link href="/offerings" className="elder-tile">
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-temple-100 text-temple-700">
                <IconLamp size={28} />
              </div>
              <span className="text-base font-medium text-ink-700">请香供灯</span>
              <span className="text-2xs text-ink-400">在线供奉</span>
            </Link>
            <Link href="/calendar" className="elder-tile">
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-cream-200 text-temple-700">
                <IconCalendar size={28} />
              </div>
              <span className="text-base font-medium text-ink-700">法会日历</span>
              <span className="text-2xs text-ink-400">节日提醒</span>
            </Link>
          </div>
        </section>

        {/* 待办提醒 */}
        {pending.length > 0 && (
          <section className="paper mt-4 p-4">
            <h2 className="mb-2 flex items-center gap-2 text-base font-medium text-ink-700">
              <span className="rounded-full bg-gold-100 px-2 py-0.5 text-sm text-temple-700">
                待支付
              </span>
              您有 {pending.length} 笔订单未支付
            </h2>
            <ul className="space-y-2">
              {pending.map((o) => (
                <li key={o.id} className="flex items-center justify-between rounded-xl border border-line bg-cream-50 p-3">
                  <div>
                    <p className="text-sm text-ink-700">
                      订单 {o.orderNo.slice(-6)}
                    </p>
                    <p className="text-2xs text-ink-400">¥ {(o.totalAmount / 100).toFixed(2)}</p>
                  </div>
                  <Link
                    href={`/offerings/orders/${o.id}`}
                    className="rounded-full bg-temple-600 px-4 py-2 text-sm font-medium text-white"
                  >
                    去支付
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* 我的提醒 */}
        {reminderCount !== null && reminderCount > 0 && (
          <section className="paper mt-3 p-4">
            <h2 className="flex items-center gap-2 text-base font-medium text-ink-700">
              <IconBell size={20} className="text-temple-700" />
              您订阅了 {reminderCount} 个节日提醒
            </h2>
            <Link href="/calendar" className="btn-elder-ghost mt-3">
              查看日历
            </Link>
          </section>
        )}

        {/* 帮助 + 退出长辈模式 */}
        <section className="paper mt-4 p-5">
          <h2 className="mb-2 font-serif text-base text-ink-700">设置</h2>
          <Link href="/offerings/orders" className="btn-elder-ghost mb-2">
            <span>📋</span> 查看我的订单
          </Link>
          <Link href="/me" className="btn-elder-ghost mb-2">
            <span>👤</span> 个人信息
          </Link>
          <button
            onClick={() => set(false)}
            className="btn-elder-ghost w-full"
          >
            退出长辈版
          </button>
        </section>

        <p className="mt-4 text-center text-sm text-ink-400">
          本平台仅提供传统文化展示与便民服务
        </p>
      </main>
    </AppShell>
  )
}
