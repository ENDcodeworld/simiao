/**
 * 用户成长系统 API
 */
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { ok, fail } from '@/lib/response'
import { getSession } from '@/lib/auth'
import { addPoints, getLevelInfo, getMeritBoard, getUserProfile, LEVEL_CONFIG } from '@/lib/gamification'

// 获取个人成长信息
export async function GET(req: Request) {
  const session = await getSession(req)
  if (!session) return fail(100001, '请先登录')

  const profile = await getUserProfile(session.userId)
  if (!profile) return fail(500001, '用户不存在')

  return ok({
    points: profile.points,
    level: profile.level,
    levelInfo: profile.levelInfo,
    rank: profile.rank,
    totalOffering: profile.totalOffering,
    badges: profile.badges,
    levelConfig: LEVEL_CONFIG,
  })
}

// 签到
export async function POST(req: Request) {
  const session = await getSession(req)
  if (!session) return fail(100001, '请先登录')

  const json = await req.json().catch(() => ({}))
  const { action } = json as { action?: string }

  if (action === 'sign_in') {
    const result = await addPoints(session.userId, 'daily_sign_in')
    return ok(result)
  }

  return fail(500000, '参数错误')
}
