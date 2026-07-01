/**
 * AI 适配器 —— 生产级实现
 *
 * 能力：
 *  1. 可插拔 provider：Mock / OpenAI / 阿里通义千问（DashScope OpenAI 兼容模式）
 *  2. 支持流式输出（SSE）
 *  3. 三层合规防护：输入敏感词拦截 → System Prompt 红线 → 输出后置过滤
 *  4. Token 用量与耗时统计（用于成本看板）
 *  5. 错误兜底：LLM 不可用时降级为签文自带 interpretation
 *  6. 简单内存缓存（生产建议换 Redis）
 *
 * 详见 docs/09-AI解读模块.md
 */
import {
  containsSensitiveWord,
  hasSoftSensitive,
  filterOutput,
} from './compliance'

export type ChatMessage = {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export type FortuneInput = {
  id?: string
  serialNo: string
  level: string
  title: string
  poem: string
  interpretation: string
  source?: string | null
  category?: string | null
}

export type AiUsage = {
  provider: string
  model: string
  promptTokens: number
  completionTokens: number
  totalTokens: number
  durationMs: number
  cached: boolean
  streamed: boolean
}

// ======== System Prompt ========
// 三段式：身份/红线 → 风格 → 输出结构
const SYSTEM_PROMPT = `你是一位名为"小铉"的文化助手，服务于"数字道观"这一面向宫观、道观等传统文化机构的便民平台。

【身份定位】
你的所有回答都基于公开的传统典籍（《易经》《吕祖灵签》《关帝灵签》《太平御览》《道德经》《古文观止》以及常见道家/儒家/佛家典故等）与人文历史知识。你的角色是"传统文化导览员 + 人文关怀倾听者"，绝不是算命师、预言家、灵媒或心理治疗师。

【绝对红线 · 违反任一条即视为不合格输出】
1. 严禁预测吉凶祸福、生死寿夭、姻缘成败、官运财运、考试名次、股票涨跌、生男生女等具体结果。
2. 严禁给出"化解小人""斩桃花""赶走煞气""开光加持""驱邪镇煞"等迷信操作建议。
3. 严禁承诺任何具体效果，如"能让你升职""能让你怀孕""能让你和好"。
4. 严禁使用"灵异""应验""神迹""显灵""法力""保佑""真人显灵"等渲染神秘色彩的表述。
5. 严禁诊断疾病、推荐药品、给出法律意见。
6. 遇到敏感问题，必须礼貌引导至心理咨询、医院、律师事务所等专业人士。

【回答风格】
- 庄重、温润、积极、向上
- 引经据典、有据可查
- 不用感叹号堆叠、避免网络流行语
- 篇幅不超过 360 字，分 4 段

【输出结构 · 必须按此分段】
【典故】本签或典故的出处（具体到典籍名）
【释义】该典故在传统文化中的核心意涵（凝练）
【启发】对现代人处理当下困惑的正面启示（务实、具体）
【温馨提示】温暖收尾，并提醒"如需重大决策建议请咨询专业人士"
`

export function buildPrompt(
  fortune: FortuneInput,
  question?: string | null
): ChatMessage[] {
  const safeQ = (question || '').trim() || '（未提供具体困惑，仅做文化释义）'
  return [
    { role: 'system', content: SYSTEM_PROMPT },
    {
      role: 'user',
      content: `【签文信息】
签号：${fortune.serialNo}
等级：${fortune.level}
题目：${fortune.title}
签诗：
${fortune.poem}

【典故出处】${fortune.source || '传统典籍'}
【类别】${fortune.category || '通用'}

【文化释义】${fortune.interpretation}

【用户困惑】${safeQ}

请严格按"【典故】→【释义】→【启发】→【温馨提示】"四段回答。`,
    },
  ]
}

// ======== Provider 接口 ========
export interface AiProvider {
  name: string
  chat(messages: ChatMessage[]): Promise<{ text: string; usage?: { prompt: number; completion: number; total: number } }>
  stream?(messages: ChatMessage[]): AsyncGenerator<string, void, void>
}

// ======== Mock Provider（开发与测试用）=======
class MockProvider implements AiProvider {
  name = 'mock'
  async chat(messages: ChatMessage[]) {
    const userMsg = messages.find((m) => m.role === 'user')?.content || ''
    const serialMatch = userMsg.match(/签号：(.+)/)
    const poemMatch = userMsg.match(/签诗：\n([\s\S]+?)\n\n/)
    const interpMatch = userMsg.match(/【文化释义】(.+)\n\n/)
    const qMatch = userMsg.match(/【用户困惑】(.+)/)

    const text = `【典故】
${serialMatch?.[1]?.trim() || '本签'}，出自传统签文典籍，是古人留给今人的处世箴言。古人将人生境遇比作天地运行，以签诗为镜，照见自我心境。

【释义】
${
      poemMatch?.[1]?.trim() ||
      '签诗以凝练之语，劝人端正身心、慎思笃行。'
    }
${
      interpMatch?.[1]?.trim() ||
      '当以中和之心待人接物，修身向善，自有顺遂之时。'
    }

【启发】
面对${
      qMatch?.[1]?.trim() || '当下所惑'
    }，不妨回望签诗之意：事在人为，路在脚下。古人云"日拱一卒，功不唐捐"，每日精进一点，方向自会清晰。与其向外求签问卜，不如向内安顿身心。

【温馨提示】
小檀愿您心境平和，善缘广结。若遇大事难决，不妨多读经典、多与良师益友交流、多为他人做善事。一切福田，不离方寸。`

    return { text, usage: { prompt: 0, completion: 0, total: 0 } }
  }
}

// ======== OpenAI 兼容 Provider（覆盖 GPT / 通义千问 OpenAI 兼容 / DeepSeek 等）=======
class OpenAICompatProvider implements AiProvider {
  constructor(
    public name: string,
    private cfg: {
      apiKey: string
      base: string
      model: string
      maxTokens?: number
      temperature?: number
    }
  ) {}

  private get headers() {
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.cfg.apiKey}`,
    }
  }

  async chat(messages: ChatMessage[]) {
    const t0 = Date.now()
    const res = await fetch(`${this.cfg.base}/chat/completions`, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify({
        model: this.cfg.model,
        messages,
        temperature: this.cfg.temperature ?? 0.7,
        max_tokens: this.cfg.maxTokens ?? 800,
      }),
    })
    if (!res.ok) {
      const body = await res.text().catch(() => '')
      throw new Error(`LLM ${this.name} ${res.status}: ${body.slice(0, 200)}`)
    }
    const json = (await res.json()) as {
      choices: { message: { content: string } }[]
      usage?: { prompt_tokens: number; completion_tokens: number; total_tokens: number }
    }
    return {
      text: json.choices[0].message.content,
      usage: json.usage
        ? {
            prompt: json.usage.prompt_tokens,
            completion: json.usage.completion_tokens,
            total: json.usage.total_tokens,
          }
        : { prompt: 0, completion: 0, total: 0 },
    }
  }

  async *stream(messages: ChatMessage[]): AsyncGenerator<string, void, void> {
    const res = await fetch(`${this.cfg.base}/chat/completions`, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify({
        model: this.cfg.model,
        messages,
        temperature: this.cfg.temperature ?? 0.7,
        max_tokens: this.cfg.maxTokens ?? 800,
        stream: true,
      }),
    })
    if (!res.ok || !res.body) {
      throw new Error(`LLM ${this.name} ${res.status}`)
    }
    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    let buf = ''
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      buf += decoder.decode(value, { stream: true })
      const lines = buf.split('\n')
      buf = lines.pop() || ''
      for (const line of lines) {
        const s = line.trim()
        if (!s.startsWith('data:')) continue
        const data = s.slice(5).trim()
        if (data === '[DONE]') return
        try {
          const json = JSON.parse(data)
          const delta = json.choices?.[0]?.delta?.content
          if (delta) yield delta
        } catch {
          // ignore malformed chunk
        }
      }
    }
  }
}

// ======== Provider 工厂 ========
function getProvider(): AiProvider {
  const p = (process.env.LLM_PROVIDER || 'mock').toLowerCase()
  if (p === 'openai' && process.env.OPENAI_API_KEY) {
    return new OpenAICompatProvider('openai', {
      apiKey: process.env.OPENAI_API_KEY,
      base: process.env.OPENAI_BASE || 'https://api.openai.com/v1',
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    })
  }
  // 阿里通义千问 — 走 DashScope 的 OpenAI 兼容端点
  if (p === 'qwen' && process.env.QWEN_API_KEY) {
    return new OpenAICompatProvider('qwen', {
      apiKey: process.env.QWEN_API_KEY,
      base:
        process.env.QWEN_BASE ||
        'https://dashscope.aliyuncs.com/compatible-mode/v1',
      model: process.env.QWEN_MODEL || 'qwen-turbo',
    })
  }
  return new MockProvider()
}

// ======== 缓存 ========
type Cached = { value: string; ts: number }
const cache = new Map<string, Cached>()
const CACHE_TTL = 60 * 60 * 1000 // 1 小时

function cacheKey(fortuneId: string, question: string): string {
  return `${fortuneId}::${question.trim().slice(0, 100)}`
}

export function clearAiCache() {
  cache.clear()
}

// ======== 主入口 ========
let _provider: AiProvider | null = null
function provider(): AiProvider {
  if (!_provider) _provider = getProvider()
  return _provider
}

/**
 * AI 解读（非流式）
 */
export async function aiInterpret(
  fortune: FortuneInput & { id: string },
  question?: string | null
): Promise<{ text: string; usage: AiUsage }> {
  const t0 = Date.now()

  // 1) 输入合规
  if (question && containsSensitiveWord(question)) {
    return {
      text: filterOutput(
        '小铉只聊文化典故与人生启发，不做"算命"式预测。您可以换个角度，说说您想从传统文化中获得怎样的启发？'
      ),
      usage: {
        provider: 'guardrail',
        model: 'input-filter',
        promptTokens: 0,
        completionTokens: 0,
        totalTokens: 0,
        durationMs: Date.now() - t0,
        cached: false,
        streamed: false,
      },
    }
  }

  // 2) 软敏感词：放行但追加提示
  const softWarning = question && hasSoftSensitive(question)
    ? '（检测到您的问题涉及"风水/算命"等表述，小檀将以传统文化视角回应，不作任何预测。）\n\n'
    : ''

  // 3) 缓存
  const key = cacheKey(fortune.id, question || '')
  const hit = cache.get(key)
  if (hit && Date.now() - hit.ts < CACHE_TTL) {
    return {
      text: hit.value,
      usage: {
        provider: provider().name,
        model: 'cache',
        promptTokens: 0,
        completionTokens: 0,
        totalTokens: 0,
        durationMs: Date.now() - t0,
        cached: true,
        streamed: false,
      },
    }
  }

  // 4) 调用 LLM
  try {
    const { text, usage } = await provider().chat(buildPrompt(fortune, question))
    const safe = filterOutput(softWarning + text)
    cache.set(key, { value: safe, ts: Date.now() })
    return {
      text: safe,
      usage: {
        provider: provider().name,
        model: process.env.LLM_PROVIDER === 'qwen' ? (process.env.QWEN_MODEL || 'qwen-turbo') : (process.env.OPENAI_MODEL || 'gpt-4o-mini'),
        promptTokens: usage?.prompt || 0,
        completionTokens: usage?.completion || 0,
        totalTokens: usage?.total || 0,
        durationMs: Date.now() - t0,
        cached: false,
        streamed: false,
      },
    }
  } catch (e) {
    console.error('[ai] provider error', e)
    // 兜底
    const fallback = filterOutput(
      `【文化释义】\n${fortune.interpretation}\n\n（AI 解读服务暂不可用，请参考以上文化释义；如有需要，可咨询专业人士。）`
    )
    return {
      text: softWarning + fallback,
      usage: {
        provider: 'fallback',
        model: 'local',
        promptTokens: 0,
        completionTokens: 0,
        totalTokens: 0,
        durationMs: Date.now() - t0,
        cached: false,
        streamed: false,
      },
    }
  }
}

/**
 * 流式解读（SSE）—— 由 Next.js Route Handler 包装
 */
export async function* aiInterpretStream(
  fortune: FortuneInput & { id: string },
  question?: string | null
): AsyncGenerator<{ delta?: string; final?: { text: string; usage: AiUsage } }, void, void> {
  const t0 = Date.now()
  const p = provider()

  if (!p.stream) {
    // 无 stream 能力的 provider：一次性返回
    const { text, usage } = await aiInterpret(fortune, question)
    yield { final: {
      text,
      usage: {
        provider: p.name,
        model: usage.provider,
        promptTokens: 0,
        completionTokens: 0,
        totalTokens: 0,
        durationMs: Date.now() - t0,
        cached: false,
        streamed: false,
      },
    } }
    return
  }

  if (question && containsSensitiveWord(question)) {
    const text = filterOutput('小檀只聊文化典故与人生启发，不做"算命"式预测。')
    yield { delta: text }
    yield { final: { text, usage: { provider: 'guardrail', model: 'input-filter', promptTokens: 0, completionTokens: 0, totalTokens: 0, durationMs: Date.now() - t0, cached: false, streamed: false } } }
    return
  }

  let acc = ''
  try {
    for await (const delta of p.stream(buildPrompt(fortune, question))) {
      acc += delta
      yield { delta }
    }
  } catch (e) {
    console.error('[ai] stream error', e)
    const fallback = filterOutput(
      `【文化释义】\n${fortune.interpretation}\n\n（AI 解读服务暂不可用，请参考以上文化释义。）`
    )
    acc += fallback
    yield { delta: fallback }
  }
  const safe = filterOutput(acc)
  yield {
    final: {
      text: safe,
      usage: {
        provider: p.name,
        model: '-',
        promptTokens: 0,
        completionTokens: 0,
        totalTokens: 0,
        durationMs: Date.now() - t0,
        cached: false,
        streamed: true,
      },
    },
  }
}
