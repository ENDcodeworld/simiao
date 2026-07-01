/**
 * Seed 数据
 * 严禁植入"应验故事""灵异事件"
 * 签文摘自公开典籍《观音灵签》《吕祖灵签》
 */
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('开始清理数据...')
  await prisma.offeringItem.deleteMany()
  await prisma.orderEvent.deleteMany()
  await prisma.financeRecord.deleteMany()
  await prisma.order.deleteMany()
  await prisma.product.deleteMany()
  await prisma.fortuneRecord.deleteMany()
  await prisma.fortune.deleteMany()
  await prisma.spot.deleteMany()
  await prisma.templeStaff.deleteMany()
  await prisma.calendarReminder.deleteMany()
  await prisma.calendarEvent.deleteMany()
  await prisma.favorite.deleteMany()
  await prisma.aiUsageLog.deleteMany()
  await prisma.pointLog.deleteMany()
  await prisma.userBadge.deleteMany()
  await prisma.badge.deleteMany()
  await prisma.temple.deleteMany()
  await prisma.user.deleteMany()

  console.log('创建管理员账号...')
  const adminPassword = await bcrypt.hash('admin123456', 10)
  const templePassword = await bcrypt.hash('temple123456', 10)

  await prisma.user.create({
    data: {
      id: 'u_admin',
      username: 'admin',
      passwordHash: adminPassword,
      nickname: '平台管理员',
      role: 'platform_admin',
    },
  })

  await prisma.user.create({
    data: {
      id: 'u_demo',
      openId: 'demo_user',
      nickname: '体验用户',
      role: 'user',
    },
  })

  console.log('创建寺庙数据...')
  const temples = [
    {
      id: 't_lingyin',
      name: '灵隐寺',
      shortName: '灵隐',
      description:
        '灵隐寺，又名云林寺，位于浙江省杭州市，背靠北高峰，面朝飞来峰，始建于东晋咸和元年（326 年），为杭州最早的名刹，也是中国佛教禅宗十大古刹之一。',
      address: '浙江省杭州市西湖区灵隐路法云弄 1 号',
      city: '杭州',
      longitude: 120.098,
      latitude: 30.245,
      coverImage: 'https://images.unsplash.com/photo-1545569310-6a0c75b1c10b?w=1200',
      licenseNo: '（浙）宗场证字第 0001 号（示例）',
      contact: '0571-87968665',
      status: 'active',
    },
    {
      id: 't_jingci',
      name: '净慈寺',
      shortName: '净慈',
      description:
        '净慈寺位于浙江省杭州市南屏山慧日峰下，是西湖周围的著名佛教古刹，始建于后周显德元年（954 年），为"西湖十景"之一"南屏晚钟"的所在地。',
      address: '浙江省杭州市西湖区南山路 56 号',
      city: '杭州',
      longitude: 120.143,
      latitude: 30.232,
      coverImage: 'https://images.unsplash.com/photo-1555400113-08c2cd1aaed3?w=1200',
      licenseNo: '（浙）宗场证字第 0002 号（示例）',
      contact: '0571-87968666',
      status: 'active',
    },
    {
      id: 't_longhua',
      name: '龙华寺',
      shortName: '龙华',
      description:
        '龙华寺位于上海市徐汇区，是上海地区历史最久、规模最大的古刹，始建于三国吴赤乌年间（238-251 年），距今已有一千七百多年历史。',
      address: '上海市徐汇区龙华路 2853 号',
      city: '上海',
      longitude: 121.446,
      latitude: 31.181,
      coverImage: 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=1200',
      licenseNo: '（沪）宗场证字第 0001 号（示例）',
      contact: '021-64566085',
      status: 'active',
    },
    {
      id: 't_shaolin',
      name: '少林寺',
      shortName: '少林',
      description:
        '少林寺位于河南省登封市嵩山五乳峰下，是中国佛教禅宗祖庭和中国功夫的发源地，始建于北魏太和十九年（495 年）。',
      address: '河南省郑州市登封市嵩山少林风景区',
      city: '登封',
      longitude: 112.935,
      latitude: 34.501,
      coverImage: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1200',
      licenseNo: '（豫）宗场证字第 0001 号（示例）',
      contact: '0371-62749121',
      status: 'active',
    },
  ]

  for (const t of temples) {
    await prisma.temple.create({ data: t })
  }

  console.log('创建寺庙管理员账号...')
  await prisma.user.create({
    data: {
      id: 'u_temple_lingyin',
      username: 'lingyin',
      passwordHash: templePassword,
      nickname: '灵隐寺管理员',
      role: 'temple_admin',
      templeId: 't_lingyin',
    },
  })

  await prisma.user.create({
    data: {
      id: 'u_temple',
      username: 'temple',
      passwordHash: templePassword,
      nickname: '寺庙管理员',
      role: 'temple_admin',
      templeId: 't_lingyin',
    },
  })

  console.log('创建寺庙员工...')
  await prisma.templeStaff.createMany({
    data: [
      { templeId: 't_lingyin', name: '释演通', phone: '13800000001', role: 'manager', active: true },
      { templeId: 't_lingyin', name: '释妙音', phone: '13800000002', role: 'cashier', active: true },
      { templeId: 't_lingyin', name: '王义工', phone: '13800000003', role: 'staff', active: true },
      { templeId: 't_jingci', name: '释净慧', phone: '13800000004', role: 'manager', active: true },
    ],
  })

  console.log('创建景点数据...')
  const spots = [
    { templeId: 't_lingyin', name: '天王殿', description: '灵隐寺入口，正面供奉弥勒佛，背后为韦驮菩萨，两侧为四大天王。', longitude: 120.098, latitude: 30.245, order: 1 },
    { templeId: 't_lingyin', name: '大雄宝殿', description: '灵隐寺主殿，供奉释迦牟尼佛、药师佛、阿弥陀佛三佛及二十诸天、海岛观音等。', longitude: 120.099, latitude: 30.246, order: 2 },
    { templeId: 't_lingyin', name: '药师殿', description: '供奉药师琉璃光如来，左右为日光、月光二菩萨，合称"东方三圣"。', longitude: 120.097, latitude: 30.247, order: 3 },
    { templeId: 't_lingyin', name: '藏经楼', description: '收藏佛教经典典籍，包括大藏经等珍贵文献。', longitude: 120.096, latitude: 30.248, order: 4 },
    { templeId: 't_lingyin', name: '飞来峰造像', description: '五代至元代佛教造像约 380 余尊，融禅宗、净土、天台、华严诸宗。', longitude: 120.097, latitude: 30.244, order: 5 },
    { templeId: 't_jingci', name: '钟楼', description: '净慈寺钟楼，"南屏晚钟"由此钟声而来，每晚余音悠远。', longitude: 120.143, latitude: 30.232, order: 1 },
    { templeId: 't_jingci', name: '大雄宝殿', description: '净慈寺主殿，供奉释迦牟尼佛。', longitude: 120.144, latitude: 30.233, order: 2 },
    { templeId: 't_longhua', name: '龙华塔', description: '龙华寺标志性建筑，始建于宋代，七层八面，高 40.4 米。', longitude: 121.446, latitude: 31.182, order: 1 },
    { templeId: 't_longhua', name: '大雄宝殿', description: '龙华寺主殿，供奉三身佛。', longitude: 121.447, latitude: 31.181, order: 2 },
    { templeId: 't_shaolin', name: '山门', description: '少林寺山门，清雍正十三年建，门额"少林寺"为康熙御笔。', longitude: 112.935, latitude: 34.501, order: 1 },
    { templeId: 't_shaolin', name: '大雄宝殿', description: '少林寺主殿，供奉释迦牟尼佛、药师佛、阿弥陀佛。', longitude: 112.936, latitude: 34.502, order: 2 },
    { templeId: 't_shaolin', name: '塔林', description: '少林寺塔林，历代高僧墓塔群，现存塔 240 余座。', longitude: 112.934, latitude: 34.503, order: 3 },
  ]

  await prisma.spot.createMany({ data: spots })

  console.log('创建签文数据...')
  const fortunes = [
    { serialNo: '第一签', level: '上上', title: '钟离成道', poem: '开天辟地作良缘，吉日良时万物全；若得此签非小可，人行忠正帝王宣。', interpretation: '此签大吉，事业可成。行事端正、待人诚恳，自有贵人相助。', source: '《观音灵签》', category: '事业' },
    { serialNo: '第二签', level: '上中', title: '鲤化龙', poem: '鲤化龙门事不虚，跃身变化到天衢；莫教动处有疑阻，自有青霄万里途。', interpretation: '此签中吉，时运渐至。当勤学精进，蓄势待发，功名可期。', source: '《吕祖灵签》', category: '学业' },
    { serialNo: '第三签', level: '中中', title: '东坡劝学', poem: '劝君勤学莫蹉跎，岁月如梭不待人；若到白头方恨晚，回看往事尽消磨。', interpretation: '此签中平，宜守不宜进。重心放在修身与自我提升，戒急戒躁。', source: '《吕祖灵签》', category: '学业' },
    { serialNo: '第四签', level: '上中', title: '仁贵归家', poem: '卷甲归来赴故乡，回思往事意茫茫；若逢虎兔佳期至，枯木逢春再放光。', interpretation: '此签主归，凡事宜整理心绪、复盘过往，蓄力再起。', source: '《吕祖灵签》', category: '事业' },
    { serialNo: '第五签', level: '中上', title: '陶朱归五湖', poem: '五湖四海任遨游，富贵功名莫强求；守得本心行正道，春风得意自无忧。', interpretation: '此签主和，宜守分安己，广结善缘。', source: '《吕祖灵签》', category: '事业' },
    { serialNo: '第六签', level: '中中', title: '王祥卧冰', poem: '冬来岭上一枝梅，积雪冰霜苦自摧；若问前程何处去，须凭大德好施为。', interpretation: '此签先难后易，须以诚心感人，以善行立身，久之自得。', source: '《观音灵签》', category: '修德' },
    { serialNo: '第七签', level: '上上', title: '魁星点斗', poem: '一封丹诏下瑶阶，衣锦还乡亦快哉；若问前程何处在，青云直上九霄来。', interpretation: '此签大吉，功名有望。', source: '《吕祖灵签》', category: '事业' },
    { serialNo: '第八签', level: '中下', title: '小畜卦', poem: '密云不雨待西风，风起云开见日红；莫道前途多险阻，行过险滩自通融。', interpretation: '此签主困，耐心待时。', source: '《周易·小畜》', category: '修德' },
    { serialNo: '第九签', level: '上吉', title: '孔明出山', poem: '世间有路须当走，心中无事自然安；劝君守分随缘过，自有清风送玉骢。', interpretation: '此签上吉，宜随缘处世，守分安命。', source: '《观音灵签》', category: '修德' },
    { serialNo: '第十签', level: '中吉', title: '苏秦不第', poem: '一自孤身出帝都，风霜历尽涉程途；劝君且把家园守，待时乘势莫踌蹰。', interpretation: '此签中吉，宜静待时机，不可冒进。', source: '《观音灵签》', category: '事业' },
    { serialNo: '第十一签', level: '上上', title: '姜太公钓鱼', poem: '姜太公钓鱼，愿者上钩；世事如棋局，一着争先。', interpretation: '此签大吉，静待机缘，水到渠成。', source: '《观音灵签》', category: '事业' },
    { serialNo: '第十二签', level: '中平', title: '薛仁贵投军', poem: '欲求胜事在今朝，须得良朋辅助劳；古云成败由天定，且待东风起浪高。', interpretation: '此签中平，宜广结善缘，待时而动。', source: '《观音灵签》', category: '事业' },
    { serialNo: '第十三签', level: '上吉', title: '宝月光如来', poem: '心如明镜台，时时勤拂拭；莫使惹尘埃，清净自如意。', interpretation: '此签上吉，宜修心养性，保持清净。', source: '《佛教故事》', category: '修德' },
    { serialNo: '第十四签', level: '中吉', title: '玄奘取经', poem: '万里取经路，千山万水长；恒心终可达，真经在前方。', interpretation: '此签中吉，贵在坚持，终有所成。', source: '《西游记》', category: '学业' },
    { serialNo: '第十五签', level: '上上', title: '达摩渡江', poem: '一苇渡江去，九年面壁来；禅心终不改，法脉永流传。', interpretation: '此签大吉，坚定信念，终成正果。', source: '《禅宗公案》', category: '修德' },
    { serialNo: '第十六签', level: '中上', title: '慧可断臂', poem: '求法心切切，断臂立雪中；神光终得法，禅宗二祖名。', interpretation: '此签中上，至诚求道，必有感应。', source: '《禅宗公案》', category: '修德' },
  ]

  for (const f of fortunes) {
    for (const t of temples) {
      await prisma.fortune.create({
        data: { ...f, templeId: t.id },
      })
    }
  }

  console.log('创建商品数据...')
  const products = [
    { name: '清香三支', description: '由寺庙统一代为敬奉，环保天然香。', price: 100, category: 'incense', sort: 1 },
    { name: '供灯一盏', description: '在指定位置点灯，由寺庙统一看护，象征智慧光明。', price: 1000, category: 'lamp', sort: 2 },
    { name: '祈福带', description: '手工编织祈福带，悬挂于指定位置，承载美好祝愿。', price: 500, category: 'blessing', sort: 3 },
    { name: '平安符', description: '寺庙开光平安符，随身佩戴，祈愿平安。', price: 300, category: 'blessing', sort: 4 },
    { name: '全家福香', description: '为全家祈福，香火绵延，阖家安康。', price: 300, category: 'incense', sort: 5 },
    { name: '智慧灯', description: '供于文殊菩萨前，祈愿智慧增长，学业有成。', price: 500, category: 'lamp', sort: 6 },
    { name: '健康香', description: '为健康祈福，身心安泰，远离病苦。', price: 200, category: 'incense', sort: 7 },
    { name: '吉祥挂件', description: '传统吉祥挂件，可挂于车内或家中。', price: 800, category: 'blessing', sort: 8 },
  ]

  for (const p of products) {
    for (const t of temples) {
      await prisma.product.create({
        data: {
          ...p,
          templeId: t.id,
          coverImage: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(p.name + ', temple offering, traditional chinese style, warm lighting')}&image_size=square_hd`,
        },
      })
    }
  }

  console.log('创建日历事件...')
  const now = new Date()
  const year = now.getFullYear()
  const events = [
    { title: '春节', type: 'lunar_fest', description: '农历新年，辞旧迎新，阖家团圆。', month: 1, day: 1, lunar: '正月初一' },
    { title: '元宵节', type: 'lunar_fest', description: '正月十五，赏花灯、吃元宵。', month: 1, day: 15, lunar: '正月十五' },
    { title: '清明节', type: 'solar_term', description: '二十四节气之一，祭祖扫墓。', month: 4, day: 5, lunar: null },
    { title: '端午节', type: 'lunar_fest', description: '五月初五，纪念屈原，赛龙舟、吃粽子。', month: 5, day: 5, lunar: '五月初五' },
    { title: '七夕节', type: 'lunar_fest', description: '七月初七，牛郎织女相会，中国情人节。', month: 7, day: 7, lunar: '七月初七' },
    { title: '中元节', type: 'buddha_fest', description: '七月十五，盂兰盆节，祭祀先祖。', month: 7, day: 15, lunar: '七月十五' },
    { title: '中秋节', type: 'lunar_fest', description: '八月十五，赏月、吃月饼，阖家团圆。', month: 8, day: 15, lunar: '八月十五' },
    { title: '重阳节', type: 'lunar_fest', description: '九月初九，登高望远，敬老爱老。', month: 9, day: 9, lunar: '九月初九' },
    { title: '腊八节', type: 'buddha_fest', description: '腊月初八，释迦牟尼佛成道日，吃腊八粥。', month: 12, day: 8, lunar: '腊月初八' },
    { title: '除夕', type: 'lunar_fest', description: '一年最后一天，守岁迎新。', month: 12, day: 30, lunar: '腊月三十' },
    { title: '佛诞节', type: 'buddha_fest', description: '四月初八，释迦牟尼佛诞辰，浴佛节。', month: 4, day: 8, lunar: '四月初八' },
    { title: '观音菩萨圣诞', type: 'buddha_fest', description: '二月十九，观音菩萨诞辰日。', month: 2, day: 19, lunar: '二月十九' },
    { title: '观音菩萨成道', type: 'buddha_fest', description: '六月十九，观音菩萨成道日。', month: 6, day: 19, lunar: '六月十九' },
    { title: '地藏菩萨圣诞', type: 'buddha_fest', description: '七月三十，地藏菩萨诞辰日。', month: 7, day: 30, lunar: '七月三十' },
    { title: '药师佛圣诞', type: 'buddha_fest', description: '九月三十，药师琉璃光如来诞辰。', month: 9, day: 30, lunar: '九月三十' },
    { title: '阿弥陀佛圣诞', type: 'buddha_fest', description: '十一月十七，阿弥陀佛诞辰日。', month: 11, day: 17, lunar: '十一月十七' },
    { title: '立春', type: 'solar_term', description: '二十四节气之首，春季开始。', month: 2, day: 4, lunar: null },
    { title: '春分', type: 'solar_term', description: '昼夜平分，春季过半。', month: 3, day: 21, lunar: null },
    { title: '立夏', type: 'solar_term', description: '夏季开始。', month: 5, day: 6, lunar: null },
    { title: '夏至', type: 'solar_term', description: '一年中白昼最长的一天。', month: 6, day: 21, lunar: null },
    { title: '立秋', type: 'solar_term', description: '秋季开始。', month: 8, day: 8, lunar: null },
    { title: '秋分', type: 'solar_term', description: '昼夜平分，秋季过半。', month: 9, day: 23, lunar: null },
    { title: '立冬', type: 'solar_term', description: '冬季开始。', month: 11, day: 8, lunar: null },
    { title: '冬至', type: 'solar_term', description: '一年中白昼最短的一天。', month: 12, day: 22, lunar: null },
  ]

  for (const e of events) {
    const startDate = new Date(year, e.month - 1, e.day, 0, 0, 0)
    const endDate = new Date(year, e.month - 1, e.day, 23, 59, 59)
    await prisma.calendarEvent.create({
      data: {
        title: e.title,
        type: e.type,
        description: e.description,
        startDate,
        endDate,
        lunar: e.lunar,
        recurring: 'yearly',
      },
    })
  }

  console.log('创建示例订单数据...')
  const demoOrders = [
    { userId: 'u_demo', templeId: 't_lingyin', totalAmount: 600, status: 'done', items: [{ productIdx: 0, qty: 1, price: 100 }, { productIdx: 2, qty: 1, price: 500 }] },
    { userId: 'u_demo', templeId: 't_lingyin', totalAmount: 1000, status: 'paid', items: [{ productIdx: 1, qty: 1, price: 1000 }] },
    { userId: 'u_demo', templeId: 't_jingci', totalAmount: 200, status: 'done', items: [{ productIdx: 0, qty: 2, price: 100 }] },
  ]

  const lingyinProducts = await prisma.product.findMany({ where: { templeId: 't_lingyin' } })
  const jingciProducts = await prisma.product.findMany({ where: { templeId: 't_jingci' } })

  for (const order of demoOrders) {
    const products = order.templeId === 't_lingyin' ? lingyinProducts : jingciProducts
    const newOrder = await prisma.order.create({
      data: {
        orderNo: 'TPL' + Date.now() + Math.random().toString(36).slice(2, 6).toUpperCase(),
        userId: order.userId,
        templeId: order.templeId,
        totalAmount: order.totalAmount,
        status: order.status,
        payMethod: order.status !== 'pending' ? 'wechat' : null,
        payTime: order.status !== 'pending' ? new Date() : null,
        fulfillTime: order.status === 'done' ? new Date() : null,
        doneTime: order.status === 'done' ? new Date() : null,
        blessing: '愿平安喜乐，诸事顺遂',
        items: {
          create: order.items.map(item => ({
            productId: products[item.productIdx].id,
            price: item.price,
            quantity: item.qty,
            subtotal: item.price * item.qty,
          })),
        },
      },
    })

    if (order.status === 'done') {
      await prisma.financeRecord.create({
        data: {
          templeId: order.templeId,
          orderId: newOrder.id,
          type: 'income',
          amount: order.totalAmount,
          balance: order.totalAmount,
          remark: '订单收入',
        },
      })

      await prisma.orderEvent.create({
        data: {
          orderId: newOrder.id,
          type: 'paid',
          operator: 'system',
        },
      })
      await prisma.orderEvent.create({
        data: {
          orderId: newOrder.id,
          type: 'fulfilled',
          operator: 'staff',
        },
      })
      await prisma.orderEvent.create({
        data: {
          orderId: newOrder.id,
          type: 'done',
          operator: 'system',
        },
      })
    }
  }

  console.log('创建徽章数据...')
  const badges = [
    { code: 'newcomer', name: '初入山门', description: '初次来到数字寺庙，开启善缘之旅', icon: '🚪', type: 'newcomer', pointsReq: 0, levelReq: 1, sort: 1, condition: '首次登录' },
    { code: 'devotee', name: '虔诚善信', description: '累计供养祈福达到一定次数', icon: '🕯️', type: 'devotee', pointsReq: 100, levelReq: 2, sort: 2, condition: '达到2级（100功德）' },
    { code: 'diligent', name: '精进不懈', description: '连续签到7天，持之以恒', icon: '📅', type: 'diligent', pointsReq: 200, levelReq: 2, sort: 3, condition: '连续签到7天' },
    { code: 'charitable', name: '乐善好施', description: '累计供养金额达到一定数额', icon: '💰', type: 'charitable', pointsReq: 500, levelReq: 3, sort: 4, condition: '达到3级（500功德）' },
    { code: 'scholar', name: '博学广闻', description: '阅读多篇文化文章', icon: '📚', type: 'scholar', pointsReq: 300, levelReq: 2, sort: 5, condition: '阅读20篇文化文章' },
    { code: 'collector', name: '签文收藏家', description: '集齐多种不同的签文', icon: '📜', type: 'collector', pointsReq: 400, levelReq: 3, sort: 6, condition: '抽签满50次' },
    { code: 'senior', name: '资深护法', description: '功德深厚，等级达到5级以上', icon: '🏆', type: 'senior', pointsReq: 3000, levelReq: 5, sort: 7, condition: '达到5级（3000功德）' },
    { code: 'guardian', name: '寺院护法', description: '功德圆满，成为寺院护法', icon: '🛡️', type: 'guardian', pointsReq: 10000, levelReq: 7, sort: 8, condition: '达到7级（10000功德）' },
  ]

  for (const b of badges) {
    await prisma.badge.upsert({
      where: { code: b.code },
      update: b,
      create: b,
    })
  }

  console.log('Seed 完成！')
  console.log('')
  console.log('演示账号：')
  console.log('  平台管理员：admin / admin123456')
  console.log('  寺庙管理员：temple / temple123456')
  console.log('  灵隐寺管理员：lingyin / temple123456')
  console.log('  体验用户：u_demo（微信 code=demo）')
  console.log('')
  console.log('演示寺庙：')
  console.log('  灵隐寺（杭州）')
  console.log('  净慈寺（杭州）')
  console.log('  龙华寺（上海）')
  console.log('  少林寺（登封）')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
