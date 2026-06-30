'use client'
/**
 * 长辈模式 Context（用于第 5 步）
 * 这里先创建好
 */
import { createContext, useCallback, useContext, useEffect, useState } from 'react'

type Ctx = {
  elderly: boolean
  toggle: () => void
  set: (v: boolean) => void
}

const ElderModeContext = createContext<Ctx | null>(null)

export function ElderModeProvider({ children }: { children: React.ReactNode }) {
  const [elderly, setElderly] = useState(false)

  useEffect(() => {
    const v = localStorage.getItem('elder-mode')
    if (v === '1') {
      setElderly(true)
      document.documentElement.classList.add('elderly')
    }
  }, [])

  const set = useCallback((v: boolean) => {
    setElderly(v)
    if (v) {
      document.documentElement.classList.add('elderly')
      localStorage.setItem('elder-mode', '1')
    } else {
      document.documentElement.classList.remove('elderly')
      localStorage.setItem('elder-mode', '0')
    }
  }, [])

  const toggle = useCallback(() => set(!elderly), [elderly, set])

  return (
    <ElderModeContext.Provider value={{ elderly, toggle, set }}>
      {children}
    </ElderModeContext.Provider>
  )
}

export function useElderMode() {
  const ctx = useContext(ElderModeContext)
  if (!ctx) throw new Error('useElderMode must be used within ElderModeProvider')
  return ctx
}
