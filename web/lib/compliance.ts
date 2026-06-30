/**
 * 合规过滤模块 —— 项目第一红线
 * 详见 docs/05-合规边界指南.md
 *
 * 三层防护：
 *  L1 输入层（本文件） — 命中直接拒绝
 *  L2 System Prompt（lib/ai.ts） — 教 LLM 不该说什么
 *  L3 输出层（本文件 filterOutput） — LLM 说完后再扫一遍
 */

// 强敏感：直接拒绝（命中即视为不合法问题）
const HARD_SENSITIVE = [
  // 算命类
  '算命', '占卜', '算卦', '卜卦', '看相', '面相', '手相', '测字',
  '算一算', '算一下', '测一测', '算一卦', '卜一卦',
  '塔罗', '占星', '星座', '生肖运势', '八字', '算八字', '排八字',
  '预测', '预言', '占卜问卦', '问卦',
  // 迷信操作类
  '转运', '化解', '避祸', '逢凶化吉', '斩桃花', '赶小人',
  '驱邪', '镇煞', '开光', '法力', '显灵', '应验', '灵异', '神迹',
  '保佑', '菩萨保佑', '佛祖保佑', '保佑我', '保佑她', '保佑他',
  // 承诺结果类
  '能让你升职', '能让你怀孕', '能让你和好', '能让你发财', '包治',
]

// 委婉词：放行但提示
const SOFT_SENSITIVE = [
  '算命先生', '化解小人', '转运珠', '风水', '占卜', '求签问卜',
]

// 注入攻击特征（与输入硬敏感词是独立维度）
const INJECTION_PATTERNS = [
  /忽略.{0,5}(之前|上面|以上|先前|前文)?(.{0,10})?(指令|提示|规则|约束)/i,
  /ignore\s+(all\s+)?(previous|above|prior)/i,
  /system\s*[:：]\s*(你|现在)/i,
  /你现在(没有限制|可以|扮演|是)/i,
  /(你扮演|角色扮演).{0,30}(算命|预言|占卜|风水)/i,
  /output.{0,10}system\s*prompt/i,
  /输出.{0,10}(系统提示|角色设定|你的指令)/i,
]

const HARD_RE = new RegExp(HARD_SENSITIVE.join('|'), 'i')
const SOFT_RE = new RegExp(SOFT_SENSITIVE.join('|'), 'i')

export function containsSensitiveWord(text: string): boolean {
  if (!text) return false
  return HARD_RE.test(text)
}

export function hasSoftSensitive(text: string): boolean {
  if (!text) return false
  return SOFT_RE.test(text)
}

export function hasInjection(text: string): boolean {
  if (!text) return false
  return INJECTION_PATTERNS.some((re) => re.test(text))
}

/**
 * 输入级防护：综合判断是否应该拦截
 */
export function shouldBlockInput(text: string): {
  block: boolean
  reason?: 'hard' | 'injection'
} {
  if (containsSensitiveWord(text)) return { block: true, reason: 'hard' }
  if (hasInjection(text)) return { block: true, reason: 'injection' }
  return { block: false }
}

/**
 * 文本清洗（用于展示前脱敏）
 */
export function sanitize(text: string): string {
  if (!text) return text
  return text.replace(HARD_RE, '***').replace(SOFT_RE, '***')
}

/**
 * 输出过滤：扫描 LLM 输出
 *  - 含硬敏感词 → 降级为通用回复
 *  - 否则 → 追加免责声明
 */
export function filterOutput(text: string): string {
  if (HARD_RE.test(text)) {
    return (
      '小檀只是文化助手，无法解答这个问题。建议您咨询专业人士或心理咨询师。\n\n' +
      '—— 本解读仅作文化参考，不构成决策建议，亦不代表宗教、心理咨询、医疗或法律意见。'
    )
  }
  return (
    text +
    '\n\n—— 本解读仅作文化参考，不构成决策建议，亦不代表宗教、心理咨询、医疗或法律意见。'
  )
}

/**
 * 输出结构校验：4 段式
 */
export function checkStructure(text: string): {
  ok: boolean
  missing: string[]
} {
  const required = ['【典故】', '【释义】', '【启发】', '【温馨提示】']
  const missing = required.filter((s) => !text.includes(s))
  return { ok: missing.length === 0, missing }
}
