/**
 * 后台 · 员工管理
 */
'use client'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { request } from '@/lib/api-client'

type Staff = {
  id: string
  name: string
  phone: string | null
  role: string
  active: boolean
  createdAt: string
}

const ROLES: { key: string; label: string; desc: string }[] = [
  { key: 'staff',   label: '员工',   desc: '接单 / 标记完成' },
  { key: 'cashier', label: '收银',   desc: '处理退款 / 财务报表' },
  { key: 'manager', label: '主管',   desc: '全部权限 + 商品管理' },
]

export default function AdminStaffPage() {
  const sp = useSearchParams()
  const templeId = sp.get('templeId') || ''
  const [list, setList] = useState<Staff[]>([])
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState({ name: '', phone: '', role: 'staff', pin: '' })

  async function load() {
    if (!templeId) return
    const r = await request<{ list: Staff[] }>(`/admin/staff?templeId=${templeId}`)
    setList(r.list)
  }

  useEffect(() => {
    load()
  }, [templeId])

  async function add() {
    try {
      await request('/admin/staff', {
        method: 'POST',
        body: JSON.stringify({ ...form, templeId }),
      })
      setAdding(false)
      setForm({ name: '', phone: '', role: 'staff', pin: '' })
      load()
    } catch (e: any) {
      alert(e.message || '添加失败')
    }
  }

  if (!templeId) {
    return <div className="paper p-12 text-center text-ink-500">请先选择寺庙</div>
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-xl text-ink-700">员工管理</h1>
        <button onClick={() => setAdding(true)} className="btn-primary">
          + 添加员工
        </button>
      </div>

      <section className="paper p-0 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-cream-100 text-2xs text-ink-500">
            <tr>
              <th className="px-3 py-2 text-left">姓名</th>
              <th className="px-3 py-2 text-left">手机</th>
              <th className="px-3 py-2 text-left">角色</th>
              <th className="px-3 py-2 text-left">状态</th>
              <th className="px-3 py-2 text-left">入职时间</th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && (
              <tr>
                <td colSpan={5} className="py-12 text-center text-2xs text-ink-400">
                  暂无员工
                </td>
              </tr>
            )}
            {list.map((s) => (
              <tr key={s.id} className="border-t border-line">
                <td className="px-3 py-2 font-medium text-ink-700">{s.name}</td>
                <td className="px-3 py-2 text-2xs text-ink-500">{s.phone || '-'}</td>
                <td className="px-3 py-2 text-2xs">
                  <span className="rounded-full bg-cream-200 px-2 py-0.5">
                    {ROLES.find((r) => r.key === s.role)?.label || s.role}
                  </span>
                </td>
                <td className="px-3 py-2 text-2xs">
                  <span className={'rounded-full px-2 py-0.5 ' + (s.active ? 'bg-emerald-50 text-emerald-700' : 'bg-cream-200 text-ink-400')}>
                    {s.active ? '在职' : '离职'}
                  </span>
                </td>
                <td className="px-3 py-2 text-2xs text-ink-500">
                  {new Date(s.createdAt).toLocaleDateString('zh-CN')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {adding && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink-800/40 backdrop-blur">
          <div className="paper w-full max-w-md p-5 animate-fade-in">
            <h3 className="font-serif text-lg text-ink-700">添加员工</h3>
            <div className="mt-3 space-y-3">
              <label className="block">
                <span className="text-2xs text-ink-500">姓名</span>
                <input
                  className="input mt-1"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </label>
              <label className="block">
                <span className="text-2xs text-ink-500">手机</span>
                <input
                  className="input mt-1"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </label>
              <label className="block">
                <span className="text-2xs text-ink-500">角色</span>
                <select
                  className="input mt-1"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                >
                  {ROLES.map((r) => (
                    <option key={r.key} value={r.key}>
                      {r.label}（{r.desc}）
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-2xs text-ink-500">登录 PIN（6 位数字）</span>
                <input
                  className="input mt-1 font-mono"
                  maxLength={6}
                  value={form.pin}
                  onChange={(e) => setForm({ ...form, pin: e.target.value.replace(/\D/g, '') })}
                />
              </label>
            </div>
            <div className="mt-4 flex gap-2">
              <button onClick={() => setAdding(false)} className="btn-ghost flex-1">取消</button>
              <button onClick={add} className="btn-primary flex-1">添加</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
