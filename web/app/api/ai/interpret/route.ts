import { z } from 'zod'
import { prisma } from '@/lib/db'
import { ok, fail } from '@/lib/response'
import { aiInterpret } from '@/lib/ai'
import { shouldBlockInput } from '@/lib/compliance'

const Body = z.object({
  fortuneId: z.string().min(1),
  userQuestion: z.string().max(500).optional(),
  recordId: z.string().optional(),
})

export async function POST(req: Request) {
  const json = await req.json().catch(() => ({}))
  const parsed = Body.safeParse(json)
  if (!parsed.success) return fail(500000, '参数错误')
  const { fortuneId, userQuestion, recordId } = parsed.data

  // 三层防护 L1：输入级
  if (userQuestion) {
    const { block, reason } = shouldBlockInput(userQuestion)
    if (block) {
      return fail(
        400001,
        reason === 'injection'
          ? '请换个方式描述您的问题'
          : '问题包含不当内容，请换个角度'
      )
    }
  }

  const fortune = await prisma.fortune.findUnique({ where: { id: fortuneId } })
  if (!fortune) return fail(200002, '签文不存在')

  const { text, usage } = await aiInterpret(
    {
      id: fortune.id,
      serialNo: fortune.serialNo,
      level: fortune.level,
      title: fortune.title,
      poem: fortune.poem,
      interpretation: fortune.interpretation,
      source: fortune.source,
      category: fortune.category,
    },
    userQuestion
  )

  // 写回 record
  if (recordId) {
    await prisma.fortuneRecord
      .update({
        where: { id: recordId },
        data: { aiInterpretation: text },
      })
      .catch(() => undefined)
  }

  return ok({ text, usage })
}
