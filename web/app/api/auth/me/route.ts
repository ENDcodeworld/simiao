import { prisma } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { ok, fail } from '@/lib/response'

export async function GET(req: Request) {
  const session = await getSession(req)
  if (!session) return fail(100001, '未登录')
  const user = await prisma.user.findUnique({ where: { id: session.userId } })
  if (!user) return fail(100001, '用户不存在')
  return ok({
    id: user.id,
    nickname: user.nickname,
    avatar: user.avatar,
    role: user.role,
  })
}
