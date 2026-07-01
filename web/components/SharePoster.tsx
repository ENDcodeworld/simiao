'use client'

import { useRef, useEffect, useState } from 'react'
import { useTheme } from './ThemeContext'

export interface FortunePosterData {
  type: 'fortune'
  serialNo: string
  title: string
  level: string
  poem: string
  interpretation: string
  templeName: string
  userName?: string
  date: string
}

export interface FestivalPosterData {
  type: 'festival'
  title: string
  subtitle: string
  description: string
  lunarDate: string
  templeName: string
}

export type PosterData = FortunePosterData | FestivalPosterData

interface SharePosterProps {
  data: PosterData
  onGenerate?: (dataUrl: string) => void
}

export function SharePoster({ data, onGenerate }: SharePosterProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [dataUrl, setDataUrl] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const { resolvedTheme } = useTheme()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    setLoading(true)

    const width = 750
    const height = 1334
    canvas.width = width
    canvas.height = height

    const isDark = resolvedTheme === 'dark'

    // 背景
    const bgGradient = ctx.createLinearGradient(0, 0, 0, height)
    if (isDark) {
      bgGradient.addColorStop(0, '#1A1614')
      bgGradient.addColorStop(1, '#25201C')
    } else {
      bgGradient.addColorStop(0, '#FDFBF7')
      bgGradient.addColorStop(1, '#F8F4EC')
    }
    ctx.fillStyle = bgGradient
    ctx.fillRect(0, 0, width, height)

    // 装饰边框
    ctx.strokeStyle = isDark ? 'rgba(201,169,110,0.4)' : 'rgba(139,26,26,0.2)'
    ctx.lineWidth = 2
    ctx.strokeRect(30, 30, width - 60, height - 60)

    ctx.strokeStyle = isDark ? 'rgba(201,169,110,0.2)' : 'rgba(139,26,26,0.1)'
    ctx.lineWidth = 1
    ctx.strokeRect(45, 45, width - 90, height - 90)

    // 顶部装饰
    const topY = 120
    ctx.fillStyle = isDark ? '#C9A96E' : '#8B1A1A'
    ctx.font = 'bold 48px "Noto Serif SC", "Songti SC", serif'
    ctx.textAlign = 'center'
    ctx.fillText('数字道观', width / 2, topY)

    ctx.font = '24px "Noto Sans SC", sans-serif'
    ctx.fillStyle = isDark ? '#B8B0A0' : '#736F67'
    ctx.fillText('传统文化便民平台', width / 2, topY + 50)

    // 分隔线
    ctx.beginPath()
    ctx.moveTo(150, topY + 90)
    ctx.lineTo(width - 150, topY + 90)
    ctx.strokeStyle = isDark ? 'rgba(201,169,110,0.3)' : 'rgba(139,26,26,0.15)'
    ctx.lineWidth = 1
    ctx.stroke()

    // 内容区域
    const contentTop = topY + 140

    if (data.type === 'fortune') {
      // 签文海报
      // 签号
      ctx.fillStyle = isDark ? '#F0EBE0' : '#1A1A1A'
      ctx.font = 'bold 72px "Noto Serif SC", "Songti SC", serif'
      ctx.fillText(data.serialNo, width / 2, contentTop + 60)

      // 签题
      ctx.font = 'bold 56px "Ma Shan Zheng", "KaiTi", serif'
      ctx.fillStyle = isDark ? '#C9A96E' : '#8B1A1A'
      ctx.fillText(data.title, width / 2, contentTop + 140)

      // 等级标签
      const levelText = data.level
      const levelWidth = ctx.measureText(levelText).width + 80
      const levelX = (width - levelWidth) / 2
      const levelY = contentTop + 180

      ctx.fillStyle = isDark ? 'rgba(201,169,110,0.2)' : 'rgba(139,26,26,0.08)'
      ctx.beginPath()
      ctx.roundRect(levelX, levelY, levelWidth, 60, 30)
      ctx.fill()

      ctx.fillStyle = isDark ? '#C9A96E' : '#8B1A1A'
      ctx.font = 'bold 28px "Noto Sans SC", sans-serif'
      ctx.fillText(levelText, width / 2, levelY + 40)

      // 签诗
      const poemLines = data.poem.split('；')
      const poemStartY = contentTop + 300
      ctx.fillStyle = isDark ? '#F0EBE0' : '#2D2A26'
      ctx.font = '36px "Ma Shan Zheng", "KaiTi", serif'

      poemLines.forEach((line, i) => {
        ctx.fillText(line.replace(/[，。、]$/, ''), width / 2, poemStartY + i * 60)
      })

      // 解签
      const interpY = poemStartY + poemLines.length * 60 + 60
      ctx.fillStyle = isDark ? '#B8B0A0' : '#736F67'
      ctx.font = '24px "Noto Sans SC", sans-serif'
      ctx.fillText('— 签文释义 —', width / 2, interpY)

      // 释义文字（自动换行）
      const interpText = data.interpretation
      const maxWidth = 600
      const lineHeight = 42
      const fontSize = 28

      ctx.fillStyle = isDark ? '#E0D8C8' : '#4A463F'
      ctx.font = `${fontSize}px "Noto Sans SC", sans-serif`

      const words = interpText.split('')
      let line = ''
      let lines: string[] = []
      let y = interpY + 60

      for (const word of words) {
        const testLine = line + word
        const metrics = ctx.measureText(testLine)
        if (metrics.width > maxWidth && line !== '') {
          lines.push(line)
          line = word
        } else {
          line = testLine
        }
      }
      if (line) lines.push(line)

      lines = lines.slice(0, 3)
      lines.forEach((l, i) => {
        ctx.fillText(l, width / 2, y + i * lineHeight)
      })
      if (interpText.length > 50) {
        ctx.fillStyle = isDark ? '#8B8373' : '#A6A29A'
        ctx.font = '22px "Noto Sans SC", sans-serif'
        ctx.fillText('... 更多内容请在 APP 中查看', width / 2, y + lines.length * lineHeight + 20)
      }
    } else {
      // 节日海报
      ctx.fillStyle = isDark ? '#F0EBE0' : '#1A1A1A'
      ctx.font = 'bold 80px "Ma Shan Zheng", "KaiTi", serif'
      ctx.fillText(data.title, width / 2, contentTop + 100)

      ctx.fillStyle = isDark ? '#C9A96E' : '#8B1A1A'
      ctx.font = '36px "Noto Serif SC", serif'
      ctx.fillText(data.subtitle, width / 2, contentTop + 170)

      // 日期
      ctx.fillStyle = isDark ? '#B8B0A0' : '#736F67'
      ctx.font = '28px "Noto Sans SC", sans-serif'
      ctx.fillText(data.lunarDate, width / 2, contentTop + 230)

      // 装饰圆
      ctx.beginPath()
      ctx.arc(width / 2, contentTop + 380, 180, 0, Math.PI * 2)
      ctx.fillStyle = isDark ? 'rgba(201,169,110,0.1)' : 'rgba(139,26,26,0.05)'
      ctx.fill()

      ctx.beginPath()
      ctx.arc(width / 2, contentTop + 380, 140, 0, Math.PI * 2)
      ctx.strokeStyle = isDark ? 'rgba(201,169,110,0.3)' : 'rgba(139,26,26,0.15)'
      ctx.lineWidth = 2
      ctx.stroke()

      // 节日字
      ctx.fillStyle = isDark ? '#C9A96E' : '#8B1A1A'
      ctx.font = 'bold 120px "Ma Shan Zheng", "KaiTi", serif'
      const festivalChar = data.title.charAt(0)
      ctx.fillText(festivalChar, width / 2, contentTop + 420)

      // 祝福语
      const descY = contentTop + 650
      const descLines = wrapText(ctx, data.description, 550)
      ctx.fillStyle = isDark ? '#E0D8C8' : '#4A463F'
      ctx.font = '30px "Noto Serif SC", serif'
      descLines.slice(0, 3).forEach((l, i) => {
        ctx.fillText(l, width / 2, descY + i * 50)
      })
    }

    // 底部信息
    const bottomY = height - 120
    ctx.beginPath()
    ctx.moveTo(150, bottomY - 40)
    ctx.lineTo(width - 150, bottomY - 40)
    ctx.strokeStyle = isDark ? 'rgba(201,169,110,0.3)' : 'rgba(139,26,26,0.15)'
    ctx.lineWidth = 1
    ctx.stroke()

    // 寺庙名
    ctx.fillStyle = isDark ? '#C9A96E' : '#8B1A1A'
    ctx.font = 'bold 30px "Noto Serif SC", serif'
    ctx.fillText(data.templeName, width / 2, bottomY)

    // 日期/二维码提示
    ctx.fillStyle = isDark ? '#8B8373' : '#A6A29A'
    ctx.font = '22px "Noto Sans SC", sans-serif'
    const dateText = data.type === 'fortune' ? data.date : '扫码下载数字道观'
    ctx.fillText(dateText, width / 2, bottomY + 45)

    // 生成图片
    const url = canvas.toDataURL('image/png')
    setDataUrl(url)
    setLoading(false)
    onGenerate?.(url)
  }, [data, resolvedTheme, onGenerate])

  function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
    const words = text.split('')
    let line = ''
    const lines: string[] = []

    for (const word of words) {
      const testLine = line + word
      const metrics = ctx.measureText(testLine)
      if (metrics.width > maxWidth && line !== '') {
        lines.push(line)
        line = word
      } else {
        line = testLine
      }
    }
    if (line) lines.push(line)
    return lines
  }

  async function handleDownload() {
    if (!dataUrl) return
    const link = document.createElement('a')
    link.download = `数字道观-${data.type === 'fortune' ? data.serialNo : data.title}.png`
    link.href = dataUrl
    link.click()
  }

  async function handleShare() {
    if (!dataUrl) return
    try {
      const blob = await (await fetch(dataUrl)).blob()
      const file = new File([blob], 'poster.png', { type: 'image/png' })
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          title: data.type === 'fortune' ? `${data.serialNo} ${data.title}` : data.title,
          text: data.type === 'fortune' ? data.interpretation : data.description,
          files: [file],
        })
      } else {
        handleDownload()
      }
    } catch {
      handleDownload()
    }
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative w-full max-w-sm overflow-hidden rounded-2xl shadow-modal">
        {loading && (
          <div className="absolute inset-0 grid place-items-center bg-cream-100">
            <div className="text-sm text-ink-400">生成海报中…</div>
          </div>
        )}
        <canvas
          ref={canvasRef}
          className="w-full h-auto"
          style={{ display: loading ? 'none' : 'block' }}
        />
      </div>
      <div className="flex gap-3">
        <button onClick={handleDownload} className="btn-primary" disabled={loading}>
          保存图片
        </button>
        <button onClick={handleShare} className="btn-secondary" disabled={loading}>
          分享
        </button>
      </div>
    </div>
  )
}
