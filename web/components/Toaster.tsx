'use client'
/**
 * 全局轻量 Toast
 */
import { useEffect, useState } from 'react'

type Item = { id: number; text: string; type: 'info' | 'success' | 'error' }
let setter: ((text: string, type?: Item['type']) => void) | null = null

export function toast(text: string, type: Item['type'] = 'info') {
  setter?.(text, type)
}

export function Toaster() {
  const [items, setItems] = useState<Item[]>([])

  useEffect(() => {
    setter = (text, type = 'info') => {
      const id = Date.now() + Math.random()
      setItems((s) => [...s, { id, text, type }])
      setTimeout(() => {
        setItems((s) => s.filter((it) => it.id !== id))
      }, 2400)
    }
    return () => { setter = null }
  }, [])

  return (
    <div className="pointer-events-none fixed inset-x-0 top-20 z-50 flex flex-col items-center gap-2">
      {items.map((it) => (
        <div
          key={it.id}
          className="pointer-events-auto animate-slide-up rounded-full bg-ink-700/90 px-4 py-2 text-sm text-white shadow-modal"
        >
          {it.text}
        </div>
      ))}
    </div>
  )
}
