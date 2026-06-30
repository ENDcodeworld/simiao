'use client'
/**
 * 后台侧边导航
 */
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import clsx from 'clsx'

type Item = { href: string; label: string; icon: string; adminOnly?: boolean }

const ITEMS: Item[] = [
  { href: '/admin',                  label: '数据看板', icon: '📊' },
  { href: '/admin/orders',           label: '订单管理', icon: '📦' },
  { href: '/admin/products',         label: '商品管理', icon: '🛍' },
  { href: '/admin/finance',          label: '财务报表', icon: '💰', adminOnly: true },
  { href: '/admin/staff',            label: '员工管理', icon: '👥', adminOnly: true },
  { href: '/admin/calendar',         label: '法会日历', icon: '📅' },
]

export function AdminNav({ role }: { role: string }) {
  const pathname = usePathname()
  const isAdmin = role === 'temple_admin' || role === 'platform_admin'
  const items = ITEMS.filter((i) => !i.adminOnly || isAdmin)

  return (
    <aside className="sticky top-[60px] hidden h-[calc(100vh-60px)] w-56 flex-shrink-0 overflow-y-auto border-r border-line bg-cream-50/50 py-4 md:block">
      <nav className="flex flex-col gap-0.5 px-3">
        {items.map((it) => {
          const active =
            it.href === '/admin' ? pathname === '/admin' : pathname.startsWith(it.href)
          return (
            <Link
              key={it.href}
              href={it.href}
              className={clsx(
                'flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition',
                active
                  ? 'bg-temple-600 text-white shadow-card'
                  : 'text-ink-500 hover:bg-cream-200'
              )}
            >
              <span className="text-base">{it.icon}</span>
              <span className="font-medium">{it.label}</span>
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
