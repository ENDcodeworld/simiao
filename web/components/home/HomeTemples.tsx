'use client'
/**
 * 推荐寺庙 - 横向大图卡
 */
import Link from 'next/link'
import { IconArrowRight } from '../Icons'

type T = {
  id: string
  name: string
  shortName: string | null
  address: string
  city: string
  coverImage: string | null
  description: string | null
}

export function HomeTemples({ temples }: { temples: T[] }) {
  return (
    <section className="mt-5">
      <div className="mb-2 flex items-center justify-between px-1">
        <h3 className="font-serif text-lg">名刹巡礼</h3>
        <Link
          href="/temples"
          className="inline-flex items-center gap-0.5 text-xs text-temple-700"
        >
          全部 <IconArrowRight size={12} />
        </Link>
      </div>
      <ul className="space-y-3">
        {temples.map((t) => (
          <li key={t.id} className="paper overflow-hidden transition active:scale-[0.99]">
            <Link href={`/temples/${t.id}`} className="flex items-stretch gap-3 p-2.5">
              <div
                className="h-24 w-24 flex-shrink-0 rounded-xl bg-cover bg-center bg-cream-200"
                style={{ backgroundImage: t.coverImage ? `url(${t.coverImage})` : undefined }}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-serif text-base font-semibold text-ink-700">
                    {t.name}
                  </span>
                  <span className="chip">{t.city}</span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-ink-500">
                  {t.description}
                </p>
                <p className="mt-1.5 text-2xs text-ink-400">📍 {t.address}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
