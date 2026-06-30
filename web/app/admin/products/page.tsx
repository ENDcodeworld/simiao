/**
 * 后台 · 商品管理
 * - 列表 + 新建 / 编辑 / 上下架
 */
'use client'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { request } from '@/lib/api-client'

type Product = {
  id: string
  name: string
  description: string
  price: number
  cost: number
  category: string
  coverImage: string | null
  status: string
  stock: number
  salesCount: number
  sort: number
}

const CATEGORIES: { key: string; label: string }[] = [
  { key: 'incense',  label: '清香' },
  { key: 'lamp',     label: '供灯' },
  { key: 'blessing', label: '祈福' },
  { key: 'other',    label: '其他' },
]

function money(c: number) {
  return '¥ ' + (c / 100).toFixed(2)
}

export default function AdminProductsPage() {
  const sp = useSearchParams()
  const templeId = sp.get('templeId') || ''
  const [list, setList] = useState<Product[]>([])
  const [editing, setEditing] = useState<Partial<Product> | null>(null)
  const [loading, setLoading] = useState(false)

  async function load() {
    if (!templeId) return
    const r = await request<{ list: Product[] }>(`/admin/products?templeId=${templeId}`)
    setList(r.list)
  }

  useEffect(() => {
    load()
  }, [templeId])

  async function save() {
    if (!editing) return
    setLoading(true)
    try {
      if (editing.id) {
        await request(`/admin/products/${editing.id}`, {
          method: 'PATCH',
          body: JSON.stringify(editing),
        })
      } else {
        await request('/admin/products', {
          method: 'POST',
          body: JSON.stringify({ ...editing, templeId }),
        })
      }
      setEditing(null)
      load()
    } catch (e: any) {
      alert(e.message || '保存失败')
    } finally {
      setLoading(false)
    }
  }

  async function toggleStatus(p: Product) {
    const newStatus = p.status === 'on_sale' ? 'off_shelf' : 'on_sale'
    await request(`/admin/products/${p.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: newStatus }),
    })
    load()
  }

  if (!templeId) {
    return <div className="paper p-12 text-center text-ink-500">请先选择寺庙</div>
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-xl text-ink-700">商品管理</h1>
        <button onClick={() => setEditing({})} className="btn-primary">
          + 新建商品
        </button>
      </div>

      <section className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {list.map((p) => (
          <article key={p.id} className="paper overflow-hidden p-0">
            <div
              className="h-32 bg-cream-200 bg-cover bg-center"
              style={{ backgroundImage: p.coverImage ? `url(${p.coverImage})` : undefined }}
            />
            <div className="p-3">
              <div className="flex items-start justify-between">
                <h3 className="font-serif text-base text-ink-700">{p.name}</h3>
                <span className={
                  'rounded-full px-2 py-0.5 text-2xs ' +
                  (p.status === 'on_sale' ? 'bg-emerald-50 text-emerald-700' : 'bg-cream-200 text-ink-400')
                }>
                  {p.status === 'on_sale' ? '在售' : '下架'}
                </span>
              </div>
              <p className="mt-1 line-clamp-2 text-2xs text-ink-500">{p.description}</p>
              <div className="mt-2 flex items-center justify-between text-2xs">
                <span className="text-temple-700 font-medium">{money(p.price)}</span>
                <span className="text-ink-400">已售 {p.salesCount}</span>
              </div>
              <div className="mt-3 flex gap-2 text-2xs">
                <button onClick={() => setEditing(p)} className="btn-ghost flex-1">编辑</button>
                <button onClick={() => toggleStatus(p)} className="btn-ghost flex-1">
                  {p.status === 'on_sale' ? '下架' : '上架'}
                </button>
              </div>
            </div>
          </article>
        ))}
        {list.length === 0 && (
          <div className="col-span-full paper p-12 text-center text-ink-400">
            暂无商品，点击右上角"新建商品"开始
          </div>
        )}
      </section>

      {editing && (
        <EditModal
          product={editing}
          onClose={() => setEditing(null)}
          onSave={save}
          loading={loading}
        />
      )}
    </div>
  )
}

function EditModal({
  product,
  onClose,
  onSave,
  loading,
}: {
  product: Partial<Product>
  onClose: () => void
  onSave: () => void
  loading: boolean
}) {
  const [form, setForm] = useState<Partial<Product>>(product)

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink-800/40 backdrop-blur">
      <div className="paper w-full max-w-lg p-5 animate-fade-in">
        <h3 className="font-serif text-lg text-ink-700">
          {form.id ? '编辑商品' : '新建商品'}
        </h3>
        <div className="mt-3 space-y-3">
          <Field label="商品名称">
            <input
              className="input"
              value={form.name || ''}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </Field>
          <Field label="分类">
            <select
              className="input"
              value={form.category || 'incense'}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {CATEGORIES.map((c) => (
                <option key={c.key} value={c.key}>{c.label}</option>
              ))}
            </select>
          </Field>
          <Field label="描述">
            <textarea
              className="input min-h-20"
              value={form.description || ''}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="售价（元）">
              <input
                className="input"
                type="number"
                step="0.01"
                value={((form.price || 0) / 100).toFixed(2)}
                onChange={(e) => setForm({ ...form, price: Math.round(parseFloat(e.target.value || '0') * 100) })}
              />
            </Field>
            <Field label="成本（元）">
              <input
                className="input"
                type="number"
                step="0.01"
                value={((form.cost || 0) / 100).toFixed(2)}
                onChange={(e) => setForm({ ...form, cost: Math.round(parseFloat(e.target.value || '0') * 100) })}
              />
            </Field>
          </div>
          <Field label="库存（-1 = 不限）">
            <input
              className="input"
              type="number"
              value={form.stock ?? -1}
              onChange={(e) => setForm({ ...form, stock: parseInt(e.target.value || '-1') })}
            />
          </Field>
          <Field label="封面图 URL">
            <input
              className="input"
              value={form.coverImage || ''}
              onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
            />
          </Field>
        </div>
        <div className="mt-4 flex gap-2">
          <button onClick={onClose} className="btn-ghost flex-1">取消</button>
          <button onClick={onSave} disabled={loading} className="btn-primary flex-1">
            {loading ? '保存中…' : '保存'}
          </button>
        </div>
      </div>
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
