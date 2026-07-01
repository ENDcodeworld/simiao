'use client'
/**
 * 扫码入口 - 拍照/选图识别签诗 / 宫观导览码
 * 真实实现：调起摄像头 / 相册 → ML Kit / 视觉模型识别
 */
import { useEffect, useRef, useState } from 'react'
import { AppShell } from '@/components/AppShell'
import { IconScan } from '@/components/Icons'

export default function ScanPage() {
  const [mode, setMode] = useState<'camera' | 'album' | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  async function openCamera() {
    setMode('camera')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.play()
      }
    } catch {
      setMode(null)
      alert('无法访问摄像头，请使用"相册识别"或检查权限')
    }
  }

  function closeCamera() {
    if (videoRef.current?.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks()
      tracks.forEach((t) => t.stop())
    }
    setMode(null)
  }

  useEffect(() => closeCamera, [])

  return (
    <AppShell title="扫码" showBack>
      <main className="container-page">
        {mode === 'camera' ? (
          <section className="paper mt-3 overflow-hidden p-0">
            <video
              ref={videoRef}
              className="aspect-[3/4] w-full bg-ink-800 object-cover"
              playsInline
            />
            <div className="p-3">
              <p className="text-2xs text-ink-500">对准宫观二维码 / 签诗条即可识别</p>
              <div className="mt-2 flex gap-2">
                <button onClick={closeCamera} className="btn-ghost flex-1">取消</button>
                <button
                  onClick={() => alert('已识别（演示）')}
                  className="btn-primary flex-1"
                >
                  识别
                </button>
              </div>
            </div>
          </section>
        ) : (
          <>
            <section className="paper relative mt-3 overflow-hidden p-8 text-center">
              <div className="absolute inset-0 bg-ink-gradient" />
              <div className="relative">
                <div className="mx-auto grid h-24 w-24 place-items-center rounded-2xl bg-temple-50 text-temple-700 animate-breath">
                  <IconScan size={48} />
                </div>
                <h1 className="mt-3 font-serif text-lg text-ink-700">扫码 / 识图</h1>
                <p className="mt-1 text-2xs text-ink-500">
                  对准宫观导览码或签诗条，AI 自动识别内容
                </p>
              </div>
            </section>

            <section className="paper mt-3 p-3">
              <button
                onClick={openCamera}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3 transition hover:bg-cream-50"
              >
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-temple-600 text-white">
                  <IconScan size={20} />
                </span>
                <div className="flex-1 text-left">
                  <div className="text-sm font-medium text-ink-700">拍照识别</div>
                  <div className="text-2xs text-ink-400">调起摄像头识别二维码或签诗</div>
                </div>
              </button>
              <button
                onClick={() => fileRef.current?.click()}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3 transition hover:bg-cream-50"
              >
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-gold-200 text-temple-700">
                  🖼
                </span>
                <div className="flex-1 text-left">
                  <div className="text-sm font-medium text-ink-700">相册识别</div>
                  <div className="text-2xs text-ink-400">从相册选择图片</div>
                </div>
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={() => alert('已识别（演示）')}
              />
            </section>

            <section className="paper mt-3 p-4">
              <h3 className="text-sm font-medium text-ink-700">可以扫什么？</h3>
              <ul className="mt-2 space-y-1.5 text-2xs text-ink-500">
                <li>• 寺庙内放置的导览二维码</li>
                <li>• 签诗条上的编号</li>
                <li>• 殿宇匾额（识别后展示典故）</li>
              </ul>
            </section>

            <p className="mt-4 text-center text-2xs text-ink-400">
              识别结果仅作文化介绍，不构成任何决策建议。
            </p>
          </>
        )}
      </main>
    </AppShell>
  )
}
