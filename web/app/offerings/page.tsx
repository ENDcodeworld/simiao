'use client'
/**
 * 祈福首页 - 选择宫观
 */
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { AppShell } from '@/components/AppShell'
import { request } from '@/lib/api-client'
import { IconArrowRight, IconLocation } from '@/components/Icons'
import { ComplianceBanner } from '@/components/Compliance'

type Temple = { id: string; name: string; city: string; coverImage: string | null; description: string | null }

export default function OfferingsPage() {
  const [temples, setTemples] = useState<Temple[]>([])
  useEffect(() => {
    request<{ list: Temple[] }>('/temples?pageSize=50').then((d) => setTemples(d.list))
  }, [])

  return (
    <AppShell title="线上祈福">
      <main className="container-page">
        <ComplianceBanner />
        <p className="mt-3 text-2xs text-ink-400">
          祈福为代客焚香/点灯/挂祈福带的便民服务，由宫观统一代为办理，并提供回执。
        </p>

        <h2 className="mt-4 mb-2 font-serif text-base">选择宫观</h2>
        <ul className="space-y-3">
          {temples.map((t) => (
            <li key={t.id} className="paper overflow-hidden transition active:scale-[0.99]">
              <Link href={`/offerings/${t.id}`} className="flex items-center gap-3 p-3">
                <div
                  className="h-14 w-14 flex-shrink-0 rounded-xl bg-cover bg-center bg-cream-200"
                  style={{ backgroundImage: t.coverImage ? `url(${t.coverImage})` : undefined }}
                />
                <div className="min-w-0 flex-1">
                  <div className="font-serif text-base font-semibold text-ink-700">
                    {t.name}
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-2xs text-ink-400">
                    {t.description}
                  </p>
                  <p className="mt-1 inline-flex items-center gap-0.5 text-2xs text-ink-400">
                    <IconLocation size={10} /> {t.city}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-2xs text-temple-700">
                  进入 <IconArrowRight size={12} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </AppShell>
  )
}
