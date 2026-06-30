'use client'
/**
 * 签文详情 - 卷轴样式
 */
import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { AppShell } from '@/components/AppShell'
import { request, ApiError } from '@/lib/api-client'
import { ForbiddenWordsHint, SensitiveHint } from '@/components/Compliance'
import { IconLamp, IconShare, IconStar } from '@/components/Icons'

type Fortune = {
  id: string
  serialNo: string
  level: string
  title: string
  poem: string
  interpretation: string
  source: string | null
  category: string | null
}

export default function FortuneDetailPage({ params }: { params: { id: string } }) {
  return (
    <Suspense fallback={<AppShell showBack><main className="container-page">加载中…</main></AppShell>}>
      <FortuneDetail id={params.id} />
    </Suspense>
  )
}

function FortuneDetail({ id }: { id: string }) {
  const sp = useSearchParams()
  const recordId = sp.get('recordId') || undefined
  const [fortune, setFortune] = useState<Fortune | null>(null)
  const [question, setQuestion] = useState('')
  const [aiText, setAiText] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  useEffect(() => {
    request<Fortune>(`/fortunes/${id}`).then(setFortune)
  }, [id])

  async function goAi() {
    setErr(null)
    setLoading(true)
    try {
      const data = await request<{ text: string }>('/ai/interpret', {
        method: 'POST',
        body: JSON.stringify({ fortuneId: id, userQuestion: question || undefined, recordId }),
      })
      setAiText(data.text)
    } catch (e) {
      if (e instanceof ApiError) setErr(e.message)
      else setErr('解读失败')
    } finally {
      setLoading(false)
    }
  }

  if (!fortune) {
    return (
      <AppShell showBack>
        <main className="container-page">
          <div className="paper h-72 animate-pulse" />
        </main>
      </AppShell>
    )
  }

  return (
    <AppShell showBack>
      <main className="container-page">
        {/* 卷轴卡 */}
        <article className="paper overflow-hidden">
          <div className="bg-gradient-to-br from-temple-700 via-temple-600 to-temple-800 px-5 py-6 text-center text-white">
            <p className="text-2xs tracking-[0.3em] text-gold-300">第 {fortune.serialNo} 签</p>
            <h1 className="mt-1 font-serif text-2xl font-semibold">{fortune.title}</h1>
            <span className="mt-2 inline-block rounded-full border border-white/30 bg-white/10 px-3 py-0.5 text-2xs">
              {fortune.level} 签
            </span>
          </div>
          <div className="bg-paper px-5 py-6">
            <pre className="poem text-center">{fortune.poem}</pre>
            {fortune.source && (
              <p className="mt-3 text-center text-2xs text-ink-400">—— {fortune.source}</p>
            )}
          </div>
        </article>

        {/* 文化释义 */}
        <section className="paper mt-3 p-5">
          <h2 className="flex items-center gap-2 text-sm font-medium text-ink-700">
            <span className="seal" style={{ width: 28, height: 28, fontSize: 14 }}>解</span>
            文化释义
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-500">
            {fortune.interpretation}
          </p>
        </section>

        {/* AI 解读入口 */}
        <section className="paper mt-3 p-5">
          <h2 className="flex items-center gap-2 text-sm font-medium text-ink-700">
            <IconLamp size={16} />
            让小檀为您解读
          </h2>
          <textarea
            className="input mt-3 min-h-[80px] resize-none"
            placeholder="说说您当下的困惑（选填）"
            value={question}
            maxLength={500}
            onChange={(e) => setQuestion(e.target.value)}
          />
          <ForbiddenWordsHint />
          <SensitiveHint msg={err} />
          <button
            onClick={goAi}
            disabled={loading}
            className="btn-gold mt-3 w-full"
          >
            <IconLamp size={16} />
            {loading ? '解读中…' : aiText ? '重新解读' : '开始解读'}
          </button>
          {aiText && (
            <div className="mt-4 whitespace-pre-wrap rounded-xl bg-cream-50 p-4 text-sm leading-loose text-ink-700">
              {aiText}
            </div>
          )}
        </section>

        {/* 操作 */}
        <div className="mt-3 flex gap-2 text-xs text-ink-500">
          <button className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-line bg-paper py-2.5 transition hover:border-temple-300">
            <IconStar size={14} /> 收藏
          </button>
          <button className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-line bg-paper py-2.5 transition hover:border-temple-300">
            <IconShare size={14} /> 分享
          </button>
        </div>

        <p className="mt-4 text-center text-2xs text-ink-400">
          本平台为传统文化展示与便民服务，不构成决策建议。
        </p>
      </main>
    </AppShell>
  )
}
