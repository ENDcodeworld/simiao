/**
 * 后台 · 数据看板
 * - 核心指标 / 30 天日营收曲线 / Top 5 商品 / 最近订单
 */
'use client'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { request } from '@/lib/api-client'

type Dashboard = {
  summary: {
    revenue: number
    refund: number
    netRevenue: number
    orderCount: number
    paidCount: number
    doneCount: number
    conversion: number
    completion: number
    todayOrders: number
    pendingOrders: number
  }
  topProducts: Array<{
    productId: string
    _sum: { quantity: number; subtotal: number }
    product: { id: string; name: string; coverImage: string | null; price: number; category: string }
  }>
  dailySeries: Array<{ date: string; revenue: number; orders: number }>
  recentOrders: any[]
  range: string
}

function money(c: number) {
  return '¥ ' + (c / 100).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export default function AdminDashboardPage() {
  const sp = useSearchParams()
  const templeId = sp.get('templeId') || ''
  const [data, setData] = useState<Dashboard | null>(null)
  const [range, setRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d')

  useEffect(() => {
    if (!templeId) return
    request<Dashboard>(`/admin/dashboard?templeId=${templeId}&range=${range}`).then(setData)
  }, [templeId, range])

  if (!templeId) {
    return (
      <div className="paper p-12 text-center">
        <p className="text-ink-500">请先选择要查看的寺庙</p>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="paper h-24 animate-pulse" />
          ))}
        </div>
        <div className="paper h-72 animate-pulse" />
      </div>
    )
  }

  const s = data.summary

  return (
    <div className="space-y-4">
      {/* 区间切换 */}
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-xl text-ink-700">数据看板</h1>
        <div className="flex gap-1 rounded-full bg-cream-200 p-1 text-2xs">
          {(['7d', '30d', '90d', 'all'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={
                'rounded-full px-3 py-1 transition ' +
                (range === r ? 'bg-temple-600 text-white' : 'text-ink-500')
              }
            >
              {r === '7d' ? '7天' : r === '30d' ? '30天' : r === '90d' ? '90天' : '全部'}
            </button>
          ))}
        </div>
      </div>

      {/* 核心指标卡 */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="净营收" value={money(s.netRevenue)} sub={`退款 ${money(s.refund)}`} tone="temple" />
        <StatCard label="订单数" value={s.orderCount.toString()} sub={`今日 +${s.todayOrders}`} />
        <StatCard label="转化率" value={s.conversion + '%'} sub={`已完成 ${s.doneCount} 单`} />
        <StatCard
          label="待处理"
          value={s.pendingOrders.toString()}
          sub="点击跳转"
          tone={s.pendingOrders > 0 ? 'gold' : 'plain'}
          href="/admin/orders?status=pending"
        />
      </div>

      {/* 30 天营收曲线 */}
      <section className="paper p-5">
        <h2 className="mb-3 text-sm font-medium text-ink-700">最近 30 天营收走势</h2>
        <DailyChart series={data.dailySeries} />
      </section>

      {/* Top 商品 + 最近订单 */}
      <div className="grid gap-3 md:grid-cols-3">
        <section className="paper p-5 md:col-span-1">
          <h2 className="mb-3 text-sm font-medium text-ink-700">畅销商品 Top 5</h2>
          {data.topProducts.length === 0 ? (
            <p className="text-2xs text-ink-400">暂无数据</p>
          ) : (
            <ul className="space-y-2.5">
              {data.topProducts.map((p, i) => (
                <li key={p.productId} className="flex items-center gap-3">
                  <span className="grid h-6 w-6 flex-shrink-0 place-items-center rounded-full bg-temple-50 text-2xs font-medium text-temple-700">
                    {i + 1}
                  </span>
                  <div
                    className="h-9 w-9 flex-shrink-0 rounded-md bg-cream-200 bg-cover bg-center"
                    style={{ backgroundImage: p.product.coverImage ? `url(${p.product.coverImage})` : undefined }}
                  />
                  <div className="flex-1 overflow-hidden">
                    <p className="truncate text-sm text-ink-700">{p.product.name}</p>
                    <p className="text-2xs text-ink-400">× {p._sum.quantity}</p>
                  </div>
                  <p className="text-2xs text-ink-500">{money(p._sum.subtotal)}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="paper p-5 md:col-span-2">
          <h2 className="mb-3 text-sm font-medium text-ink-700">最近订单</h2>
          {data.recentOrders.length === 0 ? (
            <p className="text-2xs text-ink-400">暂无订单</p>
          ) : (
            <table className="w-full text-2xs">
              <thead className="text-ink-400">
                <tr>
                  <th className="py-1.5 text-left">订单号</th>
                  <th className="py-1.5 text-left">用户</th>
                  <th className="py-1.5 text-left">商品</th>
                  <th className="py-1.5 text-right">金额</th>
                  <th className="py-1.5 text-right">状态</th>
                </tr>
              </thead>
              <tbody>
                {data.recentOrders.map((o) => (
                  <tr key={o.id} className="border-t border-line">
                    <td className="py-1.5 font-mono">{o.orderNo.slice(-8)}</td>
                    <td className="py-1.5">{o.user?.nickname || '匿名'}</td>
                    <td className="py-1.5 text-ink-500">
                      {o.items.map((it: any) => `${it.product.name}×${it.quantity}`).join(', ')}
                    </td>
                    <td className="py-1.5 text-right">{money(o.totalAmount)}</td>
                    <td className="py-1.5 text-right">
                      <span className="rounded-full bg-cream-200 px-1.5 py-0.5">
                        {o.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </div>
  )
}

function StatCard({
  label,
  value,
  sub,
  tone = 'plain',
  href,
}: {
  label: string
  value: string
  sub?: string
  tone?: 'plain' | 'temple' | 'gold'
  href?: string
}) {
  const toneClass = {
    plain: 'text-ink-700',
    temple: 'text-temple-700',
    gold: 'text-gold-700',
  }[tone]
  const Card = (
    <div className="paper p-4">
      <p className="text-2xs text-ink-500">{label}</p>
      <p className={'mt-1 font-serif text-2xl font-semibold ' + toneClass}>{value}</p>
      {sub && <p className="mt-0.5 text-2xs text-ink-400">{sub}</p>}
    </div>
  )
  if (href) {
    return <a href={href}>{Card}</a>
  }
  return Card
}

function DailyChart({
  series,
}: {
  series: Array<{ date: string; revenue: number; orders: number }>
}) {
  if (series.length === 0) {
    return <p className="py-12 text-center text-2xs text-ink-400">暂无数据</p>
  }
  const max = Math.max(...series.map((s) => s.revenue), 1)
  return (
    <div className="flex h-44 items-end gap-1">
      {series.map((d, i) => {
        const h = (d.revenue / max) * 100
        return (
          <div
            key={i}
            className="group relative flex flex-1 flex-col items-center"
            title={`${d.date} 营收 ${money(d.revenue)}`}
          >
            <div
              className="w-full rounded-t bg-gradient-to-t from-temple-300 to-temple-500 transition-all group-hover:from-temple-400 group-hover:to-temple-600"
              style={{ height: `${h}%`, minHeight: '2px' }}
            />
          </div>
        )
      })}
    </div>
  )
}
