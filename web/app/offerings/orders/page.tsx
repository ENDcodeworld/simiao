'use client'
/**
 * 订单列表 - 时间线 + 状态
 */
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { AppShell } from '@/components/AppShell'
import { request, getToken } from '@/lib/api-client'
import { IconChevronRight } from '@/components/Icons'

type Order = {
  id: string
  orderNo: string
  status: string
  totalAmount: number
  createdAt: string
  temple: { name: string }
  items: { quantity: number; product: { name: string } }[]
}

const STATUS: Record<string, { l: string; c: string }> = {
  pending:    { l: '待支付',  c: 'text-gold-700 bg-gold-100' },
  paid:       { l: '已支付',  c: 'text-temple-700 bg-temple-50' },
  fulfilled:  { l: '已接单',  c: 'text-temple-700 bg-temple-50' },
  done:       { l: '已完成',  c: 'text-ink-500 bg-cream-200' },
  canceled:   { l: '已取消',  c: 'text-ink-400 bg-cream-100' },
  refunded:   { l: '已退款',  c: 'text-ink-400 bg-cream-100' },
}

export default function MyOrdersPage() {
  const [list, setList] = useState<Order[]>([])
  const [loggedIn, setLoggedIn] = useState(true)

  useEffect(() => {
    if (!getToken()) {
      setLoggedIn(false)
      return
    }
    request<{ list: Order[] }>('/offerings/orders').then((d) => setList(d.list))
  }, [])

  if (!loggedIn) {
    return (
      <AppShell title="我的订单">
        <main className="container-page">
          <div className="paper p-6 text-center">
            <p className="text-sm text-ink-500">请先登录后查看订单</p>
            <Link href="/login?redirect=/offerings/orders" className="btn-primary mt-3 inline-block px-8">
              立即登录
            </Link>
          </div>
        </main>
      </AppShell>
    )
  }

  return (
    <AppShell title="我的订单">
      <main className="container-page">
        {list.length === 0 ? (
          <div className="paper p-6 text-center text-sm text-ink-500">
            暂无订单
          </div>
        ) : (
          <ul className="space-y-3">
            {list.map((o) => (
              <li key={o.id} className="paper overflow-hidden">
                <Link href={`/offerings/orders/${o.id}`} className="block p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-base font-medium text-ink-700">
                      {o.temple.name}
                    </span>
                    <span className={'rounded-full px-2.5 py-0.5 text-2xs ' + (STATUS[o.status]?.c || '')}>
                      {STATUS[o.status]?.l || o.status}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-1 text-2xs text-ink-500">
                    {o.items.map((i) => `${i.product.name} × ${i.quantity}`).join('，')}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-2xs text-ink-400">
                    <span>{new Date(o.createdAt).toLocaleString('zh-CN')}</span>
                    <span className="text-base font-semibold text-temple-700">
                      ¥ {(o.totalAmount / 100).toFixed(2)}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </AppShell>
  )
}
