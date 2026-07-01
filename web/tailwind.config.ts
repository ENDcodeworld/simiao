import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // 主色 - 玄青（道教正色）
        xuan: {
          50:  '#F0F4F8',
          100: '#DCE5F0',
          200: '#B8C8DE',
          300: '#8FA6C6',
          400: '#6B86AD',
          500: '#4A6A90',
          600: '#2D4A6B',  // 主色 - 玄青
          700: '#1F3750',
          800: '#152738',
          900: '#0C1923',
        },
        // 主色别名 - 兼容旧代码
        temple: {
          50:  '#F0F4F8',
          100: '#DCE5F0',
          200: '#B8C8DE',
          300: '#8FA6C6',
          400: '#6B86AD',
          500: '#4A6A90',
          600: '#2D4A6B',
          700: '#1F3750',
          800: '#152738',
          900: '#0C1923',
        },
        // 辅色 - 紫金
        purple: {
          50:  '#F8F0FC',
          100: '#EBD8F5',
          200: '#D4B1E8',
          300: '#B885D6',
          400: '#9C5CC0',
          500: '#7C3AA0',
          600: '#5E2578',  // 紫气东来
          700: '#47195B',
          800: '#331042',
          900: '#1F0829',
        },
        // 辅色 - 金
        gold: {
          50:  '#FAF6EC',
          100: '#F2E8C9',
          200: '#E5D39B',
          300: '#D6BB6D',
          400: '#C9A96E',
          500: '#A88B4F',
          600: '#856B36',
          700: '#624E22',
          800: '#403214',
          900: '#231A07',
        },
        // 背景 - 月白
        cream: {
          50:  '#FDFBF7',
          100: '#F8F4EC',
          200: '#EFE6D5',
          300: '#E0D4B9',
        },
        // 中性 - 墨色
        ink: {
          50:  '#F5F4F1',
          100: '#E8E6E1',
          200: '#C9C6BF',
          300: '#A6A29A',
          400: '#736F67',
          500: '#4A463F',
          600: '#2D2A26',
          700: '#1A1A1A',
          800: '#121110',
          900: '#0A0908',
        },
        paper: '#FFFCF5',
        line:  '#E8DFD0',
      },
      fontFamily: {
        // 思源宋体
        serif:  ['var(--font-serif)', '"Noto Serif SC"', '"Source Han Serif SC"', 'Songti SC', 'serif'],
        // 思源黑体
        sans:   ['var(--font-sans)', '"Noto Sans SC"', '"PingFang SC"', 'system-ui', 'sans-serif'],
        // 楷体
        kai:    ['var(--font-kai)', '"Ma Shan Zheng"', '"KaiTi"', 'STKaiti', 'serif'],
        // 篆体（数字印章等）
        seal:   ['"Liu Jian Mao Cao"', 'cursive'],
      },
      fontSize: {
        '2xs': ['11px', '14px'],
        '3xs': ['10px', '12px'],
      },
      boxShadow: {
        // 立体卡片
        card:    '0 1px 2px rgba(26,26,26,0.04), 0 4px 12px rgba(139,26,26,0.06)',
        'card-hover': '0 2px 4px rgba(26,26,26,0.06), 0 8px 24px rgba(139,26,26,0.10)',
        // 红印章
        seal:    '0 0 0 1px #8B1A1A inset, 0 2px 8px rgba(139,26,26,0.20)',
        // 长明灯微光
        lamp:    '0 0 24px rgba(201,169,110,0.5), 0 0 60px rgba(201,169,110,0.3)',
        // 漂浮
        float:   '0 8px 32px rgba(139,26,26,0.12)',
        // 弹层
        modal:   '0 12px 48px rgba(0,0,0,0.16)',
        // 内描边
        'gold-inset': 'inset 0 0 0 1px rgba(201,169,110,0.3)',
      },
      borderRadius: {
        'xl2': '20px',
        'xl3': '28px',
      },
      keyframes: {
        'fade-in': {
          '0%':   { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-up': {
          '0%':   { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'breath': {
          '0%, 100%': { opacity: '0.85', transform: 'scale(1)' },
          '50%':      { opacity: '1',    transform: 'scale(1.04)' },
        },
        'lamp': {
          '0%, 100%': { opacity: '0.6', boxShadow: '0 0 12px rgba(255,200,100,0.4)' },
          '50%':      { opacity: '1',   boxShadow: '0 0 36px rgba(255,200,100,0.9), 0 0 80px rgba(255,160,80,0.4)' },
        },
        'shake': {
          '0%, 100%':     { transform: 'rotate(0)' },
          '20%, 60%':     { transform: 'rotate(-12deg)' },
          '40%, 80%':     { transform: 'rotate(12deg)' },
        },
        'shake-hard': {
          '0%, 100%':     { transform: 'translate(0,0) rotate(0)' },
          '10%':  { transform: 'translate(-6px,-2px) rotate(-3deg)' },
          '30%':  { transform: 'translate(7px,3px) rotate(4deg)' },
          '50%':  { transform: 'translate(-5px,4px) rotate(-2deg)' },
          '70%':  { transform: 'translate(6px,-3px) rotate(3deg)' },
          '90%':  { transform: 'translate(-3px,2px) rotate(-1deg)' },
        },
        'swing': {
          '0%, 100%': { transform: 'rotate(-3deg)' },
          '50%':      { transform: 'rotate(3deg)' },
        },
        'glow-pulse': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(201,169,110,0.4)' },
          '50%':      { boxShadow: '0 0 0 12px rgba(201,169,110,0)' },
        },
        'ink-spread': {
          '0%':   { opacity: '0', transform: 'scale(0.5)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'scroll-text': {
          '0%':   { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(-100%)' },
        },
        'spin-slow': {
          '0%':   { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        'countdown': {
          '0%':   { transform: 'scale(1.4)', opacity: '0' },
          '20%':  { transform: 'scale(1)', opacity: '1' },
          '80%':  { transform: 'scale(1)', opacity: '1' },
          '100%': { transform: 'scale(0.6)', opacity: '0' },
        },
        'typewriter-cursor': {
          '0%, 50%': { opacity: '1' },
          '51%, 100%': { opacity: '0' },
        },
      },
      animation: {
        'fade-in':    'fade-in 0.4s ease-out',
        'slide-up':   'slide-up 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        'breath':     'breath 3.5s ease-in-out infinite',
        'lamp':       'lamp 2.4s ease-in-out infinite',
        'shake':      'shake 0.5s ease-in-out 2',
        'shake-hard': 'shake-hard 1.2s ease-in-out',
        'swing':      'swing 2.5s ease-in-out infinite',
        'glow':       'glow-pulse 2s ease-in-out infinite',
        'ink':        'ink-spread 0.6s ease-out',
        'spin-slow':  'spin-slow 30s linear infinite',
        'countdown':  'countdown 1s ease-out',
      },
      backgroundImage: {
        'paper-texture':
          "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' seed='3'/><feColorMatrix values='0 0 0 0 0.78 0 0 0 0 0.66 0 0 0 0 0.43 0 0 0 0.06 0'/></filter><rect width='200' height='200' filter='url(%23n)'/></svg>\")",
        'gold-gradient':
          'linear-gradient(135deg, #C9A96E 0%, #A88B4F 50%, #C9A96E 100%)',
        'red-gradient':
          'linear-gradient(135deg, #A84545 0%, #6F1414 100%)',
        'ink-gradient':
          'radial-gradient(circle at top, rgba(139,26,26,0.06) 0%, transparent 60%)',
      },
    },
  },
  plugins: [],
}
export default config
