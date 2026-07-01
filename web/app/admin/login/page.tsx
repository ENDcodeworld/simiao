/**
 * 后台登录 - 用户名密码 / Demo 登录
 */
'use client'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useState } from 'react'
import { request, setToken } from '@/lib/api-client'

type LoginMode = 'password' | 'demo'

function LoginForm() {
  const router = useRouter()
  const sp = useSearchParams()
  const redirect = sp.get('redirect') || '/admin'
  const [mode, setMode] = useState<LoginMode>('password')
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('admin123456')
  const [code, setCode] = useState('admin')
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  async function submit() {
    setLoading(true)
    setErr(null)
    try {
      const body = mode === 'password'
        ? { username, password }
        : { code }
      const data = await request<{ token: string }>('/admin/login', {
        method: 'POST',
        body: JSON.stringify(body),
      })
      document.cookie = `temple_token=${data.token}; Path=/; Max-Age=604800`
      setToken(data.token)
      router.replace(redirect)
    } catch (e: any) {
      setErr(e.message || '登录失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-cream-100 px-4">
      <div className="w-full max-w-md">
        <div className="paper relative overflow-hidden p-8">
          <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-temple-100/60 blur-2xl" />
          <div className="relative">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-temple-600 text-white shadow-modal">
              <span className="font-serif text-2xl">观</span>
            </div>
            <h1 className="mt-3 text-center font-serif text-xl text-ink-700">
              商家后台
            </h1>
            <p className="mt-1 text-center text-2xs text-ink-500">
              数字道观 · 宫观端 SaaS
            </p>

            <div className="mt-6 flex rounded-xl bg-cream-100 p-1">
              <button
                onClick={() => setMode('password')}
                className={`flex-1 rounded-lg py-2 text-sm transition ${
                  mode === 'password'
                    ? 'bg-white text-temple-700 shadow-sm'
                    : 'text-ink-500'
                }`}
              >
                账号密码
              </button>
              <button
                onClick={() => setMode('demo')}
                className={`flex-1 rounded-lg py-2 text-sm transition ${
                  mode === 'demo'
                    ? 'bg-white text-temple-700 shadow-sm'
                    : 'text-ink-500'
                }`}
              >
                演示登录
              </button>
            </div>

            <div className="mt-5 space-y-3">
              {mode === 'password' ? (
                <>
                  <label className="block">
                    <span className="text-2xs text-ink-500">用户名</span>
                    <input
                      className="input mt-1"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="请输入用户名"
                      autoComplete="username"
                    />
                  </label>
                  <label className="block">
                    <span className="text-2xs text-ink-500">密码</span>
                    <input
                      type="password"
                      className="input mt-1"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="请输入密码"
                      autoComplete="current-password"
                      onKeyDown={(e) => e.key === 'Enter' && submit()}
                    />
                  </label>
                  <p className="text-2xs text-ink-400">
                    演示账号：<br />
                    • admin / admin123456（平台超管）<br />
                    • temple / temple123456（宫观管理员）
                  </p>
                </>
              ) : (
                <>
                  <label className="block">
                    <span className="text-2xs text-ink-500">演示 Code</span>
                    <input
                      className="input mt-1"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      placeholder="admin / staff / platform"
                    />
                  </label>
                  <p className="text-2xs text-ink-400">
                    • admin 登录为宫观管理员<br />
                    • staff 登录为员工<br />
                    • platform 登录为平台超管
                  </p>
                </>
              )}

              {err && (
                <div className="rounded-xl border border-temple-200 bg-temple-50 px-3 py-2 text-2xs text-temple-700">
                  {err}
                </div>
              )}
              <button
                onClick={submit}
                disabled={loading}
                className="btn-primary w-full"
              >
                {loading ? '登录中…' : '登录后台'}
              </button>
            </div>
          </div>
        </div>
        <p className="mt-4 text-center text-2xs text-ink-400">
          生产环境会接入微信扫码 + 短信验证登录
        </p>
      </div>
    </div>
  )
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div>加载中…</div>}>
      <LoginForm />
    </Suspense>
  )
}
