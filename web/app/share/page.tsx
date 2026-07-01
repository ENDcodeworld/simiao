'use client'

import { useState } from 'react'
import { AppShell } from '@/components/AppShell'
import { SharePoster, type PosterData } from '@/components/SharePoster'

const fortunePoster: PosterData = {
  type: 'fortune',
  serialNo: '第一签',
  title: '钟离成道',
  level: '上上签',
  poem: '开天辟地作良缘；吉日良时万物全；若得此签非小可；人行忠正帝王宣',
  interpretation: '此签大吉，事业可成。行事端正、待人诚恳，自有贵人相助。',
  templeName: '灵隐寺',
  date: '二〇二六年七月一日',
}

const festivalPoster: PosterData = {
  type: 'festival',
  title: '中秋',
  subtitle: '花好月圆 阖家团圆',
  description: '愿您中秋快乐，阖家幸福，万事如意，心想事成',
  lunarDate: '农历八月十五',
  templeName: '灵隐寺',
}

export default function SharePage() {
  const [type, setType] = useState<'fortune' | 'festival'>('fortune')

  return (
    <AppShell title="分享海报">
      <div className="container-page">
        <div className="mb-6">
          <div className="flex gap-2 rounded-xl bg-cream-100 p-1 dark:bg-ink-700">
            <button
              onClick={() => setType('fortune')}
              className={`flex-1 rounded-lg py-2 text-sm transition ${
                type === 'fortune'
                  ? 'bg-white text-temple-700 shadow-sm dark:bg-ink-600 dark:text-temple-300'
                  : 'text-ink-500'
              }`}
            >
              签文海报
            </button>
            <button
              onClick={() => setType('festival')}
              className={`flex-1 rounded-lg py-2 text-sm transition ${
                type === 'festival'
                  ? 'bg-white text-temple-700 shadow-sm dark:bg-ink-600 dark:text-temple-300'
                  : 'text-ink-500'
              }`}
            >
              节日海报
            </button>
          </div>
        </div>

        <SharePoster data={type === 'fortune' ? fortunePoster : festivalPoster} />

        <div className="mt-8 paper p-4">
          <h3 className="font-serif text-base font-semibold text-ink-700 dark:text-ink-100">
            分享说明
          </h3>
          <p className="mt-2 text-sm text-ink-500 dark:text-ink-400">
            分享海报为文化传播用途，不涉及任何封建迷信内容。
            签文内容摘自公开文化典籍，仅供文化欣赏与参考。
          </p>
        </div>
      </div>
    </AppShell>
  )
}
