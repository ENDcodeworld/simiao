/**
 * 寺庙端 · 员工管理
 * GET    /api/admin/staff?templeId=
 * POST   /api/admin/staff
 * PATCH  /api/admin/staff/:id
 * DELETE /api/admin/staff/:id
 */
import { z } from 'zod'
import { prisma } from '@/lib/db'
import { ok, fail } from '@/lib/response'
import { requireTempleAccess } from '@/lib/auth'

const Body = z.object({
  templeId: z.string().min(1),
  name: z.string().min(1).max(20),
  phone: z.string().optional(),
  role: z.enum(['staff', 'cashier', 'manager']).default('staff'),
  pin: z.string().length(6).optional(),
})

export async function GET(req: Request) {
  const url = new URL(req.url)
  const templeId = url.searchParams.get('templeId') || ''
  if (!templeId) return fail(500000, '缺少 templeId')
  const access = await requireTempleAccess(req, templeId)
  if (!access.ok) return access.error

  const list = await prisma.templeStaff.findMany({
    where: { templeId },
    orderBy: [{ active: 'desc' }, { createdAt: 'desc' }],
  })
  return ok({ list })
}

export async function POST(req: Request) {
  const json = await req.json().catch(() => ({}))
  const parsed = Body.safeParse(json)
  if (!parsed.success) return fail(500000, '参数错误')
  const data = parsed.data

  const access = await requireTempleAccess(req, data.templeId)
  if (!access.ok) return access.error
  if (access.user.role !== 'temple_admin' && access.user.role !== 'platform_admin')
    return fail(100003, '仅寺庙管理员可添加员工')

  const staff = await prisma.templeStaff.create({ data })
  return ok({ staff })
}
