import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-cream-100 px-4">
      <div className="text-center">
        <div className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-temple-100">
          <span className="font-serif text-4xl text-temple-600">禅</span>
        </div>
        <h2 className="mt-6 font-serif text-2xl text-ink-700">
          页面走丢了
        </h2>
        <p className="mt-2 text-sm text-ink-500">
          您访问的页面不存在，可能已被移除或链接有误
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/" className="btn-primary">
            返回首页
          </Link>
          <Link href="/temples" className="btn-secondary">
            浏览寺庙
          </Link>
        </div>
      </div>
    </div>
  )
}
