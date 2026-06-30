import { prisma } from '@/lib/db'
import { ok, fail } from '@/lib/response'

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const temple = await prisma.temple.findUnique({
    where: { id: params.id },
    include: {
      spots: { orderBy: { order: 'asc' } },
    },
  })
  if (!temple) return fail(200001, '寺庙不存在')
  return ok(temple)
}
