'use client'
/**
 * 宫观列表 - 大图卡片网格
 */
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { AppShell } from '@/components/AppShell'
import { request } from '@/lib/api-client'
import { IconArrowRight, IconLocation } from '@/components/Icons'

type Temple = {
  id: string
  name: string
  shortName: string | null
  address: string
  city: string
  coverImage: string | null
  description: string | null
}

export default function TemplesPage() {
  const [city, setCity] = useState<string>('全部')
  const [list, setList] = useState<Temple[]>([])
  const [loading, setLoading] = useState(true)
  const [cities, setCities] = useState<string[]>(['全部'])

  useEffect(() => {
    request<{ list: Temple[] }>('/temples?pageSize=50')
      .then((d) => {
        setList(d.list)
        setCities(['全部', ...Array.from(new Set(d.list.map((t) => t.city)))])
      })
      .finally(() => setLoading(false))
  }, [])

  const filtered = useMemo(
    () => (city === '全部' ? list : list.filter((t) => t.city === city)),
    [city, list]
  )

  return (
    <AppShell title="宫观导览">
      <main className="container-page">
        <div className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 scrollbar-hide">
          {cities.map((c) => (
            <button
              key={c}
              onClick={() => setCity(c)}
              className={
                'whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs transition ' +
                (city === c
                  ? 'bg-temple-600 text-white shadow-card'
                  : 'border border-line bg-paper text-ink-500 hover:border-temple-300')
              }
            >
              {c}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="paper h-56 animate-pulse" />
            ))}
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-3">
            {filtered.map((t) => (
              <li key={t.id} className="paper overflow-hidden transition active:scale-[0.98]">
                <Link href={`/temples/${t.id}`} className="block">
                  <div
                    className="h-28 w-full bg-cover bg-center bg-cream-200"
                    style={{ backgroundImage: t.coverImage ? `url(${t.coverImage})` : undefined }}
                  />
                  <div className="p-3">
                    <div className="flex items-center gap-1.5">
                      <span className="font-serif text-sm font-semibold text-ink-700 line-clamp-1">
                        {t.name}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-2xs text-ink-500">
                      {t.description}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-2xs text-ink-400">
                      <span className="inline-flex items-center gap-0.5">
                        <IconLocation size={10} /> {t.city}
                      </span>
                      <IconArrowRight size={12} />
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {filtered.length === 0 && !loading && (
          <p className="py-12 text-center text-sm text-ink-400">暂无该城市寺庙</p>
        )}
      </main>
    </AppShell>
  )
}
