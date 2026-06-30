/**
 * 统一响应工具
 */
export type ApiEnvelope<T> = {
  code: number
  message: string
  data: T | null
}

export function ok<T>(data: T, init?: ResponseInit): Response {
  const body: ApiEnvelope<T> = { code: 0, message: 'ok', data }
  return new Response(JSON.stringify(body), {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
  })
}

export function fail(
  code: number,
  message: string,
  status: number = code >= 50000 ? 500 : 400
): Response {
  const body: ApiEnvelope<null> = { code, message, data: null }
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}
