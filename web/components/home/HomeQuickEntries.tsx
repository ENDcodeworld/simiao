'use client'
/**
 * 4 大功能位 - 圆角矩形 + 渐变 + 微动
 */
import Link from 'next/link'
import {
  IconDivination, IconLamp, IconScripture, IconTemple, IconScan
} from '../Icons'

const ENTRIES = [
  {
    href: '/fortune/draw', label: '求签', sub: '诚心一签',
    Icon: IconDivination,
    bg: 'from-temple-50 to-temple-100',
    text: 'text-temple-700',
  },
  {
    href: '/ai', label: 'AI 解读', sub: '小铉陪您',
    Icon: IconLamp,
    bg: 'from-gold-50 to-gold-100',
    text: 'text-gold-700',
  },
  {
    href: '/calendar', label: '法会', sub: '初一十五',
    Icon: IconScripture,
    bg: 'from-cream-200 to-cream-300',
    text: 'text-temple-700',
  },
  {
    href: '/scan', label: '扫码', sub: '签诗导览',
    Icon: IconScan,
    bg: 'from-temple-100 to-temple-50',
    text: 'text-temple-700',
  },
]

export function HomeQuickEntries() {
  return (
    <section className="grid grid-cols-4 gap-2.5">
      {ENTRIES.map((e) => (
        <Link
          key={e.href}
          href={e.href}
          className="group flex flex-col items-center gap-1.5 rounded-2xl bg-paper p-3 shadow-card transition active:scale-95"
        >
          <span
            className={`grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br ${e.bg} ${e.text} shadow-card transition group-hover:scale-105`}
          >
            <e.Icon size={24} />
          </span>
          <span className="text-sm font-medium text-ink-700">{e.label}</span>
          <span className="text-2xs text-ink-400">{e.sub}</span>
        </Link>
      ))}
    </section>
  )
}
