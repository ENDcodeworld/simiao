'use client'
/**
 * 确认订单 - 沉浸式结算
 */
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AppShell } from '@/components/AppShell'
import { request, ApiError } from '@/lib/api-client'
import { IconLamp, IconArrowRight } from '@/components/Icons'

type PendingOrder = {
  templeId: string
  items: { productId: string; quantity: number }[]
  blessing: string
}

type ProductLite = { id: string; name: string; price: number; coverImage: string | null }

export default function CheckoutPage() {
  const router = useRouter()
  const [pending, setPending] = useState<PendingOrder | null>(null)
  const [products, setProducts] = useState<Record<string, ProductLite>>({})
  const [templeName, setTempleName] = useState('')
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  useEffect(() => {
    const raw = sessionStorage.getItem('pending_order')
    if (!raw) {
      router.replace('/offerings')
      return
    }
    const p = JSON.parse(raw) as PendingOrder
    setPending(p)

    Promise.all([
      request<{ list: ProductLite[] }>(`/offerings/products?templeId=${p.templeId}`),
      request<{ temple: { name: string } }>(`/temples/${p.templeId}`),
    ]).then(([prod, t]) => {
      const m: Record<string, ProductLite> = {}
      prod.list.forEach((x) => (m[x.id] = x))
      setProducts(m)
      setTempleName(t.temple.name)
    })
  }, [router])

  async function submit() {
    if (!pending) return
    setLoading(true)
    setErr(null)
    try {
      const idem = crypto.randomUUID()
      const data = await request<{ orderId: string; orderNo: string }>(
        '/offerings/orders',
        {
          method: 'POST',
          idempotencyKey: idem,
          body: JSON.stringify(pending),
        }
      )
      sessionStorage.removeItem('pending_order')
      router.push(`/offerings/orders/${data.orderId}?just=1`)
    } catch (e) {
      if (e instanceof ApiError) setErr(e.message)
      else setErr('提交失败')
    } finally {
      setLoading(false)
    }
  }

  if (!pending) return null

  const list = pending.items
    .filter((i) => i.quantity > 0 && products[i.productId])
    .map((i) => ({ ...i, p: products[i.productId] }))
  const total = list.reduce((s, i) => s + i.p.price * i.quantity, 0)
  const totalQty = list.reduce((s, i) => s + i.quantity, 0)

  return (
    <AppShell title="确认订单" showBack>
      <main className="container-page pb-24">
        {/* 宫观 */}
        <section className="paper mt-2 p-4">
          <div className="flex items-center gap-2">
            <span className="seal" style={{ width: 28, height: 28, fontSize: 14 }}>观</span>
            <span className="font-serif text-base text-ink-700">{templeName || '加载中…'}</span>
          </div>
          <p className="mt-1 text-2xs text-ink-400">宫观将依此订单为您代为办理</p>
        </section>

        {/* 商品 */}
        <section className="paper mt-3 p-4">
          <h3 className="mb-2 text-sm font-medium text-ink-700">祈福清单</h3>
          <ul className="divide-y divide-line">
            {list.map((i) => (
              <li key={i.productId} className="flex items-center gap-3 py-2.5">
                <div
                  className="h-12 w-12 flex-shrink-0 rounded-lg bg-cream-200 bg-cover bg-center"
                  style={{ backgroundImage: i.p.coverImage ? `url(${i.p.coverImage})` : undefined }}
                />
                <div className="flex-1">
                  <p className="text-sm text-ink-700">{i.p.name}</p>
                  <p className="text-2xs text-ink-400">× {i.quantity}</p>
                </div>
                <p className="text-sm text-ink-700">
                  ¥ {((i.p.price * i.quantity) / 100).toFixed(2)}
                </p>
              </li>
            ))}
          </ul>
        </section>

        {/* 祈福语 */}
        {pending.blessing && (
          <section className="paper mt-3 p-4">
            <p className="text-2xs text-ink-400">祈福语</p>
            <p className="mt-1 font-kai text-base leading-loose text-ink-700">
              {pending.blessing}
            </p>
          </section>
        )}

        {/* 合计 */}
        <section className="paper mt-3 p-4">
          <div className="flex items-center justify-between text-sm text-ink-500">
            <span>祈福件数</span>
            <span>{totalQty}</span>
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-line pt-2">
            <span className="text-sm text-ink-500">合计</span>
            <span className="font-serif text-2xl font-semibold text-temple-700">
              ¥ {(total / 100).toFixed(2)}
            </span>
          </div>
        </section>

        {err && (
          <div className="mt-3 rounded-xl border border-temple-200 bg-temple-50 px-3 py-2.5 text-2xs text-temple-700">
            {err}
          </div>
        )}

        <p className="mt-3 text-center text-2xs text-ink-400">
          祈福为代客焚香/供灯的便民服务，<br />不承诺任何"灵验""转运"效果。
        </p>
      </main>

      {/* 底部 CTA */}
      <div className="fixed inset-x-0 bottom-20 z-20 px-3">
        <div className="paper mx-auto flex max-w-screen-md items-center gap-3 p-3 shadow-float">
          <div className="flex flex-1 items-center gap-2 text-2xs text-ink-500">
            <IconLamp size={14} className="text-temple-700" />
            模拟支付
          </div>
          <button
            onClick={submit}
            disabled={loading}
            className="btn-primary w-40"
          >
            {loading ? '提交中…' : <>提交订单 <IconArrowRight size={14} /></>}
          </button>
        </div>
      </div>
    </AppShell>
  )
}
