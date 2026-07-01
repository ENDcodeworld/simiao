'use client'
/**
 * 登录 - 沉浸式封面 + 体验登录
 */
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useState } from 'react'
import { AppShell } from '@/components/AppShell'
import { request, setToken } from '@/lib/api-client'

function LoginForm() {
  const router = useRouter()
  const sp = useSearchParams()
  const redirect = sp.get('redirect') || '/me'
  const [code, setCode] = useState('demo')
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  async function submit() {
    setLoading(true)
    setErr(null)
    try {
      const data = await request<{ token: string }>('/auth/wechat-login', {
        method: 'POST',
        body: JSON.stringify({ code }),
      })
      setToken(data.token)
      router.replace(redirect)
    } catch (e: any) {
      setErr(e.message || '登录失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="container-page">
      {/* 顶部封面 */}
      <section className="paper relative mt-2 overflow-hidden p-6 text-center">
        <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-temple-100/60 blur-2xl" />
        <div className="absolute -left-10 -bottom-10 h-32 w-32 rounded-full bg-gold-200/40 blur-2xl" />
        <div className="relative">
          <div className="mx-auto grid h-20 w-20 place-items-center rounded-2xl bg-temple-600 shadow-modal">
            <span className="font-serif text-3xl text-white">观</span>
          </div>
          <h1 className="mt-3 font-serif text-xl text-ink-700">数字道观</h1>
          <p className="mt-1 text-2xs text-ink-500">
            传统文化便民平台
          </p>
        </div>
      </section>

      {/* 登录卡 */}
      <section className="paper mt-3 p-5">
        <h2 className="font-serif text-base text-ink-700">登录体验</h2>
        <p className="mt-1 text-2xs text-ink-500">
          演示版无需密码，点击下方按钮即可体验完整功能。
        </p>

        <div className="mt-3 rounded-xl border border-gold-200 bg-gold-50/60 p-3 text-2xs text-temple-700">
          生产环境会唤起微信授权获取 openid。本演示用 <code className="rounded bg-temple-50 px-1 font-mono">code=demo</code> 模拟。
        </div>

        {err && (
          <div className="mt-3 rounded-xl border border-temple-200 bg-temple-50 px-3 py-2.5 text-2xs text-temple-700">
            {err}
          </div>
        )}

        <button
          onClick={submit}
          disabled={loading}
          className="btn-primary mt-4 w-full"
        >
          {loading ? '登录中…' : '体验登录'}
        </button>

        <div className="mt-4 flex items-center gap-2 text-2xs text-ink-400">
          <span className="flex-1 border-t border-line" />
          <span>登录即表示同意</span>
          <span className="flex-1 border-t border-line" />
        </div>
        <p className="mt-2 text-center text-2xs text-ink-500">
          <a href="/about/terms" className="text-temple-700 hover:underline">用户协议</a>
          <span className="mx-1.5 text-ink-300">·</span>
          <a href="/about/compliance" className="text-temple-700 hover:underline">隐私政策</a>
        </p>
      </section>

      <p className="mt-4 text-center text-2xs text-ink-400">
        本平台为传统文化展示与便民服务，不涉及任何封建迷信活动。
      </p>
    </main>
  )
}

export default function LoginPage() {
  return (
    <AppShell title="登录" showBack>
      <Suspense fallback={<main className="container-page">加载中…</main>}>
        <LoginForm />
      </Suspense>
    </AppShell>
  )
}
