/**
 * 后台 · 订单管理
 * - 列表 + 筛选 + 详情侧拉
 * - 接单 / 完成 / 取消 / 退款
 */
'use client'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { request } from '@/lib/api-client'

type OrderItem = {
  id: string
  orderNo: string
  status: string
  totalAmount: number
  blessing: string | null
  payTime: string | null
  fulfillTime: string | null
  doneTime: string | null
  remark: string | null
  proofImages: string | null
  createdAt: string
  user: { id: string; nickname: string; phone: string | null }
  items: {
    id: string
    quantity: number
    price: number
    product: { id: string; name: string; coverImage: string | null; price: number; category: string }
  }[]
  events: { id: string; type: string; operator: string | null; createdAt: string }[]
}

const STATUS_TABS: { key: string; label: string }[] = [
  { key: '',           label: '全部' },
  { key: 'pending',    label: '待支付' },
  { key: 'paid',       label: '已支付' },
  { key: 'fulfilled',  label: '已接单' },
  { key: 'done',       label: '已完成' },
  { key: 'canceled',   label: '已取消' },
  { key: 'refunded',   label: '已退款' },
]

const STATUS_COLOR: Record<string, string> = {
  pending:    'bg-gold-100 text-gold-700',
  paid:       'bg-temple-50 text-temple-700',
  fulfilled:  'bg-temple-100 text-temple-700',
  done:       'bg-emerald-50 text-emerald-700',
  canceled:   'bg-cream-200 text-ink-400',
  refunded:   'bg-rose-50 text-rose-700',
  refunding:  'bg-rose-50 text-rose-700',
}

function money(c: number) {
  return '¥ ' + (c / 100).toFixed(2)
}

export default function AdminOrdersPage() {
  const sp = useSearchParams()
  const templeId = sp.get('templeId') || ''
  const [list, setList] = useState<OrderItem[]>([])
  const [total, setTotal] = useState(0)
  const [status, setStatus] = useState(sp.get('status') || '')
  const [keyword, setKeyword] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize] = useState(20)
  const [selected, setSelected] = useState<OrderItem | null>(null)
  const [loading, setLoading] = useState(false)

  async function load() {
    if (!templeId) return
    setLoading(true)
    try {
      const r = await request<{ list: OrderItem[]; total: number }>(
        `/admin/orders?templeId=${templeId}&status=${status}&keyword=${encodeURIComponent(keyword)}&page=${page}&pageSize=${pageSize}`
      )
      setList(r.list)
      setTotal(r.total)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [templeId, status, page])

  async function act(id: string, action: string) {
    if (!confirm(`确认执行「${action}」？`)) return
    try {
      await request(`/admin/orders/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ action }),
      })
      load()
      if (selected?.id === id) {
        const updated = await request<{ order: OrderItem }>(`/admin/orders/${id}`).catch(() => null)
        if (updated) setSelected(updated.order)
      }
    } catch (e: any) {
      alert(e.message || '操作失败')
    }
  }

  if (!templeId) {
    return <div className="paper p-12 text-center text-ink-500">请先选择寺庙</div>
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-xl text-ink-700">订单管理</h1>
        <div className="flex items-center gap-2 text-2xs text-ink-500">
          共 {total} 单
        </div>
      </div>

      {/* 筛选 */}
      <div className="paper flex items-center gap-3 p-3">
        <div className="flex flex-1 gap-1 overflow-x-auto">
          {STATUS_TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => { setStatus(t.key); setPage(1) }}
              className={
                'whitespace-nowrap rounded-full px-3 py-1.5 text-2xs transition ' +
                (status === t.key ? 'bg-temple-600 text-white' : 'bg-cream-200 text-ink-500 hover:bg-cream-300')
              }
            >
              {t.label}
            </button>
          ))}
        </div>
        <input
          className="input w-44"
          placeholder="订单号 / 用户 / 祈福语"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { setPage(1); load() } }}
        />
        <button onClick={() => { setPage(1); load() }} className="btn-ghost text-sm">搜索</button>
      </div>

      {/* 表格 */}
      <section className="paper overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="bg-cream-100 text-2xs text-ink-500">
            <tr>
              <th className="px-3 py-2 text-left">订单号</th>
              <th className="px-3 py-2 text-left">用户</th>
              <th className="px-3 py-2 text-left">商品</th>
              <th className="px-3 py-2 text-right">金额</th>
              <th className="px-3 py-2 text-left">状态</th>
              <th className="px-3 py-2 text-left">下单时间</th>
              <th className="px-3 py-2 text-right">操作</th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && !loading && (
              <tr>
                <td colSpan={7} className="py-12 text-center text-2xs text-ink-400">
                  暂无订单
                </td>
              </tr>
            )}
            {list.map((o) => (
              <tr key={o.id} className="border-t border-line hover:bg-cream-50">
                <td className="px-3 py-2 font-mono text-2xs text-ink-700">
                  {o.orderNo.slice(-10)}
                </td>
                <td className="px-3 py-2 text-2xs">{o.user?.nickname || '匿名'}</td>
                <td className="px-3 py-2 text-2xs text-ink-500">
                  {o.items.map((i) => `${i.product.name}×${i.quantity}`).join(', ')}
                </td>
                <td className="px-3 py-2 text-right font-medium text-temple-700">
                  {money(o.totalAmount)}
                </td>
                <td className="px-3 py-2">
                  <span className={'rounded-full px-2 py-0.5 text-2xs ' + (STATUS_COLOR[o.status] || 'bg-cream-200 text-ink-500')}>
                    {o.status}
                  </span>
                </td>
                <td className="px-3 py-2 text-2xs text-ink-500">
                  {new Date(o.createdAt).toLocaleString('zh-CN', { hour12: false })}
                </td>
                <td className="px-3 py-2 text-right text-2xs">
                  <button onClick={() => setSelected(o)} className="text-temple-700 hover:underline">
                    详情
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* 分页 */}
      {total > pageSize && (
        <div className="flex justify-center gap-2 text-sm">
          <button
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
            className="btn-ghost"
          >
            上一页
          </button>
          <span className="grid place-items-center px-3 text-ink-500">
            {page} / {Math.ceil(total / pageSize)}
          </span>
          <button
            onClick={() => setPage(Math.min(Math.ceil(total / pageSize), page + 1))}
            disabled={page * pageSize >= total}
            className="btn-ghost"
          >
            下一页
          </button>
        </div>
      )}

      {/* 详情抽屉 */}
      {selected && (
        <DetailDrawer
          order={selected}
          onClose={() => setSelected(null)}
          onAction={(action) => act(selected.id, action)}
        />
      )}
    </div>
  )
}

function DetailDrawer({
  order,
  onClose,
  onAction,
}: {
  order: OrderItem
  onClose: () => void
  onAction: (act: string) => void
}) {
  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-ink-800/40 backdrop-blur" onClick={onClose} />
      <div className="flex w-full max-w-md flex-col bg-paper shadow-modal animate-slide-in-right">
        <header className="flex items-center justify-between border-b border-line px-5 py-3">
          <h3 className="font-serif text-base text-ink-700">订单详情</h3>
          <button onClick={onClose} className="text-ink-400 hover:text-ink-700">✕</button>
        </header>
        <div className="flex-1 overflow-y-auto p-5">
          <div className="flex items-center gap-2">
            <span className={'rounded-full px-2.5 py-0.5 text-2xs ' + (STATUS_COLOR[order.status] || 'bg-cream-200')}>
              {order.status}
            </span>
            <span className="font-mono text-2xs text-ink-500">{order.orderNo}</span>
          </div>

          <div className="mt-4 rounded-xl bg-cream-100 p-3 text-2xs">
            <p><span className="text-ink-400">用户：</span>{order.user?.nickname}</p>
            {order.user?.phone && <p><span className="text-ink-400">手机：</span>{order.user.phone}</p>}
            <p><span className="text-ink-400">下单：</span>{new Date(order.createdAt).toLocaleString('zh-CN')}</p>
          </div>

          <h4 className="mt-4 text-sm font-medium text-ink-700">商品清单</h4>
          <ul className="mt-2 divide-y divide-line">
            {order.items.map((it) => (
              <li key={it.id} className="flex items-center gap-3 py-2">
                <div
                  className="h-10 w-10 flex-shrink-0 rounded-md bg-cream-200 bg-cover bg-center"
                  style={{ backgroundImage: it.product.coverImage ? `url(${it.product.coverImage})` : undefined }}
                />
                <div className="flex-1">
                  <p className="text-sm text-ink-700">{it.product.name}</p>
                  <p className="text-2xs text-ink-400">× {it.quantity}</p>
                </div>
                <p className="text-sm">{money(it.price * it.quantity)}</p>
              </li>
            ))}
          </ul>

          {order.blessing && (
            <div className="mt-4">
              <h4 className="text-sm font-medium text-ink-700">祈福语</h4>
              <p className="mt-1 rounded-xl bg-cream-100 p-3 font-kai text-sm text-ink-700">
                {order.blessing}
              </p>
            </div>
          )}

          <h4 className="mt-4 text-sm font-medium text-ink-700">时间线</h4>
          <ol className="mt-2 space-y-1.5 text-2xs">
            {order.events.map((e) => (
              <li key={e.id} className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-temple-500" />
                <div className="flex-1">
                  <p className="text-ink-700">{e.type}</p>
                  <p className="text-ink-400">{new Date(e.createdAt).toLocaleString('zh-CN')}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <footer className="flex gap-2 border-t border-line p-3">
          {order.status === 'paid' && (
            <button onClick={() => onAction('fulfill')} className="btn-primary flex-1">接单</button>
          )}
          {(order.status === 'paid' || order.status === 'fulfilled') && (
            <button onClick={() => onAction('done')} className="btn-gold flex-1">标记完成</button>
          )}
          {(order.status === 'paid' || order.status === 'fulfilled' || order.status === 'done') && (
            <button onClick={() => onAction('refund')} className="btn-ghost flex-1 text-temple-700">退款</button>
          )}
        </footer>
      </div>
    </div>
  )
}
