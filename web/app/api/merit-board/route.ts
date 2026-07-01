/**
 * 功德榜 API
 */
import { prisma } from '@/lib/db'
import { ok } from '@/lib/response'
import { getMeritBoard } from '@/lib/gamification'

export async function GET(req: Request) {
  const url = new URL(req.url)
  const templeId = url.searchParams.get('templeId') || undefined
  const limit = Math.min(50, parseInt(url.searchParams.get('limit') || '20', 10))

  const board = await getMeritBoard(templeId, limit)

  return ok({ list: board })
}
