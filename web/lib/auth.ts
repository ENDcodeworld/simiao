/**
 * 鉴权 —— JWT (HS256)
 * 角色：user / temple_admin / temple_staff / platform_admin
 */
import { SignJWT, jwtVerify } from 'jose'
import { prisma } from './db'
import { fail } from './response'

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'dev-only-secret'
)

export type Role = 'user' | 'temple_admin' | 'temple_staff' | 'platform_admin'

export type SessionPayload = {
  userId: string
  role: Role
  templeId?: string | null
  iat?: number
  exp?: number
}

export async function signSession(payload: Omit<SessionPayload, 'iat' | 'exp'>) {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(SECRET)
}

export async function verifyToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET)
    return payload as unknown as SessionPayload
  } catch {
    return null
  }
}

export async function getSession(
  req: Request
): Promise<SessionPayload | null> {
  const auth = req.headers.get('authorization') || ''
  const m = auth.match(/^Bearer (.+)$/i)
  if (!m) return null
  return verifyToken(m[1])
}

export async function requireUser(req: Request) {
  const session = await getSession(req)
  if (!session) {
    return { session: null, error: fail(100001, '未登录') }
  }
  return { session, error: null }
}

export async function requireAdmin(req: Request) {
  const { session, error } = await requireUser(req)
  if (error) return { session: null, error }
  if (session!.role === 'user') {
    return { session: null, error: fail(100003, '无权限') }
  }
  return { session, error: null }
}

/**
 * 寺庙端权限：必须有 templeId 且属于该寺庙
 * platform_admin 可以访问任意寺庙
 */
export async function requireTempleAccess(
  req: Request,
  templeId: string
): Promise<
  | { ok: true; session: SessionPayload; user: any }
  | { ok: false; error: Response }
> {
  const { session, error } = await requireUser(req)
  if (error) return { ok: false, error }
  const user = await prisma.user.findUnique({ where: { id: session!.userId } })
  if (!user) return { ok: false, error: fail(100001, '用户不存在') }

  // 平台超管可以访问任意寺庙
  if (user.role === 'platform_admin') {
    return { ok: true, session: session!, user }
  }
  // 寺庙管理员/员工必须 templeId 匹配
  if (
    (user.role === 'temple_admin' || user.role === 'temple_staff') &&
    user.templeId === templeId
  ) {
    return { ok: true, session: session!, user }
  }
  return { ok: false, error: fail(100003, '无权访问该宫观数据') }
}

export async function ensureUser(openId: string, nickname?: string) {
  let user = await prisma.user.findUnique({ where: { openId } })
  if (!user) {
    user = await prisma.user.create({
      data: { openId, nickname: nickname || '体验用户' },
    })
  }
  return user
}

/**
 * 生成订单号
 */
export function genOrderNo(): string {
  const d = new Date()
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
  const rnd = Math.random().toString(36).slice(2, 8).toUpperCase()
  return `TPL${ymd}${rnd}`
}
