'use client'
/**
 * 自研图标库 - 中国风 24x24
 * 全部使用 currentColor，便于按颜色控制
 */
import { SVGProps } from 'react'

type P = SVGProps<SVGSVGElement> & { size?: number }

function Base({ size = 24, children, ...rest }: P & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...rest}
    >
      {children}
    </svg>
  )
}

/** 寺庙屋檐 */
export const IconTemple = (p: P) => (
  <Base {...p}>
    <path d="M3 21h18M5 21V11l7-6 7 6v10M9 21v-6h6v6" />
    <path d="M3 11h18" />
    <path d="M12 5l-1.5-2M12 5l1.5-2" />
  </Base>
)

/** 莲花 */
export const IconLotus = (p: P) => (
  <Base {...p}>
    <path d="M12 21c-5 0-8-3-8-5 2 0 4 1 4 1s-.5-3 1-5c1 2 2 3 3 3s2-1 3-3c1.5 2 1 5 1 5s2-1 4-1c0 2-3 5-8 5z" />
    <path d="M12 13v8" />
  </Base>
)

/** 求签（签筒） */
export const IconDivination = (p: P) => (
  <Base {...p}>
    <rect x="6" y="3" width="12" height="18" rx="2" />
    <path d="M9 7v13M15 7v13" />
    <path d="M9 9l6-2M9 13l6 2M9 17l6-1" />
  </Base>
)

/** AI 灯 */
export const IconLamp = (p: P) => (
  <Base {...p}>
    <path d="M9 17h6l-1 4H10z" />
    <path d="M12 17V8" />
    <path d="M8 8c0-3 2-5 4-5s4 2 4 5" />
    <path d="M10 8c0-2 1-3 2-3s2 1 2 3" />
  </Base>
)

/** 扫码 */
export const IconScan = (p: P) => (
  <Base {...p}>
    <path d="M3 7V5a2 2 0 012-2h2M17 3h2a2 2 0 012 2v2M21 17v2a2 2 0 01-2 2h-2M7 21H5a2 2 0 01-2-2v-2" />
    <path d="M3 12h18" />
  </Base>
)

/** 我 */
export const IconUser = (p: P) => (
  <Base {...p}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c1-4 4-6 8-6s7 2 8 6" />
  </Base>
)

/** 首页 - 钟 */
export const IconHome = (p: P) => (
  <Base {...p}>
    <path d="M3 11l9-8 9 8" />
    <path d="M5 10v10h14V10" />
    <path d="M10 14a2 2 0 104 0" />
  </Base>
)

/** 心愿 */
export const IconHeart = (p: P) => (
  <Base {...p}>
    <path d="M12 20s-7-4.5-7-10a4 4 0 017-2.5A4 4 0 0119 10c0 5.5-7 10-7 10z" />
  </Base>
)

/** 日历 */
export const IconCalendar = (p: P) => (
  <Base {...p}>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M3 9h18M8 3v4M16 3v4" />
  </Base>
)

/** 长明灯 */
export const IconLongevity = (p: P) => (
  <Base {...p}>
    <path d="M12 3c2 3 3 5 3 7a3 3 0 11-6 0c0-2 1-4 3-7z" />
    <path d="M8 14h8l-1 7H9l-1-7z" />
    <path d="M12 3v18" strokeDasharray="2 2" opacity="0.3" />
  </Base>
)

/** 抄经 */
export const IconScripture = (p: P) => (
  <Base {...p}>
    <path d="M4 4h12a4 4 0 014 4v12H8a4 4 0 01-4-4V4z" />
    <path d="M8 9h8M8 13h8M8 17h5" />
  </Base>
)

/** 钟 */
export const IconBell = (p: P) => (
  <Base {...p}>
    <path d="M6 16V11a6 6 0 1112 0v5l2 2H4l2-2z" />
    <path d="M10 20a2 2 0 004 0" />
  </Base>
)

/** 箭头 */
export const IconArrowRight = (p: P) => (
  <Base {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Base>
)
export const IconChevronRight = (p: P) => (
  <Base {...p}><path d="M9 6l6 6-6 6" /></Base>
)
export const IconChevronLeft = (p: P) => (
  <Base {...p}><path d="M15 6l-6 6 6 6" /></Base>
)

/** 搜索 */
export const IconSearch = (p: P) => (
  <Base {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="M16 16l5 5" />
  </Base>
)

/** 定位 */
export const IconLocation = (p: P) => (
  <Base {...p}>
    <path d="M12 22s7-7 7-12a7 7 0 10-14 0c0 5 7 12 7 12z" />
    <circle cx="12" cy="10" r="2.5" />
  </Base>
)

/** 关闭 */
export const IconClose = (p: P) => (
  <Base {...p}><path d="M6 6l12 12M18 6L6 18" /></Base>
)

/** 分享 */
export const IconShare = (p: P) => (
  <Base {...p}>
    <circle cx="6" cy="12" r="2.5" />
    <circle cx="18" cy="6" r="2.5" />
    <circle cx="18" cy="18" r="2.5" />
    <path d="M8.5 11l7-4M8.5 13l7 4" />
  </Base>
)

/** 收藏 */
export const IconStar = (p: P) => (
  <Base {...p}>
    <path d="M12 3l2.7 5.5 6 .9-4.4 4.3 1 6L12 16.9 6.7 19.7l1-6L3.4 9.4l6-.9z" />
  </Base>
)

/** 支付 */
export const IconCoin = (p: P) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M9 9h4a2 2 0 010 4H9v2M9 13h5a2 2 0 010 4H9" />
  </Base>
)

/** 声音 */
export const IconVolume = (p: P) => (
  <Base {...p}>
    <path d="M5 9h3l5-4v14l-5-4H5z" />
    <path d="M16 8a5 5 0 010 8M19 5a8 8 0 010 14" />
  </Base>
)

/** 老年人 */
export const IconElder = (p: P) => (
  <Base {...p}>
    <circle cx="12" cy="5" r="2" />
    <path d="M12 7v6" />
    <path d="M9 10h6" />
    <path d="M9 13l-2 8M15 13l2 8" />
  </Base>
)

/** 检查 */
export const IconCheck = (p: P) => (
  <Base {...p}><path d="M5 12l5 5 9-11" /></Base>
)

/** + / - */
export const IconPlus = (p: P) => (
  <Base {...p}><path d="M12 5v14M5 12h14" /></Base>
)
export const IconMinus = (p: P) => (
  <Base {...p}><path d="M5 12h14" /></Base>
)
