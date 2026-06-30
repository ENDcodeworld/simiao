'use client'
/**
 * 个人中心 - 完整功能版
 * 包含：登录/未登录、订单入口、收藏、长辈模式、合规说明、退出
 */
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { AppShell } from '@/components/AppShell'
import { request, getToken, setToken } from '@/lib/api-client'
import { IconChevronRight, IconElder, IconUser, IconStar, IconHeart, IconShare, IconCalendar, IconVolume } from '@/components/Icons'
import { useElderMode } from '@/components/ElderModeContext'

type Me = { id: string; nickname: string | null; role: string }

const PREF_KEY = 'pref:reduce-motion'
const CONTRAST_KEY = 'pref:high-contrast'
const AUTOVOICE_KEY = 'pref:auto-voice'

export default function MePage() {
  const router = useRouter()
  const [me, setMe] = useState<Me | null>(null)
  const [loggedIn, setLoggedIn] = useState(false)
  const { elderly, toggle } = useElderMode()
  const [reduceMotion, setReduceMotion] = useState(false)
  const [highContrast, setHighContrast] = useState(false)
  const [autoVoice, setAutoVoice] = useState(false)

  useEffect(() => {
    const t = getToken()
    if (!t) {
      setLoggedIn(false)
      return
    }
    setLoggedIn(true)
    request<Me>('/auth/me').then(setMe).catch(() => {
      setToken(null)
      setLoggedIn(false)
    })
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return
    setReduceMotion(localStorage.getItem(PREF_KEY) === '1')
    setHighContrast(localStorage.getItem(CONTRAST_KEY) === '1')
    setAutoVoice(localStorage.getItem(AUTOVOICE_KEY) === '1')
  }, [])

  useEffect(() => {
    const html = document.documentElement
    if (reduceMotion) html.classList.add('reduce-motion')
    else html.classList.remove('reduce-motion')
    if (highContrast) html.classList.add('high-contrast')
    else html.classList.remove('high-contrast')
  }, [reduceMotion, highContrast])

  function toggleReduceMotion() {
    const v = !reduceMotion
    setReduceMotion(v)
    localStorage.setItem(PREF_KEY, v ? '1' : '0')
  }
  function toggleContrast() {
    const v = !highContrast
    setHighContrast(v)
    localStorage.setItem(CONTRAST_KEY, v ? '1' : '0')
  }
  function toggleAutoVoice() {
    const v = !autoVoice
    setAutoVoice(v)
    localStorage.setItem(AUTOVOICE_KEY, v ? '1' : '0')
  }

  function logout() {
    setToken(null)
    setLoggedIn(false)
    setMe(null)
    router.replace('/')
  }

  return (
    <AppShell title="个人中心">
      <main className="container-page">
        {/* 顶部卡 */}
        {loggedIn && me ? (
          <section className="paper relative overflow-hidden p-5">
            <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-temple-100/60 blur-2xl" />
            <div className="relative flex items-center gap-4">
              <div className="grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-temple-200 to-temple-300 font-serif text-2xl text-temple-700">
                {(me.nickname || '?')[0]}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="font-serif text-lg font-semibold text-ink-700">
                    {me.nickname || '体验用户'}
                  </span>
                  <span className="chip">
                    {me.role === 'user' ? '信众' : me.role}
                  </span>
                </div>
                <p className="mt-1 text-2xs text-ink-400">ID: {me.id}</p>
              </div>
            </div>
            <div className="relative mt-4 grid grid-cols-3 gap-2 text-center">
              {[
                { n: 0, l: '订单' },
                { n: 0, l: '收藏' },
                { n: 0, l: '签文' },
              ].map((s) => (
                <div key={s.l} className="rounded-xl bg-cream-50 py-2">
                  <div className="font-serif text-lg text-temple-700">{s.n}</div>
                  <div className="text-2xs text-ink-400">{s.l}</div>
                </div>
              ))}
            </div>
          </section>
        ) : (
          <section className="paper p-5 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-cream-200 text-ink-400">
              <IconUser size={28} />
            </div>
            <p className="mt-3 font-serif text-base text-ink-700">您尚未登录</p>
            <p className="mt-1 text-2xs text-ink-400">登录后可查看订单、收藏、签文</p>
            <Link href="/login?redirect=/me" className="btn-primary mt-3 inline-block px-8">
              立即登录
            </Link>
          </section>
        )}

        {/* 常用 */}
        <section className="paper mt-3 p-1.5">
          <MenuItem href="/offerings/orders" icon="📦" label="我的订单" sub="查看供奉进度" />
          <MenuItem href="/fortune/draw" icon="🙏" label="求签记录" sub="回看曾经抽过的签" />
          <MenuItem href="/ai" icon="🪔" label="小檀对话" sub="继续上次的交流" />
          <MenuItem href="/calendar" icon={<IconCalendar size={18} />} label="法会日历" sub="订阅节日提醒" />
        </section>

        {/* 适老化 / 偏好 */}
        <section className="paper mt-3 p-1.5">
          <h2 className="px-3.5 pt-2 text-2xs font-medium uppercase tracking-wider text-ink-400">
            适老化与无障碍
          </h2>
          <Switch
            icon={<IconElder size={18} />}
            label="长辈模式"
            sub="放大字号、加大点击区"
            checked={elderly}
            onChange={toggle}
          />
          <Switch
            icon={<IconVolume size={18} />}
            label="自动朗读"
            sub="AI 解读后自动播放语音"
            checked={autoVoice}
            onChange={toggleAutoVoice}
          />
          <Switch
            icon="🌗"
            label="高对比度"
            sub="为视力不佳用户优化"
            checked={highContrast}
            onChange={toggleContrast}
          />
          <Switch
            icon="🌀"
            label="减动效"
            sub="减少动画与过渡效果"
            checked={reduceMotion}
            onChange={toggleReduceMotion}
          />
          <Link
            href="/elder"
            className="flex items-center gap-3 rounded-xl px-3.5 py-3 transition hover:bg-cream-50"
          >
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-temple-600 text-white">
              <IconElder size={18} />
            </span>
            <div className="flex-1 text-left">
              <div className="text-sm font-medium text-ink-700">进入长辈版</div>
              <div className="text-2xs text-ink-400">极简大按钮界面</div>
            </div>
            <IconChevronRight size={14} className="text-ink-300" />
          </Link>
        </section>

        {/* 合规 */}
        <section className="paper mt-3 p-1.5">
          <Link
            href="/about/compliance"
            className="flex items-center gap-3 rounded-xl px-3.5 py-3 transition hover:bg-cream-50"
          >
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-cream-200 text-temple-700">
              <IconHeart size={18} />
            </span>
            <div className="flex-1 text-left">
              <div className="text-sm font-medium text-ink-700">平台合规说明</div>
              <div className="text-2xs text-ink-400">了解我们的边界</div>
            </div>
            <IconChevronRight size={14} className="text-ink-300" />
          </Link>
          <Link
            href="/about/terms"
            className="flex items-center gap-3 rounded-xl px-3.5 py-3 transition hover:bg-cream-50"
          >
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-cream-200 text-temple-700">
              <IconShare size={18} />
            </span>
            <div className="flex-1 text-left">
              <div className="text-sm font-medium text-ink-700">用户协议 / 隐私政策</div>
              <div className="text-2xs text-ink-400">请仔细阅读</div>
            </div>
            <IconChevronRight size={14} className="text-ink-300" />
          </Link>
        </section>

        {loggedIn && (
          <button onClick={logout} className="btn-ghost mt-4 w-full">
            退出登录
          </button>
        )}

        <p className="mt-6 text-center text-2xs text-ink-400">
          数字寺庙 v0.1.0 · 传统文化便民平台
        </p>
      </main>
    </AppShell>
  )
}

function MenuItem({
  href, icon, label, sub,
}: { href: string; icon: React.ReactNode; label: string; sub: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-xl px-3.5 py-3 transition hover:bg-cream-50"
    >
      <span className="grid h-9 w-9 place-items-center rounded-lg bg-temple-50 text-lg">
        {icon}
      </span>
      <div className="flex-1">
        <div className="text-sm font-medium text-ink-700">{label}</div>
        <div className="text-2xs text-ink-400">{sub}</div>
      </div>
      <IconChevronRight size={14} className="text-ink-300" />
    </Link>
  )
}

function Switch({
  icon, label, sub, checked, onChange,
}: {
  icon: React.ReactNode
  label: string
  sub: string
  checked: boolean
  onChange: () => void
}) {
  return (
    <button
      onClick={onChange}
      className="flex w-full items-center gap-3 rounded-xl px-3.5 py-3 transition hover:bg-cream-50"
      role="switch"
      aria-checked={checked}
    >
      <span className="grid h-9 w-9 place-items-center rounded-lg bg-gold-100 text-temple-700">
        {icon}
      </span>
      <div className="flex-1 text-left">
        <div className="text-sm font-medium text-ink-700">{label}</div>
        <div className="text-2xs text-ink-400">{sub}</div>
      </div>
      <span
        className={
          'relative h-5 w-9 rounded-full transition ' +
          (checked ? 'bg-temple-600' : 'bg-ink-200')
        }
      >
        <span
          className={
            'absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition ' +
            (checked ? 'left-4' : 'left-0.5')
          }
        />
      </span>
    </button>
  )
}
