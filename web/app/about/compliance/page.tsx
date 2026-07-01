import { AppShell } from '@/components/AppShell'

export default function CompliancePage() {
  return (
    <AppShell showBack>
      <main className="container-page">
        <h1 className="font-serif text-xl">平台合规说明</h1>
        <div className="card mt-3 p-4 text-sm leading-relaxed text-neutral-700 space-y-3">
          <p>
            <strong>「数字道观」</strong>是面向传统文化机构（宫观、道观）的数字化经营工具。
            我们提供：扫码解签、AI 文化解读、线上请香/供灯/祈福、宫观导览等便民服务。
          </p>
          <p>
            <strong>我们不做：</strong>算命、占卜、吉凶预测、转运化解、斩桃花、驱邪避祸、灵异神迹，
            以及任何带有封建迷信色彩的服务。
          </p>
          <p>
            <strong>AI 解读：</strong>由"玄玄"基于公开的传统典籍进行人文关怀式回答，
            不预测个人吉凶、不承诺任何具体结果。
          </p>
          <p>
            <strong>祈福服务：</strong>为代客焚香、点灯、挂祈福带的便民实物服务，
            由宫观统一代为办理，并提供回执。平台不承诺"灵验""法力""转运"等效果。
          </p>
          <p>
            <strong>用户须知：</strong>本平台任何内容不构成宗教、心理咨询、医疗或法律意见。
            涉及重大决策，请咨询专业人士。
          </p>
          <p className="text-xs text-neutral-500">
            违规内容举报：report@temple.example
          </p>
        </div>
      </main>
    </AppShell>
  )
}
