'use client'
/**
 * AI 文化解读 - 流式打字效果
 */
import { useEffect, useRef, useState } from 'react'
import { AppShell } from '@/components/AppShell'
import { request, ApiError } from '@/lib/api-client'
import { ForbiddenWordsHint, SensitiveHint } from '@/components/Compliance'
import { IconLamp, IconArrowRight } from '@/components/Icons'
import { VoiceReader } from '@/components/VoiceReader'

const SUGGESTIONS = [
  '最近心浮气躁，如何清静？',
  '想学习《道德经》，从何入手？',
  '工作遇瓶颈，前路何在？',
  '与家人关系紧张，怎么办？',
]

export default function AiPage() {
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(false)
  const [text, setText] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const [typed, setTyped] = useState('')
  const timerRef = useRef<number | null>(null)

  // 打字机
  useEffect(() => {
    if (!text) {
      setTyped('')
      return
    }
    let i = 0
    setTyped('')
    if (timerRef.current) window.clearInterval(timerRef.current)
    timerRef.current = window.setInterval(() => {
      i += 2
      setTyped(text.slice(0, i))
      if (i >= text.length && timerRef.current) {
        window.clearInterval(timerRef.current)
        timerRef.current = null
      }
    }, 20) as unknown as number
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current)
    }
  }, [text])

  async function submit() {
    if (!q.trim()) return
    setErr(null)
    setText('')
    setLoading(true)
    try {
      const data = await request<{ text: string }>('/ai/interpret', {
        method: 'POST',
        body: JSON.stringify({ fortuneId: 'demo', userQuestion: q }),
      })
      setText(data.text)
    } catch (e) {
      if (e instanceof ApiError) setErr(e.message)
      else setErr('解读失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AppShell title="AI 文化解读">
      <main className="container-page">
        <header className="paper relative overflow-hidden p-5 text-center">
          <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gold-200/40 blur-2xl" />
          <div className="absolute -left-6 bottom-0 h-20 w-20 rounded-full bg-temple-100 blur-2xl" />
          <div className="relative">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-gold-200 to-temple-200 text-temple-700 shadow-lamp">
              <IconLamp size={26} />
            </div>
            <h1 className="mt-2 font-serif text-lg text-ink-700">请教小铉</h1>
            <p className="mt-1 text-xs text-ink-500">
              基于公开典籍的人文关怀式回答
            </p>
          </div>
        </header>

        <section className="paper mt-4 p-5">
          <label className="text-2xs text-ink-500">说说您当下的心境</label>
          <textarea
            className="input mt-1 min-h-[100px] resize-none"
            placeholder="如：最近总感觉心浮气躁，如何安顿身心？"
            value={q}
            maxLength={500}
            onChange={(e) => setQ(e.target.value)}
          />
          <ForbiddenWordsHint />
          <SensitiveHint msg={err} />

          <div className="mt-3 -mx-1 flex flex-wrap gap-1.5">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setQ(s)}
                className="rounded-full border border-line bg-paper px-3 py-1 text-2xs text-ink-500 transition active:scale-95 hover:border-temple-300"
              >
                {s}
              </button>
            ))}
          </div>

          <button
            onClick={submit}
            disabled={loading || !q.trim()}
            className="btn-gold mt-4 w-full"
          >
            {loading ? '玄玄查阅典籍中…' : '问道玄玄'}
            {!loading && <IconArrowRight size={16} />}
          </button>
        </section>

        {/* 解读结果 */}
        {(text || loading) && (
          <section className="paper mt-4 overflow-hidden">
            <div className="flex items-center justify-between border-b border-line bg-cream-50 px-5 py-3">
              <div className="flex items-center gap-2">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-gold-200 to-temple-200 text-temple-700">
                  <IconLamp size={14} />
                </span>
                <span className="text-sm font-medium text-ink-700">玄玄 · 解读</span>
              </div>
              <div className="flex items-center gap-1.5">
                {loading && (
                  <span className="text-2xs text-ink-400">正在生成…</span>
                )}
                {!loading && text && <VoiceReader text={text.replace(/【[^】]+】/g, '')} />}
              </div>
            </div>
            <div className="p-5 text-sm leading-loose text-ink-700">
              {typed}
              {text && typed.length < text.length && (
                <span className="ml-0.5 inline-block h-4 w-1.5 -mb-0.5 bg-temple-700 animate-typewriter-cursor" />
              )}
            </div>
            {!loading && text && (
              <div className="flex items-center justify-end gap-2 border-t border-line bg-cream-50 px-5 py-2.5 text-xs text-ink-500">
                <button className="hover:text-temple-700">收藏</button>
                <span>·</span>
                <button className="hover:text-temple-700">分享</button>
                <span>·</span>
                <button onClick={submit} className="hover:text-temple-700">重新解读</button>
              </div>
            )}
          </section>
        )}

        <p className="mt-3 text-center text-2xs text-ink-400">
          玄玄的回答仅基于公开典籍，不构成决策建议。
        </p>
      </main>
    </AppShell>
  )
}
