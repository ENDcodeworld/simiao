/**
 * 寺庙端 SaaS 后台 - 整体布局
 * - 左侧导航 + 顶部寺庙切换
 * - 沉浸式、突出数据
 */
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { verifyToken } from '@/lib/auth'
import { cookies } from 'next/headers'
import { AdminNav } from '@/components/admin/AdminNav'
import { AdminTopbar } from '@/components/admin/AdminTopbar'

export const dynamic = 'force-dynamic'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // 读取 token
  const token = cookies().get('temple_token')?.value
  if (!token) redirect('/admin/login')
  const session = await verifyToken(token)
  if (!session || session.role === 'user') redirect('/admin/login')

  // 查找管理的寺庙
  let temples: { id: string; name: string }[] = []
  if (session.role === 'platform_admin') {
    temples = await prisma.temple.findMany({
      where: { status: 'active' },
      select: { id: true, name: true },
      orderBy: { createdAt: 'desc' },
      take: 50,
    })
  } else {
    const t = await prisma.temple.findUnique({
      where: { id: session.templeId || '' },
      select: { id: true, name: true },
    })
    temples = t ? [t] : []
  }

  return (
    <div className="min-h-screen bg-cream-100">
      <AdminTopbar
        user={{ id: session.userId, role: session.role }}
        temples={temples}
      />
      <div className="mx-auto flex max-w-screen-2xl">
        <AdminNav role={session.role} />
        <main className="flex-1 px-6 py-6">{children}</main>
      </div>
    </div>
  )
}
