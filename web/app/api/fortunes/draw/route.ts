import { z } from 'zod'
import { prisma } from '@/lib/db'
import { ok, fail } from '@/lib/response'
import { getSession } from '@/lib/auth'
import { containsSensitiveWord } from '@/lib/compliance'

const Body = z.object({
  templeId: z.string().optional(),
  userQuestion: z.string().max(500).optional(),
})

export async function POST(req: Request) {
  const json = await req.json().catch(() => ({}))
  const parsed = Body.safeParse(json)
  if (!parsed.success) return fail(500000, '参数错误')
  const { templeId, userQuestion } = parsed.data

  if (userQuestion && containsSensitiveWord(userQuestion)) {
    return fail(400001, '您的问题包含不当用语，请换个角度描述')
  }

  const where = templeId ? { templeId } : {}
  const total = await prisma.fortune.count({ where })
  if (total === 0) return fail(200002, '该寺庙暂无签文')

  // 随机抽签
  const skip = Math.floor(Math.random() * total)
  const fortune = await prisma.fortune.findFirst({ where, skip })
  if (!fortune) return fail(200002, '签文不存在')

  const session = await getSession(req)
  const record = await prisma.fortuneRecord.create({
    data: {
      userId: session?.userId ?? null,
      fortuneId: fortune.id,
      userQuestion: userQuestion ?? null,
    },
  })

  return ok({
    fortune: {
      id: fortune.id,
      serialNo: fortune.serialNo,
      level: fortune.level,
      title: fortune.title,
      poem: fortune.poem,
      interpretation: fortune.interpretation,
      source: fortune.source,
      category: fortune.category,
    },
    recordId: record.id,
  })
}
