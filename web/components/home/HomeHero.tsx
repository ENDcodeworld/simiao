'use client'
/**
 * 沉浸式 Hero —— 数字道观门面
 * 设计：
 *  - 1 张全宽大图（自上而下渐变到红色）
 *  - 上方叠加 "今日日期 / 农历 / 节气"
 *  - 居中：一行道诗 + 主副标题
 *  - 底部：2 个 CTA
 *  - 背景：缓慢飘字（道德经节选）
 */
import Link from 'next/link'
import { useEffect, useState } from 'react'
import clsx from 'clsx'

const HERO_IMAGE =
  'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=ancient%20chinese%20temple%20at%20sunset%2C%20fog%2C%20red%20lanterns%2C%20serene%20mountains%2C%20warm%20golden%20light%2C%20cinematic%2C%20photorealistic&image_size=landscape_16_9'

const QUOTES = [
  '道生一，一生二',
  '上善若水',
  '道法自然',
  '清静无为',
  '万物负阴而抱阳',
  '天行健，君子以自强不息',
]

export function HomeHero() {
  const today = new Date()
  const lunar = getLunarLabel(today)
  const [quoteIdx, setQuoteIdx] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setQuoteIdx((i) => (i + 1) % QUOTES.length), 4000)
    return () => clearInterval(t)
  }, [])

  return (
    <section className="relative -mx-4 -mt-3 mb-5 overflow-hidden">
      {/* 背景图 */}
      <div
        className="relative h-[360px] w-full bg-cover bg-center"
        style={{ backgroundImage: `url(${HERO_IMAGE})` }}
      >
        {/* 渐变蒙版 */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/30 to-temple-700/90" />
        {/* 装饰光斑 */}
        <div className="absolute -left-20 top-20 h-64 w-64 rounded-full bg-gold-300/20 blur-3xl" />
        <div className="absolute -right-10 bottom-10 h-48 w-48 rounded-full bg-temple-300/30 blur-3xl" />

        {/* 顶部日期 */}
        <div className="relative z-10 flex items-center justify-between px-4 pt-3 text-white/90">
          <div className="flex items-center gap-2 text-xs">
            <span className="rounded-full bg-white/15 px-2.5 py-1 backdrop-blur">
              {today.getMonth() + 1}月{today.getDate()}日
            </span>
            <span className="rounded-full bg-white/15 px-2.5 py-1 backdrop-blur">
              {lunar}
            </span>
          </div>
          <button className="rounded-full bg-white/15 px-2.5 py-1 text-xs backdrop-blur">
            🔍 搜索
          </button>
        </div>

        {/* 居中文案 */}
        <div className="relative z-10 flex h-[260px] flex-col items-center justify-center px-6 text-center text-white">
          <p className="text-3xs uppercase tracking-[0.4em] text-gold-300/90">
            culture · service · heart
          </p>
          <h1 className="mt-4 font-serif text-3xl font-semibold leading-tight sm:text-4xl">
            道传千年<br />云端问道
          </h1>
          <div className="mt-5 h-8 overflow-hidden">
            {QUOTES.map((q, i) => (
              <p
                key={q}
                className={clsx(
                  'font-kai text-base text-gold-200 transition-all duration-700',
                  i === quoteIdx ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
                )}
              >
                {q}
              </p>
            ))}
          </div>
          <p className="mt-3 text-xs text-white/80">
            扫码解签 · AI 文化解读 · 线上祈福 · 宫观导览
          </p>
        </div>
      </div>

      {/* 底部 CTA 区（浮出 + 圆角） */}
      <div className="relative z-20 -mt-10 mx-4 rounded-2xl bg-paper/95 px-4 py-3 shadow-float backdrop-blur ring-1 ring-line/60">
        <div className="flex items-center gap-2">
          <Link
            href="/fortune/draw"
            className="btn-primary flex-1"
          >
            🙏 立即求签
          </Link>
          <Link
            href="/temples"
            className="btn-ghost flex-1"
          >
            🏯 浏览宫观
          </Link>
        </div>
      </div>
    </section>
  )
}

function getLunarLabel(d: Date): string {
  // 简化：使用一些常见节气
  const m = d.getMonth() + 1
  const day = d.getDate()
  const solar = [
    [2, 4, '立春'], [2, 19, '雨水'], [3, 5, '惊蛰'], [3, 20, '春分'],
    [4, 4, '清明'], [4, 20, '谷雨'], [5, 5, '立夏'], [5, 21, '小满'],
    [6, 5, '芒种'], [6, 21, '夏至'], [7, 7, '小暑'], [7, 22, '大暑'],
    [8, 7, '立秋'], [8, 23, '处暑'], [9, 7, '白露'], [9, 23, '秋分'],
    [10, 8, '寒露'], [10, 23, '霜降'], [11, 7, '立冬'], [11, 22, '小雪'],
    [12, 7, '大雪'], [12, 21, '冬至'], [1, 5, '小寒'], [1, 20, '大寒'],
  ] as const
  for (const [mm, dd, name] of solar) {
    if (m === mm && Math.abs(day - dd) <= 2) return name
  }
  return '岁次' + (d.getFullYear())
}
