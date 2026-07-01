'use client'

import { useTheme } from './ThemeContext'

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme()

  const cycleTheme = () => {
    if (theme === 'light') setTheme('dark')
    else if (theme === 'dark') setTheme('system')
    else setTheme('light')
  }

  const icon = theme === 'system'
    ? (resolvedTheme === 'dark' ? '🌙' : '☀️')
    : theme === 'dark' ? '🌙' : '☀️'

  const label = theme === 'system' ? '跟随系统' : theme === 'dark' ? '深色模式' : '浅色模式'

  return (
    <button
      onClick={cycleTheme}
      title={label}
      className="grid h-9 w-9 place-items-center rounded-full border border-temple-600/20 bg-white/80 text-base shadow-sm transition hover:bg-temple-50 dark:border-temple-400/20 dark:bg-ink-700/80 dark:hover:bg-ink-600"
      aria-label="切换主题"
    >
      {icon}
    </button>
  )
}
