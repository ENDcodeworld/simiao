/**
 * 后台 · 财务报表
 * - 余额 / 流水 / 按类型汇总
 */
'use client'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { request } from '@/lib/api-client'

type RecordItem = {
  id: string
  type: string
  amount: number
  balance: number
  remark: string | null
  createdAt: string
  order: { orderNo: string; status: string } | null
}

const TYPE_LABEL: Record<string, { label: string; tone: string }> = {
  income:     { label: '收入', tone: 'text-emerald-700' },
  refund:     { label: '退款', tone: 'text-rose-700' },
  fee:        { label: '平台费', tone: 'text-ink-500' },
  settlement: { label: '结算', tone: 'text-temple-700' },
}

function money(c: number) {
  const sign = c < 0 ? '-' : '+'
  return sign + '¥ ' + (Math.abs(c) / 100).toFixed(2)
}

export default function AdminFinancePage() {
  const sp = useSearchParams()
  const templeId = sp.get('templeId') || ''
  const [list, setList] = useState<RecordItem[]>([])
  const [summary, setSummary] = useState({ amount: 0, count: 0 })
  const [byType, setByType] = useState<any[]>([])
  const [balance, setBalance] = useState(0)
  const [type, setType] = useState('')

  async function load() {
    if (!templeId) return
    const r = await request<any>(
      `/admin/finance?templeId=${templeId}&type=${type}`
    )
    setList(r.list)
    setSummary(r.summary)
    setByType(r.byType)
    setBalance(r.balance)
  }

  useEffect(() => {
    load()
  }, [templeId, type])

  if (!templeId) {
    return <div className="paper p-12 text-center text-ink-500">请先选择寺庙</div>
  }

  return (
    <div className="space-y-3">
      <h1 className="font-serif text-xl text-ink-700">财务报表</h1>

      {/* 顶部概要 */}
      <div className="grid gap-3 md:grid-cols-4">
        <div className="paper p-4">
          <p className="text-2xs text-ink-500">当前余额</p>
          <p className="mt-1 font-serif text-2xl font-semibold text-temple-700">
            ¥ {(balance / 100).toFixed(2)}
          </p>
        </div>
        {byType.map((b) => {
          const meta = TYPE_LABEL[b.type] || { label: b.type, tone: 'text-ink-700' }
          return (
            <div key={b.type} className="paper p-4">
              <p className="text-2xs text-ink-500">{meta.label}</p>
              <p className={'mt-1 font-serif text-xl font-semibold ' + meta.tone}>
                {money(b._sum.amount || 0)}
              </p>
              <p className="mt-0.5 text-2xs text-ink-400">共 {b._count._all} 笔</p>
            </div>
          )
        })}
      </div>

      {/* 筛选 + 流水 */}
      <div className="paper p-0 overflow-x-auto">
        <div className="flex items-center gap-2 border-b border-line p-3">
          <span className="text-2xs text-ink-500">类型：</span>
          {['', 'income', 'refund', 'fee', 'settlement'].map((k) => (
            <button
              key={k}
              onClick={() => setType(k)}
              className={
                'rounded-full px-2.5 py-0.5 text-2xs ' +
                (type === k ? 'bg-temple-600 text-white' : 'bg-cream-200 text-ink-500')
              }
            >
              {k === '' ? '全部' : TYPE_LABEL[k]?.label || k}
            </button>
          ))}
        </div>
        <table className="w-full text-sm">
          <thead className="bg-cream-100 text-2xs text-ink-500">
            <tr>
              <th className="px-3 py-2 text-left">时间</th>
              <th className="px-3 py-2 text-left">类型</th>
              <th className="px-3 py-2 text-left">关联订单</th>
              <th className="px-3 py-2 text-left">备注</th>
              <th className="px-3 py-2 text-right">金额</th>
              <th className="px-3 py-2 text-right">余额</th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && (
              <tr>
                <td colSpan={6} className="py-12 text-center text-2xs text-ink-400">
                  暂无流水
                </td>
              </tr>
            )}
            {list.map((r) => {
              const meta = TYPE_LABEL[r.type] || { label: r.type, tone: 'text-ink-700' }
              return (
                <tr key={r.id} className="border-t border-line">
                  <td className="px-3 py-2 text-2xs text-ink-500">
                    {new Date(r.createdAt).toLocaleString('zh-CN', { hour12: false })}
                  </td>
                  <td className="px-3 py-2 text-2xs">
                    <span className="rounded-full bg-cream-200 px-2 py-0.5">{meta.label}</span>
                  </td>
                  <td className="px-3 py-2 text-2xs font-mono text-ink-500">
                    {r.order?.orderNo.slice(-10) || '-'}
                  </td>
                  <td className="px-3 py-2 text-2xs text-ink-500">{r.remark || '-'}</td>
                  <td className={'px-3 py-2 text-right font-medium ' + meta.tone}>
                    {money(r.amount)}
                  </td>
                  <td className="px-3 py-2 text-right text-2xs text-ink-700">
                    ¥ {(r.balance / 100).toFixed(2)}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
