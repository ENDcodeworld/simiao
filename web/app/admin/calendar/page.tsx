/**
 * 后台 · 法会日历管理
 * - 创建/编辑/删除寺庙自办活动
 * - 选择农历或公历日期
 * - 设置提前提醒天数
 */
'use client'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { request } from '@/lib/api-client'

type CalEvent = {
  id: string
  title: string
  description: string | null
  type: string
  startDate: string
  endDate: string | null
  lunar: string | null
  cover: string | null
  recurring: string | null
}

const TYPES: { key: string; label: string; desc: string }[] = [
  { key: 'temple_fest', label: '寺办法会', desc: '寺庙主办的法会' },
  { key: 'buddha_fest', label: '佛诞共修', desc: '庆祝佛诞的共修活动' },
  { key: 'lunar_1_15',  label: '朔望日课', desc: '每月初一/十五的日课' },
  { key: 'solar_fest',  label: '节庆活动', desc: '公历节日相关活动' },
  { key: 'lunar_fest',  label: '传统节日', desc: '传统农历节日活动' },
]

export default function AdminCalendarPage() {
  const sp = useSearchParams()
  const templeId = sp.get('templeId') || ''
  const [list, setList] = useState<CalEvent[]>([])
  const [editing, setEditing] = useState<Partial<CalEvent> | null>(null)
  const [loading, setLoading] = useState(false)

  async function load() {
    if (!templeId) return
    try {
      const r = await request<{ list: CalEvent[] }>(`/admin/calendar/events?templeId=${templeId}`)
      setList(r.list)
    } catch {}
  }
  useEffect(() => {
    load()
  }, [templeId])

  async function save() {
    if (!editing) return
    setLoading(true)
    try {
      await request('/admin/calendar/events', {
        method: 'POST',
        body: JSON.stringify({ ...editing, templeId }),
      })
      setEditing(null)
      load()
    } catch (e: any) {
      alert(e.message || '保存失败')
    } finally {
      setLoading(false)
    }
  }

  async function del(id: string) {
    if (!confirm('确定删除？')) return
    try {
      await request(`/admin/calendar/events/${id}`, { method: 'DELETE' })
      load()
    } catch (e: any) {
      alert(e.message || '删除失败')
    }
  }

  if (!templeId) {
    return <div className="paper p-12 text-center text-ink-500">请先选择寺庙</div>
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-xl text-ink-700">法会日历</h1>
        <button onClick={() => setEditing({ type: 'temple_fest' })} className="btn-primary">
          + 新建活动
        </button>
      </div>

      <div className="paper p-0 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-cream-100 text-2xs text-ink-500">
            <tr>
              <th className="px-3 py-2 text-left">标题</th>
              <th className="px-3 py-2 text-left">类型</th>
              <th className="px-3 py-2 text-left">日期</th>
              <th className="px-3 py-2 text-left">农历</th>
              <th className="px-3 py-2 text-left">循环</th>
              <th className="px-3 py-2 text-right">操作</th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && (
              <tr>
                <td colSpan={6} className="py-12 text-center text-2xs text-ink-400">
                  暂无活动，点击右上角"新建活动"开始
                </td>
              </tr>
            )}
            {list.map((e) => (
              <tr key={e.id} className="border-t border-line">
                <td className="px-3 py-2 font-medium text-ink-700">{e.title}</td>
                <td className="px-3 py-2 text-2xs">
                  <span className="rounded-full bg-temple-50 px-2 py-0.5 text-temple-700">
                    {TYPES.find((t) => t.key === e.type)?.label || e.type}
                  </span>
                </td>
                <td className="px-3 py-2 text-2xs text-ink-500">
                  {new Date(e.startDate).toLocaleDateString('zh-CN')}
                  {e.endDate && ` ~ ${new Date(e.endDate).toLocaleDateString('zh-CN')}`}
                </td>
                <td className="px-3 py-2 text-2xs text-ink-500">{e.lunar || '-'}</td>
                <td className="px-3 py-2 text-2xs text-ink-500">
                  {e.recurring === 'year' ? '每年' : e.recurring === 'monthly' ? '每月' : '不循环'}
                </td>
                <td className="px-3 py-2 text-right text-2xs">
                  <button onClick={() => del(e.id)} className="text-rose-700 hover:underline">
                    删除
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink-800/40 backdrop-blur">
          <div className="paper w-full max-w-md p-5 animate-fade-in">
            <h3 className="font-serif text-lg text-ink-700">新建活动</h3>
            <div className="mt-3 space-y-3">
              <Field label="活动名称">
                <input
                  className="input"
                  value={editing.title || ''}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  placeholder="例：盂兰盆法会"
                />
              </Field>
              <Field label="活动类型">
                <select
                  className="input"
                  value={editing.type || 'temple_fest'}
                  onChange={(e) => setEditing({ ...editing, type: e.target.value })}
                >
                  {TYPES.map((t) => (
                    <option key={t.key} value={t.key}>
                      {t.label}（{t.desc}）
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="开始日期">
                <input
                  className="input"
                  type="date"
                  value={editing.startDate?.slice(0, 10) || ''}
                  onChange={(e) => setEditing({ ...editing, startDate: e.target.value })}
                />
              </Field>
              <Field label="结束日期（可选）">
                <input
                  className="input"
                  type="date"
                  value={editing.endDate?.slice(0, 10) || ''}
                  onChange={(e) => setEditing({ ...editing, endDate: e.target.value })}
                />
              </Field>
              <Field label="农历标识（可选）">
                <input
                  className="input"
                  value={editing.lunar || ''}
                  onChange={(e) => setEditing({ ...editing, lunar: e.target.value })}
                  placeholder="例：农历七月十五"
                />
              </Field>
              <Field label="循环规则">
                <select
                  className="input"
                  value={editing.recurring || ''}
                  onChange={(e) => setEditing({ ...editing, recurring: e.target.value })}
                >
                  <option value="">不循环（一次性）</option>
                  <option value="year">每年</option>
                  <option value="monthly">每月</option>
                </select>
              </Field>
              <Field label="活动描述">
                <textarea
                  className="input min-h-20"
                  value={editing.description || ''}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  placeholder="活动内容、注意事项等"
                />
              </Field>
            </div>
            <div className="mt-4 flex gap-2">
              <button onClick={() => setEditing(null)} className="btn-ghost flex-1">取消</button>
              <button onClick={save} disabled={loading} className="btn-primary flex-1">
                {loading ? '保存中…' : '保存'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-2xs text-ink-500">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  )
}
