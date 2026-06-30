'use client'

import { useEffect } from 'react'
import Link from 'next/link'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="grid min-h-screen place-items-center bg-cream-100 px-4">
      <div className="text-center">
        <div className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-temple-100">
          <svg className="h-10 w-10 text-temple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h2 className="mt-6 font-serif text-2xl text-ink-700">
          出了点小问题
        </h2>
        <p className="mt-2 text-sm text-ink-500">
          页面加载时遇到错误，请稍后再试
        </p>
        {process.env.NODE_ENV === 'development' && error.message && (
          <div className="mt-4 rounded-lg border border-temple-200 bg-white px-4 py-3 text-left text-xs text-ink-500">
            <div className="font-medium text-ink-700">错误信息：</div>
            <div className="mt-1">{error.message}</div>
          </div>
        )}
        <div className="mt-8 flex justify-center gap-3">
          <button onClick={reset} className="btn-primary">
            重试
          </button>
          <Link href="/" className="btn-secondary">
            返回首页
          </Link>
        </div>
      </div>
    </div>
  )
}
