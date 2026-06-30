'use client'
/**
 * 今日一禅 —— 每日推一句
 * 来自《禅语三百则》之类的公开书
 */
import { useMemo } from 'react'
import { IconArrowRight } from '../Icons'

const QUOTES = [
  { text: '春有百花秋有月，夏有凉风冬有雪。若无闲事挂心头，便是人间好时节。', source: '无门关' },
  { text: '不雨花犹落，无风絮自飞。', source: '禅语' },
  { text: '佛在灵山莫远求，灵山只在汝心头。人人有个灵山塔，好向灵山塔下修。', source: '禅语' },
  { text: '心安即是归处。', source: '苏轼' },
  { text: '行到水穷处，坐看云起时。', source: '王维' },
  { text: '平常心是道。', source: '马祖道一' },
  { text: '风月无今古，情怀自浅深。', source: '禅语' },
  { text: '若无闲事挂心头，便是人间好时节。', source: '慧开禅师' },
]

export function HomeDailyWisdom() {
  const q = useMemo(() => {
    const day = Math.floor(Date.now() / 86_400_000)
    return QUOTES[day % QUOTES.length]
  }, [])

  return (
    <section className="paper mt-4 overflow-hidden p-5">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-serif text-base">
          <span className="seal">禅</span>
          今日一禅
        </h3>
        <span className="text-2xs text-ink-400">每日 0 点更新</span>
      </div>
      <p className="poem mt-3 text-center text-ink-700">{q.text}</p>
      <p className="mt-2 text-center text-2xs text-ink-400">—— {q.source}</p>
      <div className="mt-4 flex items-center justify-center gap-2 text-xs text-ink-500">
        <span>想要更深入的解读？</span>
        <a
          href="/ai"
          className="inline-flex items-center gap-0.5 font-medium text-temple-700"
        >
          请教小檀 <IconArrowRight size={12} />
        </a>
      </div>
    </section>
  )
}
