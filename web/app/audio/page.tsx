'use client'

import { AppShell } from '@/components/AppShell'
import { AudioPlayer } from '@/components/AudioPlayer'

export default function AudioPage() {
  return (
    <AppShell title="道乐清音">
      <div className="container-page">
        <div className="mb-6 text-center">
          <div className="font-kai text-2xl text-temple-700 dark:text-temple-300">
            道乐清音
          </div>
          <p className="mt-2 text-sm text-ink-500">
            仙乐飘飘，静心养性
          </p>
        </div>

        <AudioPlayer />

        <div className="mt-6 paper p-4">
          <h3 className="font-serif text-base font-semibold text-ink-700 dark:text-ink-100">
            关于道乐
          </h3>
          <p className="mt-2 text-sm text-ink-500 leading-relaxed">
            道教音乐，是中国传统音乐的重要组成部分。仙乐、钟磬、木鱼等声音，
            能让人心境平和、杂念顿消。本功能提供环境音生成，用于辅助静心冥想，
            不涉及任何宗教仪式内容。
          </p>
        </div>
      </div>
    </AppShell>
  )
}
