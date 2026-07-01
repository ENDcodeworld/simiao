/**
 * 用户成长系统 - 积分、等级、徽章（道教称谓）
 */
import { prisma } from './db'

// 等级配置：level -> 所需积分（道教称谓）
export const LEVEL_CONFIG = [
  { level: 1, name: '初入道门', minPoints: 0 },
  { level: 2, name: '信士', minPoints: 100 },
  { level: 3, name: '居士', minPoints: 500 },
  { level: 4, name: '清修', minPoints: 1500 },
  { level: 5, name: '三皈弟子', minPoints: 3000 },
  { level: 6, name: '道长', minPoints: 6000 },
  { level: 7, name: '炼师', minPoints: 10000 },
  { level: 8, name: '真人', minPoints: 20000 },
]

// 积分获取规则
export const POINT_RULES = {
  daily_sign_in: { points: 10, maxPerDay: 1, name: '每日签到' },
  draw_fortune: { points: 5, maxPerDay: 3, name: '抽签' },
  offering: { pointsPerYuan: 1, name: '祈福供养' }, // 每1元1积分
  share: { points: 20, maxPerDay: 3, name: '分享传播' },
  first_login: { points: 100, maxPerUser: 1, name: '首次登录' },
  festival_bonus: { points: 50, name: '节日奖励' },
  read_article: { points: 2, maxPerDay: 5, name: '阅读文化文章' },
}

export type PointType = keyof typeof POINT_RULES

export function getLevelInfo(points: number) {
  let current = LEVEL_CONFIG[0]
  let next = LEVEL_CONFIG[1] || null

  for (let i = LEVEL_CONFIG.length - 1; i >= 0; i--) {
    if (points >= LEVEL_CONFIG[i].minPoints) {
      current = LEVEL_CONFIG[i]
      next = LEVEL_CONFIG[i + 1] || null
      break
    }
  }

  const progress = next
    ? ((points - current.minPoints) / (next.minPoints - current.minPoints)) * 100
    : 100

  return {
    current,
    next,
    progress: Math.min(100, Math.max(0, progress)),
    pointsToNext: next ? next.minPoints - points : 0,
  }
}

export async function addPoints(
  userId: string,
  type: PointType,
  options: {
    amount?: number
    remark?: string
    relatedId?: string
  } = {}
) {
  const rule = POINT_RULES[type]
  if (!rule) return { success: false, message: '无效的积分类型' }

  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) return { success: false, message: '用户不存在' }

  let points = 'points' in rule ? rule.points : 0
  if (type === 'offering' && options.amount) {
    points = Math.floor(options.amount / 100) // 分转元
  }

  // 检查每日上限
  if ('maxPerDay' in rule && rule.maxPerDay) {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const todayCount = await prisma.pointLog.count({
      where: {
        userId,
        type,
        createdAt: { gte: today, lt: tomorrow },
      },
    })

    if (todayCount >= rule.maxPerDay) {
      return { success: false, message: '今日已达上限', points: 0 }
    }
  }

  // 检查用户总上限
  if ('maxPerUser' in rule && rule.maxPerUser) {
    const totalCount = await prisma.pointLog.count({
      where: { userId, type },
    })
    if (totalCount >= rule.maxPerUser) {
      return { success: false, message: '已领取过', points: 0 }
    }
  }

  const newBalance = user.points + points

  // 计算新等级
  const { current } = getLevelInfo(newBalance)
  const leveledUp = current.level > user.level

  // 更新用户
  await prisma.user.update({
    where: { id: userId },
    data: {
      points: newBalance,
      level: current.level,
    },
  })

  // 记录日志
  await prisma.pointLog.create({
    data: {
      userId,
      type,
      points,
      balance: newBalance,
      remark: options.remark || rule.name,
      relatedId: options.relatedId,
    },
  })

  // 检查并解锁徽章
  const earnedBadges = await checkAndAwardBadges(userId, newBalance, current.level)

  return {
    success: true,
    points,
    newBalance,
    level: current.level,
    levelName: current.name,
    leveledUp,
    earnedBadges,
  }
}

async function checkAndAwardBadges(userId: string, points: number, level: number) {
  const badges = await prisma.badge.findMany({
    where: {
      OR: [
        { pointsReq: { lte: points } },
        { levelReq: { lte: level } },
      ],
    },
  })

  const userBadges = await prisma.userBadge.findMany({
    where: { userId },
    select: { badgeId: true },
  })
  const ownedIds = new Set(userBadges.map((ub) => ub.badgeId))

  const newBadges = badges.filter((b) => !ownedIds.has(b.id))

  if (newBadges.length > 0) {
    await prisma.userBadge.createMany({
      data: newBadges.map((b) => ({
        userId,
        badgeId: b.id,
        source: '自动解锁',
      })),
    })
  }

  return newBadges
}

export async function getMeritBoard(templeId?: string, limit = 20) {
  const where = templeId
    ? { role: 'user', templeId }
    : { role: 'user' }

  const users = await prisma.user.findMany({
    where,
    orderBy: [{ points: 'desc' }, { createdAt: 'asc' }],
    take: limit,
    select: {
      id: true,
      nickname: true,
      avatar: true,
      points: true,
      level: true,
      totalOffering: true,
    },
  })

  return users.map((u, i) => ({
    ...u,
    rank: i + 1,
    levelInfo: getLevelInfo(u.points).current,
  }))
}

export async function getUserProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      userBadges: {
        include: { badge: true },
        orderBy: { earnedAt: 'desc' },
      },
    },
  })

  if (!user) return null

  const levelInfo = getLevelInfo(user.points)

  // 获取用户排名
  const higherCount = await prisma.user.count({
    where: {
      role: 'user',
      points: { gt: user.points },
    },
  })

  return {
    ...user,
    levelInfo,
    rank: higherCount + 1,
    badges: user.userBadges.map((ub) => ({
      ...ub.badge,
      earnedAt: ub.earnedAt,
    })),
  }
}
