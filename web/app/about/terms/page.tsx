import { AppShell } from '@/components/AppShell'

export default function TermsPage() {
  return (
    <AppShell showBack>
      <main className="container-page">
        <h1 className="font-serif text-xl">用户协议 / 隐私政策</h1>
        <div className="card mt-3 p-4 text-sm leading-relaxed text-neutral-700 space-y-3">
          <p>
            欢迎使用"数字寺庙"。在使用前请仔细阅读本协议。
            您点击"同意"或继续使用，即视为接受本协议全部条款。
          </p>
          <h2 className="font-medium">一、服务说明</h2>
          <p>
            本平台为传统文化机构数字化经营平台，所提供内容仅作文化展示与便民服务。
            不提供算命、占卜、预测、转运、化解等服务。
          </p>
          <h2 className="font-medium">二、用户行为规范</h2>
          <p>
            不得利用本平台从事封建迷信活动、传播迷信言论、欺诈他人、扰乱社会秩序。
            违反者将被封禁账号，平台保留追究法律责任的权利。
          </p>
          <h2 className="font-medium">三、信息收集</h2>
          <p>
            我们仅收集为您提供服务所必需的信息（微信 OpenID、订单信息等），
            不会用于服务以外的目的，不会出售给第三方。
          </p>
          <h2 className="font-medium">四、免责声明</h2>
          <p>
            AI 解读由机器生成，仅作文化参考，不构成决策建议。
            供奉服务为代客办理的实物服务，平台不对"灵验""转运"等做承诺。
          </p>
          <h2 className="font-medium">五、协议变更</h2>
          <p>本协议可能根据业务调整而更新，更新后将在本页面公布。</p>
          <p className="text-xs text-neutral-500">
            联系方式：support@temple.example
          </p>
        </div>
      </main>
    </AppShell>
  )
}
