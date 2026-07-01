'use client'
/**
 * 求签 - 沉浸式三步流程
 * Step 1 净手  →  Step 2 默念  →  Step 3 摇签  →  解签
 */
import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { AppShell } from '@/components/AppShell'
import { ForbiddenWordsHint, SensitiveHint } from '@/components/Compliance'
import { request, ApiError } from '@/lib/api-client'
import { IconLamp, IconArrowRight } from '@/components/Icons'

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
type DrawResp = { fortune: Fortune; recordId: string }

const STEP_LABEL = ['净手', '默念', '摇签', '解签']

export default function DrawPage() {
  const router = useRouter()
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0)
  const [question, setQuestion] = useState('')
  const [count, setCount] = useState(10)
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [result, setResult] = useState<DrawResp | null>(null)
  const [shaking, setShaking] = useState(false)
  const tapRef = useRef(0)

  // 倒计时
  useEffect(() => {
    if (step !== 1) return
    if (count <= 0) {
      setStep(2)
      return
    }
    const t = setTimeout(() => setCount((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [step, count])

  // 摇签
  function onShakeClick() {
    if (shaking) return
    setShaking(true)
    tapRef.current++
    setTimeout(async () => {
      setShaking(false)
      await performDraw()
    }, 1300)
  }

  async function performDraw() {
    setErr(null)
    setLoading(true)
    try {
      const data = await request<DrawResp>('/fortunes/draw', {
        method: 'POST',
        body: JSON.stringify({ userQuestion: question || undefined }),
      })
      setResult(data)
      setStep(3)
    } catch (e) {
      if (e instanceof ApiError) setErr(e.message)
      else setErr('求签失败，请稍后重试')
      setStep(0) // 出错回到首步
    } finally {
      setLoading(false)
    }
  }

  // 解签页
  if (step === 3 && result) {
    return (
      <AppShell showBack>
        <main className="container-page">
          <button
            onClick={() => {
              setResult(null)
              setStep(0)
              setCount(10)
            }}
            className="mb-3 inline-flex items-center gap-1 text-xs text-ink-500"
          >
            ← 再求一签
          </button>
          <FortuneResultCard
            fortune={result.fortune}
            onAi={() =>
              router.push(`/fortune/${result.fortune.id}?recordId=${result.recordId}`)
            }
          />
        </main>
      </AppShell>
    )
  }

  return (
    <AppShell title="诚心求签">
      <main className="container-page">
        {/* 步骤指示器 */}
        <ol className="mb-4 flex items-center gap-2 px-1 text-2xs">
          {STEP_LABEL.slice(0, 3).map((l, i) => (
            <li
              key={l}
              className={
                i <= step
                  ? 'flex items-center gap-1 font-medium text-temple-700'
                  : 'flex items-center gap-1 text-ink-400'
              }
            >
              <span
                className={
                  'grid h-5 w-5 place-items-center rounded-full text-2xs ' +
                  (i <= step
                    ? 'bg-temple-600 text-white'
                    : 'bg-line text-ink-400')
                }
              >
                {i + 1}
              </span>
              {l}
              {i < 2 && <span className="mx-1 text-ink-300">·</span>}
            </li>
          ))}
        </ol>

        {step === 0 && (
          <StepWash
            question={question}
            setQuestion={setQuestion}
            err={err}
            onStart={() => setStep(1)}
          />
        )}

        {step === 1 && <StepThink count={count} />}

        {step === 2 && (
          <StepShake
            shaking={shaking}
            loading={loading}
            err={err}
            onShake={onShakeClick}
          />
        )}
      </main>
    </AppShell>
  )
}

/* ============= 步骤 1：净手 ============= */
function StepWash({
  question, setQuestion, err, onStart,
}: {
  question: string; setQuestion: (v: string) => void
  err: string | null; onStart: () => void
}) {
  return (
    <section className="paper overflow-hidden p-5 text-center">
      <div className="mx-auto mb-3 grid h-20 w-20 place-items-center rounded-full bg-temple-50">
        <span className="text-4xl animate-breath">🪷</span>
      </div>
      <h2 className="font-serif text-lg text-ink-700">洗心静意 · 净手</h2>
      <p className="mt-1 text-xs text-ink-500">
        心诚则灵。先写一句当下的困惑，再静心片刻。
      </p>

      <div className="mt-4 text-left">
        <label className="text-2xs text-ink-500">写下您当下的困惑（选填）</label>
        <textarea
          className="input mt-1 min-h-[88px] resize-none"
          placeholder="如：最近工作压力大，想静下心来…"
          value={question}
          maxLength={500}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <ForbiddenWordsHint />
        <SensitiveHint msg={err} />
      </div>

      <button
        onClick={onStart}
        className="btn-primary mt-4 w-full"
      >
        准备好了，开始净心
        <IconArrowRight size={16} />
      </button>
    </section>
  )
}

/* ============= 步骤 2：默念 ============= */
function StepThink({ count }: { count: number }) {
  return (
    <section className="paper overflow-hidden p-5 text-center">
      <div className="relative mx-auto mb-2 grid h-44 w-44 place-items-center rounded-full bg-gradient-to-br from-temple-50 to-gold-50">
        {/* 装饰光晕 */}
        <div className="absolute inset-0 rounded-full bg-gold-200/20 blur-2xl animate-breath" />
        <div className="absolute inset-4 rounded-full border border-gold-300/40 animate-spin-slow" />
        <div className="absolute inset-10 rounded-full border border-temple-200 animate-spin-slow" style={{ animationDuration: '60s' }} />
        <span
          key={count}
          className="relative font-serif text-6xl font-bold text-temple-700 animate-countdown"
        >
          {count}
        </span>
      </div>
      <h2 className="mt-3 font-serif text-lg text-ink-700">默念 · 静心</h2>
      <p className="mt-1 text-xs text-ink-500">
        深呼吸，闭上眼睛，默念您的心愿。
      </p>
      <p className="mt-3 text-2xs text-ink-400">
        还剩 <span className="font-mono text-temple-700">{count}</span> 秒进入摇签
      </p>
    </section>
  )
}

/* ============= 步骤 3：摇签 ============= */
function StepShake({
  shaking, loading, err, onShake,
}: {
  shaking: boolean; loading: boolean; err: string | null
  onShake: () => void
}) {
  return (
    <section className="paper overflow-hidden p-5 text-center">
      <p className="text-xs text-ink-500">诚心诚意 · 摇出您的签</p>
      <button
        onClick={onShake}
        disabled={shaking || loading}
        className="mx-auto my-4 block touch-manipulation"
        aria-label="摇签"
      >
        <div
          className={
            'mx-auto grid h-56 w-56 cursor-pointer place-items-center rounded-full ' +
            (shaking ? 'animate-shake-hard' : 'animate-swing hover:scale-105 transition')
          }
          style={{
            background:
              'radial-gradient(circle at 30% 20%, #C9A96E 0%, #8B1A1A 60%, #4A0A0A 100%)',
            boxShadow:
              '0 12px 36px rgba(139,26,26,0.35), inset 0 -8px 24px rgba(0,0,0,0.3)',
          }}
        >
          <div className="text-white">
            <div className="font-serif text-2xl font-bold tracking-widest">签筒</div>
            <div className="mt-1 text-3xs opacity-80">{shaking ? '摇签中…' : '点击摇签'}</div>
          </div>
        </div>
      </button>
      <p className="text-xs text-ink-500">
        用心摇动签筒，让一支签落下。
      </p>
      {loading && (
        <p className="mt-3 text-2xs text-temple-700">请稍候，小铉正在翻阅典籍…</p>
      )}
      <SensitiveHint msg={err} />
    </section>
  )
}

/* ============= 解签结果卡（立体） ============= */
function FortuneResultCard({
  fortune, onAi,
}: {
  fortune: Fortune
  onAi: () => void
}) {
  const levelColor = {
    '上上': 'text-temple-700',
    '上中': 'text-temple-600',
    '中上': 'text-gold-600',
    '中中': 'text-ink-500',
  }[fortune.level] || 'text-ink-500'

  return (
    <article className="paper animate-slide-up overflow-hidden">
      {/* 顶部：仿古卷轴 */}
      <div className="relative bg-gradient-to-br from-temple-700 via-temple-600 to-temple-800 px-6 py-7 text-center text-white">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-gold-300 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-transparent via-gold-300 to-transparent" />
        <p className="text-2xs tracking-[0.3em] text-gold-300">第 {fortune.serialNo} 签</p>
        <h2 className="mt-2 font-serif text-2xl font-semibold">{fortune.title}</h2>
        <span
          className={
            'mt-3 inline-block rounded-full border border-white/30 bg-white/10 px-3 py-0.5 text-xs ' +
            levelColor
          }
        >
          {fortune.level} 签
        </span>
      </div>

      {/* 签诗 */}
      <div className="relative bg-paper px-6 py-6">
        <div className="absolute left-2 top-2 h-6 w-6 rounded-full border border-temple-200/60" />
        <div className="absolute right-2 bottom-2 h-6 w-6 rounded-full border border-temple-200/60" />
        <pre className="poem text-center text-ink-700">
{fortune.poem}
        </pre>
        {fortune.source && (
          <p className="mt-3 text-center text-2xs text-ink-400">
            —— 出自 {fortune.source}
          </p>
        )}
      </div>

      {/* 释义 */}
      <div className="border-t border-line bg-cream-50 px-5 py-4">
        <h3 className="flex items-center gap-2 text-sm font-medium text-ink-700">
          <span className="seal" style={{ width: 28, height: 28, fontSize: 14 }}>解</span>
          文化释义
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-ink-500">
          {fortune.interpretation}
        </p>
      </div>

      {/* CTA */}
      <div className="flex items-stretch gap-2 p-4">
        <button onClick={onAi} className="btn-gold flex-1">
          <IconLamp size={16} /> 让玄玄解读
        </button>
        <Link href="/ai" className="btn-ghost flex-1">
          分享给法友
        </Link>
      </div>

      <p className="border-t border-line bg-cream-100 px-5 py-3 text-center text-2xs text-ink-400">
        抽签为随机抽取传统典籍内容，仅作文化体验。谨祝身心安泰、善缘广结。
      </p>
    </article>
  )
}
