'use client'
/**
 * 供奉选品页 - 仿购物 App
 */
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AppShell } from '@/components/AppShell'
import { request, getToken } from '@/lib/api-client'
import { IconPlus, IconMinus } from '@/components/Icons'

type Product = {
  id: string
  name: string
  description: string
  price: number
  category: string
  coverImage: string | null
}

const CAT_LABEL: Record<string, string> = {
  incense: '请香',
  lamp: '供灯',
  blessing: '祈福',
  other: '其他',
}

export default function OfferingSelectPage({ params }: { params: { templeId: string } }) {
  const router = useRouter()
  const [products, setProducts] = useState<Product[]>([])
  const [cat, setCat] = useState<string>('all')
  const [cart, setCart] = useState<Record<string, number>>({})
  const [blessing, setBlessing] = useState('')

  useEffect(() => {
    request<{ list: Product[] }>(`/offerings/products?templeId=${params.templeId}`).then((d) =>
      setProducts(d.list)
    )
  }, [params.templeId])

  const cats = ['all', ...Array.from(new Set(products.map((p) => p.category)))]
  const filtered = cat === 'all' ? products : products.filter((p) => p.category === cat)

  const total = products.reduce(
    (sum, p) => sum + (cart[p.id] || 0) * p.price,
    0
  )
  const totalQty = Object.values(cart).reduce((s, n) => s + n, 0)

  function change(id: string, delta: number) {
    setCart((c) => {
      const next = Math.max(0, Math.min(99, (c[id] || 0) + delta))
      return { ...c, [id]: next }
    })
  }

  function checkout() {
    if (!getToken()) {
      router.push('/login?redirect=' + encodeURIComponent(`/offerings/${params.templeId}`))
      return
    }
    const items = Object.entries(cart)
      .filter(([, q]) => q > 0)
      .map(([productId, quantity]) => ({ productId, quantity }))
    if (items.length === 0) return
    sessionStorage.setItem(
      'pending_order',
      JSON.stringify({ templeId: params.templeId, items, blessing })
    )
    router.push('/offerings/checkout')
  }

  return (
    <AppShell showBack>
      <main className="container-page pb-32">
        <h1 className="font-serif text-xl text-ink-700">请选择供奉</h1>
        <p className="mt-1 text-xs text-ink-500">代客焚香 · 供灯 · 祈福，寺庙统一代为办理</p>

        {/* 分类 */}
        <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 scrollbar-hide">
          {cats.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={
                'whitespace-nowrap rounded-full px-3 py-1 text-xs transition ' +
                (cat === c
                  ? 'bg-temple-600 text-white shadow-card'
                  : 'border border-line bg-paper text-ink-500')
              }
            >
              {c === 'all' ? '全部' : (CAT_LABEL[c] || c)}
            </button>
          ))}
        </div>

        <ul className="mt-3 space-y-3">
          {filtered.map((p) => (
            <li key={p.id} className="paper flex items-center gap-3 p-3">
              <div
                className="h-20 w-20 flex-shrink-0 rounded-xl bg-cover bg-center bg-cream-200"
                style={{ backgroundImage: p.coverImage ? `url(${p.coverImage})` : undefined }}
              />
              <div className="min-w-0 flex-1">
                <div className="font-serif text-base font-medium text-ink-700">
                  {p.name}
                </div>
                <p className="mt-0.5 line-clamp-2 text-2xs text-ink-500">
                  {p.description}
                </p>
                <div className="mt-1 text-base font-semibold text-temple-700">
                  ¥ {(p.price / 100).toFixed(2)}
                </div>
              </div>
              <div className="flex items-center">
                {(cart[p.id] || 0) > 0 ? (
                  <>
                    <button
                      onClick={() => change(p.id, -1)}
                      className="grid h-8 w-8 place-items-center rounded-full border border-temple-200 text-temple-700 active:scale-95"
                    >
                      <IconMinus size={14} />
                    </button>
                    <span className="w-7 text-center text-sm font-medium">{cart[p.id]}</span>
                  </>
                ) : (
                  <div className="w-8" />
                )}
                <button
                  onClick={() => change(p.id, +1)}
                  className="grid h-8 w-8 place-items-center rounded-full bg-temple-600 text-white shadow-card active:scale-95"
                >
                  <IconPlus size={14} />
                </button>
              </div>
            </li>
          ))}
        </ul>

        <section className="paper mt-4 p-4">
          <label className="text-2xs text-ink-500">祈福语（选填，寺庙将为您书写）</label>
          <textarea
            className="input mt-1 min-h-[64px] resize-none"
            placeholder="例：愿家人平安健康"
            value={blessing}
            onChange={(e) => setBlessing(e.target.value)}
            maxLength={200}
          />
        </section>

        {/* 浮动结算条 */}
        <div className="fixed inset-x-0 bottom-20 z-20 px-3">
          <div className="paper mx-auto flex max-w-screen-md items-center gap-3 p-3 shadow-float">
            <div className="flex-1">
              <div className="text-2xs text-ink-400">合计</div>
              <div className="text-lg font-semibold text-temple-700">
                ¥ {(total / 100).toFixed(2)}
              </div>
            </div>
            <button
              onClick={checkout}
              disabled={totalQty === 0}
              className="btn-primary w-32 disabled:opacity-50"
            >
              去结算 ({totalQty})
            </button>
          </div>
        </div>
      </main>
    </AppShell>
  )
}
