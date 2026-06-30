/**
 * AI 解读流式端点（SSE）
 * 客户端通过 EventSource 增量消费，体验更流畅
 */
import { z } from 'zod'
import { prisma } from '@/lib/db'
import { aiInterpretStream } from '@/lib/ai'
import { shouldBlockInput } from '@/lib/compliance'

const Body = z.object({
  fortuneId: z.string().min(1),
  userQuestion: z.string().max(500).optional(),
  recordId: z.string().optional(),
})

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  const json = await req.json().catch(() => ({}))
  const parsed = Body.safeParse(json)
  if (!parsed.success) {
    return new Response(JSON.stringify({ error: '参数错误' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }
  const { fortuneId, userQuestion, recordId } = parsed.data

  if (userQuestion) {
    const { block, reason } = shouldBlockInput(userQuestion)
    if (block) {
      return new Response(
        JSON.stringify({
          error:
            reason === 'injection'
              ? '请换个方式描述您的问题'
              : '问题包含不当内容，请换个角度',
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }
  }

  const fortune = await prisma.fortune.findUnique({ where: { id: fortuneId } })
  if (!fortune) {
    return new Response(JSON.stringify({ error: '签文不存在' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const encoder = new TextEncoder()
  const stream = new ReadableStream({
    async start(controller) {
      try {
        let fullText = ''
        for await (const chunk of aiInterpretStream(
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
        )) {
          if (chunk.delta) {
            fullText += chunk.delta
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ delta: chunk.delta })}\n\n`)
            )
          }
          if (chunk.final) {
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({ done: true, usage: chunk.final.usage })}\n\n`
              )
            )
            // 写回 record
            if (recordId) {
              await prisma.fortuneRecord
                .update({
                  where: { id: recordId },
                  data: { aiInterpretation: chunk.final.text },
                })
                .catch(() => undefined)
            }
          }
        }
        controller.enqueue(encoder.encode('data: [DONE]\n\n'))
        controller.close()
      } catch (e) {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ error: String(e) })}\n\n`)
        )
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  })
}
