'use client'
/**
 * 订单详情 - 时间线 + 回执展示
 */
import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { AppShell } from '@/components/AppShell'
import { request, ApiError } from '@/lib/api-client'
import { IconCheck, IconClose } from '@/components/Icons'

type OrderDetail = {
  id: string
  orderNo: string
  status: string
  totalAmount: number
  blessing: string | null
  payTime: string | null
  fulfillTime: string | null
  doneTime: string | null
  proofImages: string | null
  temple: { name: string; address: string }
  items: { id: string; price: number; quantity: number; product: { name: string; coverImage: string | null } }[]
}

// 状态时间线节点
const TIMELINE: { key: string; label: string }[] = [
  { key: 'pending',   label: '已下单' },
  { key: 'paid',      label: '已支付' },
  { key: 'fulfilled', label: '寺庙接单' },
  { key: 'done',      label: '已供奉' },
]

const STATUS_LABEL: Record<string, { l: string; c: string }> = {
  pending:    { l: '待支付',  c: 'text-gold-700 bg-gold-100' },
  paid:       { l: '已支付',  c: 'text-temple-700 bg-temple-50' },
  fulfilled:  { l: '已接单',  c: 'text-temple-700 bg-temple-100' },
  done:       { l: '已完成',  c: 'text-ink-500 bg-cream-200' },
  canceled:   { l: '已取消',  c: 'text-ink-400 bg-cream-100' },
  refunded:   { l: '已退款',  c: 'text-ink-400 bg-cream-100' },
}

// 当前状态对应到时间线上的哪一步
function activeStep(status: string): number {
  if (status === 'pending')   return 0
  if (status === 'paid')      return 1
  if (status === 'fulfilled') return 2
  if (status === 'done')      return 3
  return -1
}

export default function OrderDetailPage({ params }: { params: { id: string } }) {
  const sp = useSearchParams()
  const justCreated = sp.get('just') === '1'
  const [order, setOrder] = useState<OrderDetail | null>(null)
  const [paying, setPaying] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  function load() {
    request<OrderDetail>(`/offerings/orders/${params.id}`).then(setOrder)
  }
  useEffect(load, [params.id])

  async function pay() {
    setPaying(true)
    setErr(null)
    try {
      await request(`/offerings/orders/${params.id}/pay`, { method: 'POST', body: '{}' })
      load()
    } catch (e) {
      if (e instanceof ApiError) setErr(e.message)
      else setErr('支付失败')
    } finally {
      setPaying(false)
    }
  }

  if (!order) {
    return (
      <AppShell showBack>
        <main className="container-page">
          <div className="paper h-72 animate-pulse" />
        </main>
      </AppShell>
    )
  }

  const st = STATUS_LABEL[order.status] || { l: order.status, c: 'text-ink-500 bg-cream-200' }
  const step = activeStep(order.status)

  return (
    <AppShell showBack>
      <main className="container-page">
        {justCreated && order.status === 'pending' && (
          <div className="rounded-2xl border border-gold-300 bg-gold-50 p-3 text-2xs text-temple-700 animate-fade-in">
            订单已创建，请尽快完成支付，寺庙将依此为您代为办理。
          </div>
        )}

        {/* 状态时间线 */}
        {(order.status !== 'canceled' && order.status !== 'refunded') && (
          <section className="paper mt-3 p-5">
            <div className="flex items-center justify-between">
              <span className="font-serif text-base text-ink-700">订单状态</span>
              <span className={'rounded-full px-2.5 py-0.5 text-2xs ' + st.c}>
                {st.l}
              </span>
            </div>
            <ol className="mt-4 flex items-center justify-between">
              {TIMELINE.map((node, i) => {
                const reached = i <= step
                const isLast = i === TIMELINE.length - 1
                return (
                  <li key={node.key} className="flex flex-1 items-start">
                    <div className="flex flex-col items-center gap-1.5">
                      <span
                        className={
                          'grid h-7 w-7 place-items-center rounded-full text-2xs font-medium ' +
                          (reached
                            ? 'bg-temple-600 text-white shadow-card'
                            : 'bg-cream-200 text-ink-300')
                        }
                      >
                        {reached && i < step ? <IconCheck size={14} /> : i + 1}
                      </span>
                      <span
                        className={
                          'whitespace-nowrap text-2xs ' +
                          (reached ? 'text-temple-700' : 'text-ink-300')
                        }
                      >
                        {node.label}
                      </span>
                    </div>
                    {!isLast && (
                      <div className="mt-3.5 h-0.5 flex-1 mx-1"
                        style={{
                          background: i < step
                            ? 'linear-gradient(90deg, #8B1A1A, #8B1A1A)'
                            : '#E8DFD0',
                        }}
                      />
                    )}
                  </li>
                )
              })}
            </ol>
          </section>
        )}

        {/* 订单概要 */}
        <section className="paper mt-3 p-4">
          <div className="flex items-center justify-between">
            <span className="font-serif text-sm font-medium text-ink-700">
              {order.temple.name}
            </span>
            <span className="text-2xs text-ink-400">订单号 {order.orderNo}</span>
          </div>
          <p className="mt-0.5 text-2xs text-ink-400">{order.temple.address}</p>
          <ul className="mt-3 divide-y divide-line">
            {order.items.map((it) => (
              <li key={it.id} className="flex items-center gap-3 py-2.5">
                <div
                  className="h-12 w-12 flex-shrink-0 rounded-lg bg-cream-200 bg-cover bg-center"
                  style={{ backgroundImage: it.product.coverImage ? `url(${it.product.coverImage})` : undefined }}
                />
                <div className="flex-1">
                  <p className="text-sm text-ink-700">{it.product.name}</p>
                  <p className="text-2xs text-ink-400">× {it.quantity}</p>
                </div>
                <p className="text-sm text-ink-700">
                  ¥ {((it.price * it.quantity) / 100).toFixed(2)}
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex items-center justify-between border-t border-line pt-3 text-sm">
            <span className="text-ink-500">合计</span>
            <span className="font-serif text-lg font-semibold text-temple-700">
              ¥ {(order.totalAmount / 100).toFixed(2)}
            </span>
          </div>
        </section>

        {/* 祈福语 */}
        {order.blessing && (
          <section className="paper mt-3 p-4">
            <p className="text-2xs text-ink-400">祈福语</p>
            <p className="mt-1 font-kai text-base leading-loose text-ink-700">
              {order.blessing}
            </p>
          </section>
        )}

        {/* 供奉回执 */}
        {order.proofImages && (
          <section className="paper mt-3 p-4">
            <p className="text-2xs text-ink-400">供奉回执</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {JSON.parse(order.proofImages).map((u: string) => (
                <div key={u} className="aspect-square overflow-hidden rounded-lg bg-cream-200">
                  <img src={u} alt="供奉回执" className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
          </section>
        )}

        {err && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-temple-200 bg-temple-50 px-3 py-2.5 text-2xs text-temple-700">
            <IconClose size={14} className="mt-0.5 flex-shrink-0" />
            <span>{err}</span>
          </div>
        )}

        {order.status === 'pending' && (
          <button
            onClick={pay}
            disabled={paying}
            className="btn-primary mt-4 w-full"
          >
            {paying ? '处理中…' : '模拟支付'}
          </button>
        )}

        <p className="mt-4 text-center text-2xs text-ink-400">
          供奉为代客焚香/供灯的便民服务，不承诺任何"灵验""转运"效果。
        </p>
      </main>
    </AppShell>
  )
}
