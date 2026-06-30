'use client'
/**
 * 语音朗读 —— 基于 Web Speech API
 * 中文优先使用 zh-CN
 */
import { useEffect, useState, useCallback } from 'react'
import { IconVolume } from './Icons'

export function VoiceReader({ text, className = '' }: { text: string; className?: string }) {
  const [supported, setSupported] = useState(true)
  const [speaking, setSpeaking] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSupported(false)
    }
  }, [])

  const speak = useCallback(() => {
    if (!supported) return
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'zh-CN'
    u.rate = 0.95
    u.pitch = 1
    u.onstart = () => setSpeaking(true)
    u.onend = () => setSpeaking(false)
    u.onerror = () => setSpeaking(false)
    window.speechSynthesis.speak(u)
  }, [text, supported])

  const stop = useCallback(() => {
    window.speechSynthesis.cancel()
    setSpeaking(false)
  }, [])

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined') {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  if (!supported) return null

  return (
    <button
      onClick={speaking ? stop : speak}
      className={
        'inline-flex h-9 w-9 items-center justify-center rounded-full text-temple-700 transition ' +
        (speaking ? 'bg-temple-100 animate-pulse' : 'bg-cream-200 hover:bg-temple-50') +
        ' ' + className
      }
      title={speaking ? '停止朗读' : '朗读'}
      aria-label={speaking ? '停止朗读' : '朗读'}
    >
      <IconVolume size={16} />
    </button>
  )
}
