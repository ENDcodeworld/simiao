import { prisma } from '@/lib/db'
import { ok, fail } from '@/lib/response'

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const fortune = await prisma.fortune.findUnique({ where: { id: params.id } })
  if (!fortune) return fail(200002, '签文不存在')
  return ok(fortune)
}
