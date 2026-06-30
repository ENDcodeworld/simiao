import { z } from 'zod'
import { prisma } from '@/lib/db'
import { signSession, ensureUser } from '@/lib/auth'
import { ok, fail } from '@/lib/response'
import { containsSensitiveWord } from '@/lib/compliance'

const Body = z.object({
  code: z.string().min(1).max(128),
  nickname: z.string().max(64).optional(),
})

export async function POST(req: Request) {
  const json = await req.json().catch(() => null)
  const parsed = Body.safeParse(json)
  if (!parsed.success) {
    return fail(500000, '参数错误')
  }
  const { code, nickname } = parsed.data
  if (nickname && containsSensitiveWord(nickname)) {
    return fail(400001, '昵称包含不当内容')
  }
  // mock：demo code 直接落到 demo 用户
  let openId: string
  if (code === 'demo') {
    openId = 'mock_openid_demo'
  } else {
    // 真实环境用 code 调微信接口换 openId，此处用 code 哈希模拟
    openId = 'mock_openid_' + code.slice(0, 16)
  }
  const user = await ensureUser(openId, nickname)
  const token = await signSession({ userId: user.id, role: user.role as any })
  return ok({
    token,
    user: {
      id: user.id,
      nickname: user.nickname,
      avatar: user.avatar,
      role: user.role,
    },
  })
}
