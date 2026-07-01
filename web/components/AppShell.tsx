'use client'
/**
 * AppShell - 沉浸式外壳
 * 顶部：透明渐变 + 毛玻璃 + 城市定位
 * 底部：5 Tab 圆角悬浮（中央供奉按钮突出）
 * 新增：长辈模式浮动按钮、跳过导航链接、ARIA 角色
 */
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import clsx from 'clsx'
import {
  IconHome, IconTemple, IconDivination, IconUser, IconLongevity, IconElder
} from './Icons'
import { getToken } from '@/lib/api-client'
import { useElderMode } from './ElderModeContext'
import { ThemeToggle } from './ThemeToggle'

const TABS = [
  { href: '/',           label: '首页', icon: IconHome },
  { href: '/temples',    label: '寺庙', icon: IconTemple },
  { href: '/fortune/draw',label: '求签', icon: IconDivination, center: true },
  { href: '/offerings',  label: '供奉', icon: IconLongevity },
  { href: '/me',         label: '我的', icon: IconUser },
]

export function AppShell({
  title,
  showBack = false,
  children,
  transparentHeader = false,
  hideTabBar = false,
  hideElderFab = false,
}: {
  title?: string
  showBack?: boolean
  children: React.ReactNode
  transparentHeader?: boolean
  hideTabBar?: boolean
  hideElderFab?: boolean
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [token, setToken] = useState<string | null>(null)
  const { elderly } = useElderMode()

  useEffect(() => {
    setToken(getToken())
  }, [pathname])

  // 在长辈模式或某些页面隐藏 fab
  const showFab = !hideElderFab && !elderly

  return (
    <div className="min-h-screen">
      {/* 跳过导航（无障碍） */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-temple-600 focus:px-4 focus:py-2 focus:text-white"
      >
        跳到主要内容
      </a>

      {/* 顶部 */}
      <header
        role="banner"
        className={clsx(
          'sticky top-0 z-30 safe-top',
          transparentHeader
            ? 'bg-gradient-to-b from-black/20 to-transparent'
            : 'bg-cream-100/85 backdrop-blur border-b border-line/60'
        )}
      >
        <div className="mx-auto flex max-w-screen-lg items-center gap-2 px-4 py-3">
          {showBack ? (
            <button
              onClick={() => router.back()}
              aria-label="返回上一页"
              className="-ml-2 grid h-9 w-9 place-items-center rounded-full hover:bg-line/40 text-ink-700"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
          ) : (
            <Link href="/" className="flex items-center gap-2" aria-label="返回首页">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-temple-600 text-white shadow-card">
                <span className="font-serif text-base">寺</span>
              </span>
              <span className="font-serif text-lg font-semibold tracking-wide text-temple-700">
                数字寺庙
              </span>
            </Link>
          )}
          {title && !showBack && (
            <span className="ml-2 truncate text-base font-medium text-ink-700">{title}</span>
          )}
          <div className="ml-auto flex items-center gap-1.5">
            <ThemeToggle />
            {!token ? (
              <Link
                href="/login"
                className="rounded-full border border-temple-600/30 px-3 py-1 text-xs text-temple-700"
              >
                登录
              </Link>
            ) : (
              <Link href="/me" aria-label="个人中心" className="rounded-full p-1.5 hover:bg-line/40">
                <IconUser size={20} />
              </Link>
            )}
          </div>
        </div>
      </header>

      <main id="main" role="main" aria-label={title || '主要内容'}>
        {children}
      </main>

      {/* 浮动：长辈模式入口 */}
      {showFab && !hideTabBar && (
        <Link
          href="/elder"
          aria-label="进入长辈版"
          title="长辈版"
          className="fixed bottom-24 right-4 z-20 grid h-12 w-12 place-items-center rounded-full bg-temple-600 text-white shadow-modal transition active:scale-95"
        >
          <IconElder size={22} />
        </Link>
      )}

      {/* 底部 Tab Bar */}
      {!hideTabBar && (
        <nav role="navigation" aria-label="主导航" className="fixed inset-x-0 bottom-0 z-30 safe-bottom">
          <div className="mx-auto max-w-screen-md px-3 pb-2">
            <ul className="paper flex items-end justify-around rounded-[28px] px-2 py-1.5 shadow-float">
              {TABS.map((t) => {
                const Icon = t.icon
                const active =
                  t.href === '/' ? pathname === '/' : pathname.startsWith(t.href)
                if (t.center) {
                  return (
                    <li key={t.href} className="-mt-7">
                      <Link
                        href={t.href}
                        className="flex flex-col items-center"
                        aria-label="求签"
                      >
                        <span
                          className={clsx(
                            'grid h-14 w-14 place-items-center rounded-full text-white shadow-modal transition active:scale-95',
                            'bg-temple-600 ring-4 ring-cream-100'
                          )}
                        >
                          <Icon size={26} />
                        </span>
                        <span className="mt-1 text-2xs text-temple-700 font-medium">
                          {t.label}
                        </span>
                      </Link>
                    </li>
                  )
                }
                return (
                  <li key={t.href} className="flex-1">
                    <Link
                      href={t.href}
                      aria-current={active ? 'page' : undefined}
                      className={clsx(
                        'flex flex-col items-center gap-0.5 py-1.5 text-2xs transition',
                        active ? 'text-temple-700' : 'text-ink-300'
                      )}
                    >
                      <Icon size={22} />
                      {t.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        </nav>
      )}
    </div>
  )
}
