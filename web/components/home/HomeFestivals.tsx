'use client'
/**
 * 近期法会 —— 水平滚动卡片
 * 数据来源：第 4 步法会日历
 */
import Link from 'next/link'
import { IconChevronRight, IconCalendar } from '../Icons'

const FESTIVALS = [
  {
    day: '初一', date: '02/24', lunar: '正月初五', title: '财神圣诞',
    temple: '白云观', tag: '祈福',
  },
  {
    day: '初七', date: '02/26', lunar: '正月初七', title: '拜斗斋天',
    temple: '玄妙观', tag: '法会',
  },
  {
    day: '十五', date: '03/06', lunar: '正月十五', title: '元宵祈福',
    temple: '白云观', tag: '祈福',
  },
  {
    day: '廿一', date: '03/12', lunar: '正月廿一', title: '慈航真人圣诞',
    temple: '龙虎山', tag: '道教节日',
  },
]

export function HomeFestivals() {
  return (
    <section className="mt-4">
      <div className="mb-2 flex items-center justify-between px-1">
        <h3 className="flex items-center gap-2 font-serif text-base">
          <IconCalendar size={18} />
          近期法会
        </h3>
        <Link
          href="/calendar"
          className="inline-flex items-center gap-0.5 text-xs text-temple-700"
        >
          查看日历 <IconChevronRight size={12} />
        </Link>
      </div>
      <ul className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 scrollbar-hide">
        {FESTIVALS.map((f, i) => (
          <li
            key={i}
            className="paper w-44 flex-shrink-0 p-3 transition active:scale-95"
          >
            <div className="flex items-baseline gap-1.5">
              <span className="font-serif text-2xl font-bold text-temple-700">
                {f.day}
              </span>
              <span className="text-2xs text-ink-400">{f.date}</span>
            </div>
            <p className="mt-1 text-2xs text-ink-400">{f.lunar}</p>
            <p className="mt-2 line-clamp-1 text-sm font-medium text-ink-700">
              {f.title}
            </p>
            <p className="mt-0.5 text-2xs text-ink-400">{f.temple}</p>
            <span className="mt-2 inline-block rounded-full bg-gold-100 px-2 py-0.5 text-2xs text-temple-700">
              {f.tag}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
