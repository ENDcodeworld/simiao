import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(req: NextRequest) {
  // 简单日志
  const start = Date.now()
  const res = NextResponse.next()
  res.headers.set('x-request-id', crypto.randomUUID())
  // 异步写日志（这里省略到生产再加）
  console.log(JSON.stringify({
    method: req.method,
    path: req.nextUrl.pathname,
    latency: Date.now() - start,
  }))
  return res
}

export const config = {
  matcher: ['/api/:path*'],
}
