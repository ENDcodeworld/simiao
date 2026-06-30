/**
 * 后台登录 API
 * POST /api/admin/login
 * - 用户名密码登录: { username: string, password: string }
 * - 演示 code 登录: { code: 'admin' | 'staff' | 'platform' | 'temple_admin_<id>' }
 *
 * 生产应替换为：微信扫码 → openId 校验 → 角色查询 → 颁发 token
 */
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/db'
import { ok, fail } from '@/lib/response'
import { signSession } from '@/lib/auth'

const Body = z.object({
  code: z.string().optional(),
  username: z.string().optional(),
  password: z.string().optional(),
})

export async function POST(req: Request) {
  const json = await req.json().catch(() => ({}))
  const parsed = Body.safeParse(json)
  if (!parsed.success) return fail(500000, '参数错误')
  const { code, username, password } = parsed.data

  // 用户名密码登录
  if (username && password) {
    const user = await prisma.user.findUnique({ where: { username } })
    if (!user || !user.passwordHash) {
      return fail(100001, '用户名或密码错误')
    }
    const valid = await bcrypt.compare(password, user.passwordHash)
    if (!valid) {
      return fail(100001, '用户名或密码错误')
    }
    if (user.role === 'user') {
      return fail(100003, '无管理权限')
    }
    const token = await signSession({
      userId: user.id,
      role: user.role as any,
      templeId: user.templeId,
    })
    const temple = user.templeId
      ? await prisma.temple.findUnique({ where: { id: user.templeId } })
      : null
    return ok({ token, user, temple })
  }

  // 演示 code 登录
  if (code) {
    // 平台超管
    if (code === 'platform') {
      let user = await prisma.user.findFirst({ where: { role: 'platform_admin' } })
      if (!user) {
        user = await prisma.user.create({
          data: { openId: 'demo_platform', nickname: '平台超管', role: 'platform_admin' },
        })
      }
      const token = await signSession({ userId: user.id, role: 'platform_admin' })
      return ok({ token, user })
    }

    // 寺庙管理员
    if (code === 'admin' || code === 'temple_admin') {
      const temple = await prisma.temple.findFirst({ where: { status: 'active' } })
      if (!temple) return fail(500001, '暂无活跃寺庙')
      let user = await prisma.user.findFirst({
        where: { role: 'temple_admin', templeId: temple.id },
      })
      if (!user) {
        user = await prisma.user.create({
          data: {
            openId: `demo_admin_${temple.id}`,
            nickname: `${temple.name}-管理员`,
            role: 'temple_admin',
            templeId: temple.id,
          },
        })
      }
      const token = await signSession({
        userId: user.id,
        role: 'temple_admin',
        templeId: temple.id,
      })
      return ok({ token, user, temple })
    }

    // 员工
    if (code === 'staff') {
      const temple = await prisma.temple.findFirst({ where: { status: 'active' } })
      if (!temple) return fail(500001, '暂无活跃寺庙')
      let user = await prisma.user.findFirst({
        where: { role: 'temple_staff', templeId: temple.id },
      })
      if (!user) {
        user = await prisma.user.create({
          data: {
            openId: `demo_staff_${temple.id}`,
            nickname: `${temple.name}-员工`,
            role: 'temple_staff',
            templeId: temple.id,
          },
        })
      }
      const token = await signSession({
        userId: user.id,
        role: 'temple_staff',
        templeId: temple.id,
      })
      return ok({ token, user, temple })
    }
  }

  return fail(100002, '登录参数错误')
}
