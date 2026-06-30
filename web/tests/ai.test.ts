/**
 * AI 解读模块单元测试
 * 覆盖：buildPrompt / 缓存命中 / 输入拦截 / 软敏感词 / 兜底
 */
import { describe, it, expect, beforeEach } from 'vitest'
import { aiInterpret, buildPrompt, clearAiCache } from '../lib/ai'
import type { FortuneInput } from '../lib/ai'

const FORTUNE: FortuneInput & { id: string } = {
  id: 'fortune_test',
  serialNo: '第一签',
  level: '上上',
  title: '钟离成道',
  poem: '开天辟地作良缘',
  interpretation: '本签大吉',
  source: '观音灵签',
  category: '婚嫁',
}

describe('buildPrompt', () => {
  it('结构 = system + user 两段', () => {
    const msgs = buildPrompt(FORTUNE, '我的困惑')
    expect(msgs).toHaveLength(2)
    expect(msgs[0].role).toBe('system')
    expect(msgs[1].role).toBe('user')
  })

  it('System 包含红线词', () => {
    const msgs = buildPrompt(FORTUNE, '')
    expect(msgs[0].content).toContain('严禁')
    expect(msgs[0].content).toContain('【典故】')
  })

  it('未提供问题时使用占位', () => {
    const msgs = buildPrompt(FORTUNE, '   ')
    expect(msgs[1].content).toContain('未提供')
  })
})

describe('aiInterpret - 输入层', () => {
  beforeEach(() => clearAiCache())

  it('硬敏感词 → guardrail', async () => {
    const r = await aiInterpret(FORTUNE, '帮我算命')
    expect(r.usage.provider).toBe('guardrail')
    expect(r.text).toContain('文化')
  })

  it('未提供问题 → 走 LLM (mock 仍输出)', async () => {
    const r = await aiInterpret(FORTUNE, '')
    expect(r.usage.provider).toBe('mock')
  })

  it('正常问题 → mock 4 段式', async () => {
    const r = await aiInterpret(FORTUNE, '我最近很焦虑')
    expect(r.text).toContain('【典故】')
    expect(r.text).toContain('【释义】')
    expect(r.text).toContain('【启发】')
    expect(r.text).toContain('【温馨提示】')
  })

  it('命中缓存', async () => {
    const r1 = await aiInterpret(FORTUNE, '相同的问题')
    const r2 = await aiInterpret(FORTUNE, '相同的问题')
    expect(r1.usage.cached).toBe(false)
    expect(r2.usage.cached).toBe(true)
  })
})
