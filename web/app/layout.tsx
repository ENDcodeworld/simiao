import './globals.css'
import { ElderModeProvider } from '@/components/ElderModeContext'
import { ThemeProvider } from '@/components/ThemeContext'
import { Toaster } from '@/components/Toaster'

export const metadata = {
  title: '数字寺庙 · 传统文化便民平台',
  description:
    '数字寺庙面向寺庙、宫观等传统文化机构，提供签文文化展示、AI 文化解读、在线供奉、寺庙导览、法会日历等便民服务。',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var t = localStorage.getItem('theme');
                  if (t === 'dark' || (!t && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                    document.documentElement.classList.add('dark');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
        {/* 字体回退：先尝试 Google Fonts（CDN），失败时回退到系统字体栈 */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400;500;600;700&family=Noto+Sans+SC:wght@300;400;500;600&family=Ma+Shan+Zheng&display=swap"
        />
      </head>
      <body>
        <ThemeProvider>
          <ElderModeProvider>
            {children}
            <Toaster />
          </ElderModeProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
