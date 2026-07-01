'use client'
/**
 * 今日一悟 —— 每日推一句
 * 来自《道德经》《庄子》之类的公开书
 */
import { useMemo } from 'react'
import { IconArrowRight } from '../Icons'

const QUOTES = [
  { text: '道生一，一生二，二生三，三生万物。', source: '道德经' },
  { text: '上善若水，水善利万物而不争。', source: '道德经' },
  { text: '人法地，地法天，天法道，道法自然。', source: '道德经' },
  { text: '清静为天下正。', source: '道德经' },
  { text: '天地与我并生，而万物与我为一。', source: '庄子' },
  { text: '天行健，君子以自强不息。', source: '周易' },
  { text: '大道无形，生育天地；大道无情，运行日月。', source: '清静经' },
  { text: '人能常清静，天地悉皆归。', source: '清静经' },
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
          <span className="seal">道</span>
          今日一悟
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
          问道玄玄 <IconArrowRight size={12} />
        </a>
      </div>
    </section>
  )
}
