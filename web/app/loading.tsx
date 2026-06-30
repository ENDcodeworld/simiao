'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'

export default function Loading() {
  const pathname = usePathname()
  const [showSkeleton, setShowSkeleton] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setShowSkeleton(true), 100)
    return () => clearTimeout(timer)
  }, [pathname])

  if (!showSkeleton) return null

  return (
    <div className="space-y-4 p-4">
      <div className="h-8 w-1/3 animate-pulse rounded-lg bg-cream-200" />
      <div className="h-4 w-2/3 animate-pulse rounded bg-cream-200" />
      <div className="mt-6 grid gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="paper p-4">
            <div className="flex gap-3">
              <div className="h-16 w-16 animate-pulse rounded-xl bg-cream-200" />
              <div className="flex-1 space-y-2">
                <div className="h-5 w-1/2 animate-pulse rounded bg-cream-200" />
                <div className="h-4 w-3/4 animate-pulse rounded bg-cream-200" />
                <div className="h-4 w-1/3 animate-pulse rounded bg-cream-200" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
