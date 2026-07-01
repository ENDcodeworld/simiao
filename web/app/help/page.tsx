'use client'

import { useState, useRef, useEffect } from 'react'
import { AppShell } from '@/components/AppShell'
import { searchFAQ, FAQ_LIST, type FAQItem } from '@/lib/faq'
import { VoiceReader } from '@/components/VoiceReader'

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  faqMatch?: FAQItem
}

export default function HelpPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        '您好！我是数字道观的智能客服青玄 🙏\n\n我可以为您解答以下问题：\n• 平台功能介绍\n• 签文文化说明\n• 敬香祈福相关\n• 道教文化常识\n• 使用操作帮助\n• 隐私安全问题\n\n请输入您的问题，或从下方常见问题中选择。',
    },
  ])
  const [input, setInput] = useState('')
  const [showFAQ, setShowFAQ] = useState(true)
  const [matchedFAQs, setMatchedFAQs] = useState<FAQItem[]>(FAQ_LIST.slice(0, 6))
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = (text?: string) => {
    const question = (text || input).trim()
    if (!question) return

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: question,
    }

    const results = searchFAQ(question)
    let answer = ''
    let faqMatch: FAQItem | undefined

    if (results.length > 0) {
      faqMatch = results[0]
      answer = results[0].answer
      if (results.length > 1) {
        answer += `\n\n您可能还想了解：\n${results
          .slice(1, 4)
          .map((r, i) => `${i + 1}. ${r.question}`)
          .join('\n')}`
      }
    } else {
      answer =
        '抱歉，我暂时无法回答这个问题。\n\n您可以尝试换一种问法，或者查看以下常见问题分类：\n• 平台介绍\n• 合规说明\n• 敬香祈福\n• 文化常识\n• 使用帮助\n• 支付相关\n• 隐私安全\n\n如需人工客服，请拨打服务热线：400-XXX-XXXX（工作日 9:00-18:00）'
    }

    const botMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: answer,
      faqMatch,
    }

    setMessages((prev) => [...prev, userMsg, botMsg])
    setInput('')
    setShowFAQ(false)
  }

  const handleFAQClick = (item: FAQItem) => {
    handleSend(item.question)
  }

  const categories = Array.from(new Set(FAQ_LIST.map((f) => f.category)))

  return (
    <AppShell title="帮助中心">
      <div className="container-page">
        {/* 顶部搜索 */}
        <div className="mb-4">
          <div className="relative">
            <input
              type="text"
              value={input}
              onChange={(e) => {
                setInput(e.target.value)
                setMatchedFAQs(searchFAQ(e.target.value))
              }}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="输入您的问题，例如：如何抽签？"
              className="input pl-10 pr-20"
            />
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400">
              🔍
            </span>
            <button
              onClick={() => handleSend()}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-temple-600 px-4 py-1.5 text-xs text-white"
            >
              提问
            </button>
          </div>
        </div>

        {/* 对话区域 */}
        {!showFAQ && (
          <div className="paper mb-4 max-h-[50vh] overflow-y-auto p-4">
            <div className="space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                      msg.role === 'user'
                        ? 'bg-temple-600 text-white rounded-br-md'
                        : 'bg-cream-100 text-ink-700 dark:bg-ink-600 dark:text-ink-200 rounded-bl-md'
                    }`}
                  >
                    {msg.content}
                    {msg.role === 'assistant' && (
                      <div className="mt-2 flex gap-2">
                        <VoiceReader text={msg.content} />
                      </div>
                    )}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          </div>
        )}

        {/* 常见问题 */}
        <div className="paper p-4">
          <h3 className="mb-3 font-serif text-base font-semibold text-ink-700 dark:text-ink-100">
            {showFAQ ? '常见问题' : '更多问题'}
          </h3>

          {/* 分类标签 */}
          <div className="mb-4 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  const filtered = FAQ_LIST.filter((f) => f.category === cat).slice(0, 6)
                  setMatchedFAQs(filtered)
                }}
                className="chip cursor-pointer hover:bg-gold-200 transition dark:hover:bg-temple-900"
              >
                {cat}
              </button>
            ))}
          </div>

          {/* FAQ 列表 */}
          <ul className="space-y-2">
            {matchedFAQs.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => handleFAQClick(item)}
                  className="w-full rounded-xl bg-cream-50 p-3 text-left transition hover:bg-cream-100 dark:bg-ink-600/50 dark:hover:bg-ink-600"
                >
                  <div className="flex items-start gap-2">
                    <span className="text-temple-600 dark:text-temple-400">Q:</span>
                    <span className="flex-1 text-sm text-ink-700 dark:text-ink-200">
                      {item.question}
                    </span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* 人工客服 */}
        <div className="mt-4 paper p-4 text-center">
          <div className="text-sm text-ink-600 dark:text-ink-300">
            没找到答案？
          </div>
          <div className="mt-1 text-2xs text-ink-400">
            工作时间：周一至周日 9:00 - 18:00
          </div>
          <button className="btn-secondary mt-3">
            联系人工客服
          </button>
        </div>

        {/* 合规提示 */}
        <div className="mt-6 text-center text-2xs text-ink-400">
          本平台仅供文化传播用途，不涉及任何封建迷信
        </div>
      </div>
    </AppShell>
  )
}
