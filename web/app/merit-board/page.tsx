'use client'

import { useEffect, useState } from 'react'
import { AppShell } from '@/components/AppShell'
import { request } from '@/lib/api-client'

interface MeritItem {
  id: string
  nickname: string | null
  avatar: string | null
  points: number
  level: number
  rank: number
  levelInfo: { level: number; name: string; minPoints: number }
}

export default function MeritBoardPage() {
  const [list, setList] = useState<MeritItem[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'total' | 'today' | 'month'>('total')

  useEffect(() => {
    loadBoard()
  }, [])

  async function loadBoard() {
    try {
      setLoading(true)
      const data = await request<{ list: MeritItem[] }>('/merit-board')
      setList(data.list)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const rankIcon = (rank: number) => {
    if (rank === 1) return '🥇'
    if (rank === 2) return '🥈'
    if (rank === 3) return '🥉'
    return null
  }

  return (
    <AppShell title="功德榜">
      <div className="container-page">
        {/* 顶部装饰 */}
        <div className="paper mb-4 overflow-hidden p-6 text-center">
          <div className="font-kai text-3xl text-temple-700 dark:text-temple-300">
            功德榜
          </div>
          <p className="mt-2 text-sm text-ink-500 dark:text-ink-400">
            积善之家，必有余庆
          </p>
        </div>

        {/* Tab 切换 */}
        <div className="mb-4 flex gap-2 rounded-xl bg-cream-100 p-1 dark:bg-ink-700">
          {[
            { key: 'total', label: '总榜' },
            { key: 'month', label: '本月' },
            { key: 'today', label: '今日' },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key as any)}
              className={`flex-1 rounded-lg py-2 text-sm transition ${
                tab === t.key
                  ? 'bg-white text-temple-700 shadow-sm dark:bg-ink-600 dark:text-temple-300'
                  : 'text-ink-500'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* 前三名 */}
        {!loading && list.length >= 3 && (
          <div className="mb-4 flex items-end justify-center gap-3">
            {/* 第二名 */}
            <div className="flex flex-col items-center">
              <div className="relative">
                <div className="grid h-16 w-16 place-items-center rounded-full bg-silver-100 text-2xl dark:bg-gray-600">
                  {list[1].avatar ? (
                    <img src={list[1].avatar} alt="" className="h-full w-full rounded-full object-cover" />
                  ) : (
                    <span className="font-serif text-lg text-gray-600 dark:text-gray-300">
                      {(list[1].nickname || '善信').charAt(0)}
                    </span>
                  )}
                </div>
                <div className="absolute -top-2 -right-2 text-xl">🥈</div>
              </div>
              <div className="mt-2 text-sm font-medium text-ink-700 dark:text-ink-200">
                {list[1].nickname || '善信居士'}
              </div>
              <div className="text-2xs text-ink-400">{list[1].points} 功德</div>
              <div className="mt-3 h-16 w-20 rounded-t-lg bg-silver-200 dark:bg-gray-700 flex items-end justify-center pb-2">
                <span className="text-xs text-gray-600 dark:text-gray-300">2</span>
              </div>
            </div>

            {/* 第一名 */}
            <div className="flex flex-col items-center">
              <div className="relative">
                <div className="grid h-20 w-20 place-items-center rounded-full bg-gold-200 text-3xl shadow-glow dark:bg-yellow-700/40">
                  {list[0].avatar ? (
                    <img src={list[0].avatar} alt="" className="h-full w-full rounded-full object-cover" />
                  ) : (
                    <span className="font-serif text-xl text-gold-700 dark:text-yellow-200">
                      {(list[0].nickname || '善信').charAt(0)}
                    </span>
                  )}
                </div>
                <div className="absolute -top-2 -right-2 text-2xl">🥇</div>
                <div className="absolute -left-2 -top-1 text-xl">👑</div>
              </div>
              <div className="mt-2 text-base font-semibold text-ink-700 dark:text-ink-200">
                {list[0].nickname || '善信居士'}
              </div>
              <div className="text-2xs text-temple-600 dark:text-temple-400 font-medium">
                {list[0].points} 功德
              </div>
              <div className="mt-3 h-24 w-20 rounded-t-lg bg-gold-300 dark:bg-yellow-800/50 flex items-end justify-center pb-2">
                <span className="text-sm font-bold text-gold-800 dark:text-yellow-200">1</span>
              </div>
            </div>

            {/* 第三名 */}
            <div className="flex flex-col items-center">
              <div className="relative">
                <div className="grid h-14 w-14 place-items-center rounded-full bg-amber-200 text-xl dark:bg-amber-900/40">
                  {list[2].avatar ? (
                    <img src={list[2].avatar} alt="" className="h-full w-full rounded-full object-cover" />
                  ) : (
                    <span className="font-serif text-base text-amber-700 dark:text-amber-200">
                      {(list[2].nickname || '善信').charAt(0)}
                    </span>
                  )}
                </div>
                <div className="absolute -top-1 -right-1 text-lg">🥉</div>
              </div>
              <div className="mt-2 text-sm text-ink-700 dark:text-ink-200">
                {list[2].nickname || '善信居士'}
              </div>
              <div className="text-2xs text-ink-400">{list[2].points} 功德</div>
              <div className="mt-3 h-12 w-20 rounded-t-lg bg-amber-300 dark:bg-amber-900/50 flex items-end justify-center pb-2">
                <span className="text-xs text-amber-800 dark:text-amber-200">3</span>
              </div>
            </div>
          </div>
        )}

        {/* 榜单列表 */}
        <div className="paper overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-sm text-ink-400">加载中…</div>
          ) : (
            <ul className="divide-y divide-cream-200 dark:divide-ink-600">
              {list.slice(3).map((item) => (
                <li
                  key={item.id}
                  className="flex items-center gap-3 px-4 py-3"
                >
                  <div className="w-8 text-center font-serif text-base text-ink-400 dark:text-ink-500">
                    {item.rank}
                  </div>
                  <div className="grid h-10 w-10 place-items-center rounded-full bg-cream-100 dark:bg-ink-600">
                    {item.avatar ? (
                      <img src={item.avatar} alt="" className="h-full w-full rounded-full object-cover" />
                    ) : (
                      <span className="font-serif text-sm text-ink-500 dark:text-ink-400">
                        {(item.nickname || '善').charAt(0)}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="truncate text-sm font-medium text-ink-700 dark:text-ink-200">
                      {item.nickname || '善信居士'}
                    </div>
                    <div className="text-2xs text-ink-400">
                      Lv.{item.level} · {item.levelInfo.name}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-temple-600 dark:text-temple-400">
                      {item.points}
                    </div>
                    <div className="text-2xs text-ink-400">功德</div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-6 text-center text-2xs text-ink-400">
          功德榜为文化互动功能，不涉及任何封建迷信
        </div>
      </div>
    </AppShell>
  )
}
