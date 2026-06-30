import { prisma } from '@/lib/db'
import { ok, fail } from '@/lib/response'

export async function GET(req: Request) {
  const url = new URL(req.url)
  const city = url.searchParams.get('city')
  const page = Math.max(1, Number(url.searchParams.get('page') || 1))
  const pageSize = Math.min(50, Math.max(1, Number(url.searchParams.get('pageSize') || 20)))

  const where = {
    status: 'active',
    ...(city ? { city } : {}),
  }
  const [list, total] = await Promise.all([
    prisma.temple.findMany({
      where,
      select: {
        id: true,
        name: true,
        shortName: true,
        address: true,
        city: true,
        coverImage: true,
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.temple.count({ where }),
  ])
  return ok({ list, total, page, pageSize })
}
