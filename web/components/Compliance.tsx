'use client'
/**
 * 合规提示 Banner / 敏感词提示 / 引导词
 */
import clsx from 'clsx'
import { useState } from 'react'

export function ComplianceBanner({ className }: { className?: string }) {
  return (
    <div
      className={clsx(
        'flex items-start gap-2 rounded-xl border border-gold-200 bg-gold-50/70 px-3 py-2.5 text-xs leading-relaxed text-ink-500',
        className
      )}
    >
      <span className="mt-0.5 text-gold-500">✦</span>
      <span>
        本平台为<strong className="text-ink-700">传统文化展示与便民服务</strong>，不提供算命、占卜、预测等服务。
      </span>
    </div>
  )
}

export function SensitiveHint({ msg, className }: { msg?: string | null; className?: string }) {
  if (!msg) return null
  return (
    <div
      className={clsx(
        'mt-2 flex items-start gap-1.5 rounded-lg border border-temple-200 bg-temple-50 px-3 py-2 text-xs text-temple-700',
        className
      )}
    >
      <span>⚠</span>
      <span>{msg}</span>
    </div>
  )
}

export function ForbiddenWordsHint() {
  const [open, setOpen] = useState(false)
  return (
    <div className="mt-1 text-2xs text-ink-400">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="hover:text-temple-700 underline-offset-2 hover:underline"
      >
        {open ? '收起' : '哪些内容不能问？'}
      </button>
      {open && (
        <p className="mt-1 rounded-lg border border-line bg-paper p-2.5 text-2xs leading-relaxed text-ink-500">
          为遵守法律法规与平台定位，小铉不回答算命、占卜、吉凶预测、转运化解、斩桃花、驱邪避祸、灵异神迹等相关问题。遇到此类问题，小铉会引导您阅读典籍或与身边人交流。
        </p>
      )}
    </div>
  )
}

/** 法印样式的「道」字符号 */
export function ZenMark({ size = 14, className }: { size?: number; className?: string }) {
  return (
    <span
      className={clsx(
        'inline-grid place-items-center font-serif font-bold text-temple-700',
        className
      )}
      style={{ fontSize: size, lineHeight: 1, width: size * 1.1, height: size * 1.1 }}
    >
      道
    </span>
  )
}
