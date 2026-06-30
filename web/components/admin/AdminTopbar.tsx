'use client'
/**
 * 后台顶部栏
 * - 当前用户 / 角色
 * - 寺庙切换
 * - 退出
 */
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { IconChevronRight, IconUser } from '../Icons'

export function AdminTopbar({
  user,
  temples,
}: {
  user: { id: string; role: string }
  temples: { id: string; name: string }[]
}) {
  const router = useRouter()
  const sp = useSearchParams()
  const currentTempleId = sp.get('templeId') || temples[0]?.id || ''

  function changeTemple(id: string) {
    const next = new URLSearchParams(sp?.toString() || '')
    next.set('templeId', id)
    router.push(`/admin?${next.toString()}`)
  }

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-screen-2xl items-center gap-4 px-6 py-3">
        <Link href="/admin" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-temple-600 text-white shadow-card">
            <span className="font-serif text-base">寺</span>
          </span>
          <span className="font-serif text-lg font-semibold text-temple-700">
            数字寺庙 · 商家后台
          </span>
        </Link>

        {/* 寺庙切换 */}
        {temples.length > 0 && (
          <div className="ml-4 flex items-center gap-1 rounded-full bg-cream-200 px-2 py-1 text-2xs">
            <span className="text-ink-400">当前寺庙：</span>
            <select
              value={currentTempleId}
              onChange={(e) => changeTemple(e.target.value)}
              className="bg-transparent font-medium text-temple-700 outline-none"
            >
              {temples.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="ml-auto flex items-center gap-3 text-2xs text-ink-500">
          <span className="rounded-full bg-gold-100 px-2.5 py-1 text-temple-700">
            {user.role === 'platform_admin'
              ? '平台超管'
              : user.role === 'temple_admin'
              ? '寺庙管理员'
              : '员工'}
          </span>
          <Link
            href="/admin/login"
            onClick={() => {
              document.cookie = 'temple_token=; Path=/; Max-Age=0'
            }}
            className="hover:text-temple-700"
          >
            退出
          </Link>
        </div>
      </div>
    </header>
  )
}
