'use client'

import { useState, useRef, useEffect } from 'react'
import { useTheme } from './ThemeContext'

interface Track {
  id: string
  name: string
  artist: string
  duration: number // 秒
  description: string
}

const TRACKS: Track[] = [
  {
    id: '1',
    name: '禅境',
    artist: '传统佛乐',
    duration: 300,
    description: '宁静悠远的禅修音乐，适合静心冥想',
  },
  {
    id: '2',
    name: '晨钟',
    artist: '传统佛乐',
    duration: 240,
    description: '清晨钟声，唤醒心灵',
  },
  {
    id: '3',
    name: '木鱼',
    artist: '传统佛乐',
    duration: 180,
    description: '清脆木鱼声，助修行念诵',
  },
  {
    id: '4',
    name: '梵呗',
    artist: '传统佛乐',
    duration: 360,
    description: '梵音缭绕，清净庄严',
  },
]

// 使用 Web Audio API 生成简单的环境音（避免依赖外部音频文件）
function useAudioGenerator() {
  const audioCtxRef = useRef<AudioContext | null>(null)
  const oscRef = useRef<OscillatorNode | null>(null)
  const gainRef = useRef<GainNode | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  const startTone = (type: OscillatorType = 'sine', freq: number = 261.63) => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)()
    }
    const ctx = audioCtxRef.current
    if (ctx.state === 'suspended') ctx.resume()

    oscRef.current?.stop()
    oscRef.current = ctx.createOscillator()
    gainRef.current = ctx.createGain()

    oscRef.current.type = type
    oscRef.current.frequency.value = freq
    gainRef.current.gain.value = 0.1

    oscRef.current.connect(gainRef.current)
    gainRef.current.connect(ctx.destination)
    oscRef.current.start()
  }

  const stopTone = () => {
    oscRef.current?.stop()
    oscRef.current = null
    gainRef.current = null
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }

  // 生成简单的"禅意"环境音：缓慢变化的低频正弦波 + 偶尔的钟声
  const startAmbient = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)()
    }
    const ctx = audioCtxRef.current
    if (ctx.state === 'suspended') ctx.resume()

    stopTone()

    // 基础低频 drone
    const osc1 = ctx.createOscillator()
    const osc2 = ctx.createOscillator()
    const gain = ctx.createGain()

    osc1.type = 'sine'
    osc2.type = 'sine'
    osc1.frequency.value = 110
    osc2.frequency.value = 165

    gain.gain.value = 0.08

    osc1.connect(gain)
    osc2.connect(gain)
    gain.connect(ctx.destination)

    osc1.start()
    osc2.start()

    oscRef.current = osc1 // 只存一个用来 stop
    gainRef.current = gain

    // 每 30 秒模拟一次钟声
    let timeLeft = 30
    intervalRef.current = setInterval(() => {
      timeLeft--
      if (timeLeft <= 0) {
        playBell()
        timeLeft = 25 + Math.random() * 20
      }
    }, 1000)
  }

  const playBell = () => {
    const ctx = audioCtxRef.current
    if (!ctx) return

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(880, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 2)

    gain.gain.setValueAtTime(0, ctx.currentTime)
    gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 3)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 3)
  }

  const cleanup = () => {
    stopTone()
    audioCtxRef.current?.close()
    audioCtxRef.current = null
  }

  return { startTone, stopTone, startAmbient, playBell, cleanup }
}

export function AudioPlayer() {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTrack, setCurrentTrack] = useState(0)
  const [progress, setProgress] = useState(0)
  const { startAmbient, stopTone, cleanup, playBell } = useAudioGenerator()
  const { resolvedTheme } = useTheme()
  const progressRef = useRef<NodeJS.Timeout | null>(null)

  const track = TRACKS[currentTrack]

  useEffect(() => {
    return () => {
      cleanup()
      if (progressRef.current) clearInterval(progressRef.current)
    }
  }, [cleanup])

  const togglePlay = () => {
    if (isPlaying) {
      stopTone()
      if (progressRef.current) clearInterval(progressRef.current)
    } else {
      startAmbient()
      progressRef.current = setInterval(() => {
        setProgress((p) => {
          const next = p + 1
          if (next >= track.duration) {
            nextTrack()
            return 0
          }
          return next
        })
      }, 1000)
    }
    setIsPlaying(!isPlaying)
  }

  const nextTrack = () => {
    setCurrentTrack((c) => (c + 1) % TRACKS.length)
    setProgress(0)
  }

  const prevTrack = () => {
    setCurrentTrack((c) => (c - 1 + TRACKS.length) % TRACKS.length)
    setProgress(0)
  }

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
    const sec = Math.floor(s % 60)
    return `${m}:${sec.toString().padStart(2, '0')}`
  }

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const percent = (e.clientX - rect.left) / rect.width
    const newProgress = Math.floor(percent * track.duration)
    setProgress(newProgress)
  }

  return (
    <div className="paper p-4">
      <div className="flex items-center gap-4">
        {/* 封面 */}
        <div className={`relative h-16 w-16 shrink-0 rounded-xl ${
          resolvedTheme === 'dark' ? 'bg-ink-600' : 'bg-gold-100'
        } flex items-center justify-center`}>
          <span className="text-3xl">{isPlaying ? '🎵' : '🔔'}</span>
          {isPlaying && (
            <div className="absolute inset-0 animate-pulse rounded-xl bg-temple-600/10" />
          )}
        </div>

        {/* 信息 */}
        <div className="min-w-0 flex-1">
          <div className="truncate font-medium text-ink-700 dark:text-ink-100">
            {track.name}
          </div>
          <div className="truncate text-2xs text-ink-500">{track.artist}</div>

          {/* 进度条 */}
          <div
            className="mt-2 h-1 cursor-pointer rounded-full bg-cream-200 dark:bg-ink-600"
            onClick={handleProgressClick}
          >
            <div
              className="h-full rounded-full bg-temple-600 transition-all"
              style={{ width: `${(progress / track.duration) * 100}%` }}
            />
          </div>
          <div className="mt-1 flex justify-between text-3xs text-ink-400">
            <span>{formatTime(progress)}</span>
            <span>{formatTime(track.duration)}</span>
          </div>
        </div>

        {/* 控制 */}
        <div className="flex items-center gap-1">
          <button
            onClick={prevTrack}
            className="grid h-8 w-8 place-items-center rounded-full text-ink-500 hover:bg-cream-200 dark:hover:bg-ink-600"
            aria-label="上一首"
          >
            ⏮
          </button>
          <button
            onClick={togglePlay}
            className="grid h-10 w-10 place-items-center rounded-full bg-temple-600 text-white shadow-md active:scale-95"
            aria-label={isPlaying ? '暂停' : '播放'}
          >
            {isPlaying ? '⏸' : '▶'}
          </button>
          <button
            onClick={nextTrack}
            className="grid h-8 w-8 place-items-center rounded-full text-ink-500 hover:bg-cream-200 dark:hover:bg-ink-600"
            aria-label="下一首"
          >
            ⏭
          </button>
        </div>
      </div>

      {/* 曲目列表 */}
      <div className="mt-4 border-t border-cream-200 dark:border-ink-600 pt-3">
        <div className="mb-2 text-xs text-ink-500">佛乐列表</div>
        <ul className="space-y-1">
          {TRACKS.map((t, i) => (
            <li
              key={t.id}
              onClick={() => {
                setCurrentTrack(i)
                setProgress(0)
                if (isPlaying) {
                  stopTone()
                  setTimeout(() => {
                    startAmbient()
                  }, 50)
                }
              }}
              className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${
                currentTrack === i
                  ? 'bg-temple-50 text-temple-700 dark:bg-temple-900/30 dark:text-temple-300'
                  : 'text-ink-600 hover:bg-cream-100 dark:text-ink-300 dark:hover:bg-ink-600'
              }`}
            >
              <span className="w-6 text-center text-2xs">{i + 1}</span>
              <div className="flex-1 min-w-0">
                <div className="truncate">{t.name}</div>
                <div className="truncate text-2xs text-ink-400">{t.description}</div>
              </div>
              <span className="text-2xs text-ink-400">{formatTime(t.duration)}</span>
              {currentTrack === i && isPlaying && (
                <span className="text-temple-600 dark:text-temple-400">♪</span>
              )}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-3 text-center text-2xs text-ink-400">
        音频为程序生成的环境音，仅供静心参考
      </div>
    </div>
  )
}
