import Link from 'next/link'
import { prisma } from '@/lib/db'
import { AppShell } from '@/components/AppShell'
import { ComplianceBanner } from '@/components/Compliance'
import { HomeHero } from '@/components/home/HomeHero'
import { HomeQuickEntries } from '@/components/home/HomeQuickEntries'
import { HomeDailyWisdom } from '@/components/home/HomeDailyWisdom'
import { HomeFestivals } from '@/components/home/HomeFestivals'
import { HomeTemples } from '@/components/home/HomeTemples'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const temples = await prisma.temple.findMany({
    where: { status: 'active' },
    take: 6,
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      shortName: true,
      address: true,
      city: true,
      coverImage: true,
      description: true,
    },
  })

  return (
    <AppShell>
      <main className="container-page">
        {/* 沉浸式 Hero：全屏 + 视差背景图 + 飘字 */}
        <HomeHero />

        {/* 4 大金刚位 */}
        <HomeQuickEntries />

        {/* 今日一禅 */}
        <HomeDailyWisdom />

        {/* 合规 */}
        <ComplianceBanner className="mt-3" />

        {/* 近期法会 */}
        <HomeFestivals />

        {/* 推荐寺庙 */}
        <HomeTemples temples={temples} />

        {/* 平台简介 */}
        <section className="paper mt-5 p-5">
          <div className="flex items-center gap-2">
            <span className="seal">寺</span>
            <h3 className="font-serif text-lg">关于本平台</h3>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-ink-500">
            「数字寺庙」是面向传统文化机构（寺庙、宫观）的数字化经营工具。
            提供扫码解签、AI 文化解读、线上供奉、寺庙导览、法会日历等便民服务，
            <strong className="text-ink-700">不参与、不宣扬任何封建迷信活动</strong>。
          </p>
          <div className="mt-3 flex flex-wrap gap-2 text-2xs">
            <Link href="/about/compliance" className="rounded-full border border-line px-3 py-1 text-ink-500">平台合规说明</Link>
            <Link href="/about/terms" className="rounded-full border border-line px-3 py-1 text-ink-500">用户协议</Link>
          </div>
        </section>
      </main>
    </AppShell>
  )
}
