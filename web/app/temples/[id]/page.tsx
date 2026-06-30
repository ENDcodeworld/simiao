'use client'
/**
 * 寺庙详情 - 沉浸式头部 + 标签页
 */
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AppShell } from '@/components/AppShell'
import { request } from '@/lib/api-client'
import { IconChevronRight, IconLocation, IconVolume } from '@/components/Icons'
import clsx from 'clsx'

type Spot = { id: string; name: string; description: string; image?: string | null }
type Temple = {
  id: string
  name: string
  shortName: string | null
  description: string | null
  address: string
  city: string
  coverImage: string | null
  spots: Spot[]
}

export default function TempleDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [temple, setTemple] = useState<Temple | null>(null)
  const [tab, setTab] = useState<'intro' | 'spots' | 'offer'>('intro')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    request<Temple>(`/temples/${params.id}`)
      .then(setTemple)
      .finally(() => setLoading(false))
  }, [params.id])

  return (
    <AppShell showBack>
      {loading || !temple ? (
        <main className="container-page">
          <div className="paper h-72 animate-pulse" />
        </main>
      ) : (
        <main className="pb-32">
          {/* 沉浸式头部 */}
          <div
            className="relative h-72 w-full bg-cover bg-center"
            style={{ backgroundImage: temple.coverImage ? `url(${temple.coverImage})` : undefined }}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/30 to-temple-900/80" />
            <div className="absolute bottom-4 left-4 right-4 text-white">
              <h1 className="font-serif text-2xl font-semibold drop-shadow-md">
                {temple.name}
              </h1>
              <p className="mt-1 inline-flex items-center gap-1 text-xs opacity-90">
                <IconLocation size={12} /> {temple.address}
              </p>
            </div>
          </div>

          <div className="container-page -mt-6">
            {/* Tab Bar */}
            <div className="paper flex items-center justify-around overflow-hidden p-1">
              {[
                { k: 'intro', l: '简介' },
                { k: 'spots', l: `景点 ${temple.spots.length}` },
                { k: 'offer', l: '供奉' },
              ].map((t) => (
                <button
                  key={t.k}
                  onClick={() => setTab(t.k as any)}
                  className={clsx(
                    'flex-1 rounded-xl py-2 text-sm transition',
                    tab === t.k
                      ? 'bg-temple-600 text-white shadow-card'
                      : 'text-ink-500'
                  )}
                >
                  {t.l}
                </button>
              ))}
            </div>

            <div className="mt-4">
              {tab === 'intro' && (
                <section className="paper p-5">
                  <p className="text-sm leading-loose text-ink-700">
                    {temple.description}
                  </p>
                </section>
              )}
              {tab === 'spots' && (
                <ul className="space-y-3">
                  {temple.spots.map((s) => (
                    <li key={s.id} className="paper p-4">
                      <div className="flex items-center justify-between">
                        <span className="font-serif text-base font-semibold text-ink-700">
                          {s.name}
                        </span>
                        <button className="inline-flex items-center gap-1 rounded-full bg-temple-50 px-2.5 py-1 text-2xs text-temple-700">
                          <IconVolume size={12} /> 讲解
                        </button>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-ink-500">
                        {s.description}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
              {tab === 'offer' && (
                <section
                  className="paper relative cursor-pointer overflow-hidden p-5"
                  onClick={() => router.push(`/offerings/${temple.id}`)}
                >
                  <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-gold-200/30 blur-2xl" />
                  <h3 className="font-serif text-base">前往供奉</h3>
                  <p className="mt-1 text-xs text-ink-500">
                    在线请香、供灯、祈福，寺庙统一代为办理。
                  </p>
                  <button className="btn-primary mt-3 w-full">
                    选择供奉品 <IconChevronRight size={14} />
                  </button>
                </section>
              )}
            </div>
          </div>
        </main>
      )}
    </AppShell>
  )
}
