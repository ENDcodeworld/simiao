/**
 * Seed 数据 - 道教版
 * 严禁植入"应验故事""灵异事件"
 * 签文摘自公开典籍《吕祖灵签》
 */
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { DAOGUAN_DATA } from './temples-data'
import { LVZU_FORTUNES } from './fortunes-data'
import { DAO_FESTIVALS } from './festival-data'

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
  const templePassword = await bcrypt.hash('daoguan123456', 10)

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
      nickname: '善信居士',
      role: 'user',
      points: 120,
      level: 2,
    },
  })

  console.log(`创建 ${DAOGUAN_DATA.length} 座宫观数据...`)
  for (const t of DAOGUAN_DATA) {
    await prisma.temple.create({
      data: {
        id: `t_${t.shortName.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
        name: t.name,
        shortName: t.shortName,
        description: t.description,
        address: t.address,
        city: t.city,
        longitude: t.longitude,
        latitude: t.latitude,
        coverImage: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(t.name + ', Taoist temple, chinese traditional architecture, mountains, misty, serene')}&image_size=square_hd`,
        licenseNo: `（${t.province.charAt(0)}）宗场证字第 0001 号（示例）`,
        contact: '010-12345678',
        status: 'active',
      },
    })
  }

  console.log('创建宫观管理员账号...')
  const firstGuan = DAOGUAN_DATA[0]
  await prisma.user.create({
    data: {
      id: 'u_daoguan',
      username: 'daoguan',
      passwordHash: templePassword,
      nickname: '宫观管理员',
      role: 'temple_admin',
      templeId: `t_${firstGuan.shortName.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
    },
  })

  console.log('创建宫观景点/殿堂数据...')
  const spotTemplates = [
    { name: '三清殿', description: '供奉三清尊神（元始天尊、灵宝天尊、道德天尊），为宫观主殿。', order: 1 },
    { name: '玉皇殿', description: '供奉玉皇大天尊，为道教尊神之一，统御诸天。', order: 2 },
    { name: '吕祖殿', description: '供奉吕洞宾祖师，全真道北五祖之一，孚佑帝君。', order: 3 },
    { name: '灵官殿', description: '供奉王灵官，为道教护法神将，镇守宫观。', order: 4 },
    { name: '财神殿', description: '供奉文武财神，祈愿事业顺遂、财源广进。', order: 5 },
    { name: '药王殿', description: '供奉药王孙思邈真人，祈愿健康平安。', order: 6 },
    { name: '斗姆殿', description: '供奉斗姆元君，北斗之母，化解灾厄。', order: 7 },
    { name: '藏经楼', description: '珍藏道教经典，包括《道藏》等重要典籍。', order: 8 },
  ]

  for (const t of DAOGUAN_DATA.slice(0, 10)) {
    const templeId = `t_${t.shortName.toLowerCase().replace(/[^a-z0-9]/g, '')}`
    for (const s of spotTemplates) {
      await prisma.spot.create({
        data: {
          templeId,
          name: s.name,
          description: s.description,
          longitude: t.longitude + (Math.random() - 0.5) * 0.01,
          latitude: t.latitude + (Math.random() - 0.5) * 0.01,
          order: s.order,
        },
      })
    }
  }

  console.log(`创建 ${LVZU_FORTUNES.length} 支吕祖灵签...`)
  for (const t of DAOGUAN_DATA.slice(0, 10)) {
    const templeId = `t_${t.shortName.toLowerCase().replace(/[^a-z0-9]/g, '')}`
    for (const f of LVZU_FORTUNES) {
      await prisma.fortune.create({
        data: {
          templeId,
          serialNo: f.serialNo,
          title: f.title,
          level: f.level,
          poem: f.poem,
          interpretation: f.interpretation,
          source: f.source,
          category: f.category,
        },
      })
    }
  }

  console.log('创建祈福商品...')
  const products = [
    { name: '清香三支', description: '由宫观统一代为敬香，表达敬神心意。', price: 100, category: 'incense', sort: 1 },
    { name: '供灯一盏', description: '在指定位置点灯，象征智慧光明、照破迷暗。', price: 1000, category: 'lamp', sort: 2 },
    { name: '平安符', description: '道观开光平安符，随身佩戴，祈愿平安。', price: 300, category: 'blessing', sort: 3 },
    { name: '财神疏文', description: '填写祈福疏文，焚化供养，表达心愿。', price: 500, category: 'blessing', sort: 4 },
    { name: '太岁符', description: '值年太岁符，化解犯太岁，祈愿顺遂。', price: 800, category: 'blessing', sort: 5 },
    { name: '文昌塔', description: '供奉文昌帝君，祈愿学业进步、事业有成。', price: 600, category: 'blessing', sort: 6 },
    { name: '全家福香', description: '为全家祈福，阖家安康，万事如意。', price: 300, category: 'incense', sort: 7 },
    { name: '太极挂件', description: '太极八卦挂件，挂于家中，镇宅辟邪（文化象征）。', price: 800, category: 'blessing', sort: 8 },
  ]

  for (const t of DAOGUAN_DATA.slice(0, 10)) {
    const templeId = `t_${t.shortName.toLowerCase().replace(/[^a-z0-9]/g, '')}`
    for (const p of products) {
      await prisma.product.create({
        data: {
          ...p,
          templeId,
          coverImage: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(p.name + ', Taoist offering, traditional chinese style, incense, taoist talisman')}&image_size=square_hd`,
        },
      })
    }
  }

  console.log(`创建 ${DAO_FESTIVALS.length} 个道教节日日历事件...`)
  const year = new Date().getFullYear()
  for (const e of DAO_FESTIVALS) {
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

  console.log('创建徽章数据（道教称谓）...')
  const badges = [
    { code: 'xinshi', name: '初入道门', description: '初次来到数字道观，结下道缘', icon: '☯️', type: 'newcomer', pointsReq: 0, levelReq: 1, sort: 1, condition: '首次登录' },
    { code: 'jushi', name: '居士', description: '经常参与道教文化活动，成为在家修行者', icon: '📿', type: 'devotee', pointsReq: 100, levelReq: 2, sort: 2, condition: '达到2级（100功德）' },
    { code: 'qingxiu', name: '清修道人', description: '坚持签到，持之以恒，清净修行', icon: '🌿', type: 'diligent', pointsReq: 300, levelReq: 3, sort: 3, condition: '达到3级（300功德）' },
    { code: 'sanhuan', name: '三皈弟子', description: '皈依道经师三宝，成为正式弟子', icon: '🕯️', type: 'devotee', pointsReq: 500, levelReq: 3, sort: 4, condition: '达到3级（500功德）' },
    { code: 'dujing', name: '穷经问道', description: '阅读多篇道教文化经典，博学广闻', icon: '📚', type: 'scholar', pointsReq: 800, levelReq: 4, sort: 5, condition: '达到4级（800功德）' },
    { code: 'chuxiuxing', name: '初修行者', description: '抽签满50次，不断探索人生真谛', icon: '🎋', type: 'collector', pointsReq: 1000, levelReq: 4, sort: 6, condition: '达到4级（1000功德）' },
    { code: 'daozhang', name: '道长', description: '功德深厚，道行精深，可为他人解惑', icon: '🗡️', type: 'senior', pointsReq: 3000, levelReq: 6, sort: 7, condition: '达到6级（3000功德）' },
    { code: 'zhenren', name: '真人', description: '功德圆满，修真得道，位列仙班', icon: '✨', type: 'guardian', pointsReq: 10000, levelReq: 8, sort: 8, condition: '达到8级（10000功德）' },
  ]

  for (const b of badges) {
    await prisma.badge.upsert({
      where: { code: b.code },
      update: b,
      create: b,
    })
  }

  console.log('创建示例订单...')
  const firstTempleId = `t_${DAOGUAN_DATA[0].shortName.toLowerCase().replace(/[^a-z0-9]/g, '')}`
  const firstProducts = await prisma.product.findMany({ where: { templeId: firstTempleId } })

  const demoOrders = [
    { totalAmount: 600, status: 'done', items: [{ productIdx: 0, qty: 1, price: 100 }, { productIdx: 2, qty: 1, price: 500 }] },
    { totalAmount: 1000, status: 'paid', items: [{ productIdx: 1, qty: 1, price: 1000 }] },
    { totalAmount: 300, status: 'done', items: [{ productIdx: 2, qty: 1, price: 300 }] },
  ]

  for (const order of demoOrders) {
    const newOrder = await prisma.order.create({
      data: {
        orderNo: 'DG' + Date.now() + Math.random().toString(36).slice(2, 6).toUpperCase(),
        userId: 'u_demo',
        templeId: firstTempleId,
        totalAmount: order.totalAmount,
        status: order.status,
        payMethod: order.status !== 'pending' ? 'wechat' : null,
        payTime: order.status !== 'pending' ? new Date() : null,
        fulfillTime: order.status === 'done' ? new Date() : null,
        doneTime: order.status === 'done' ? new Date() : null,
        blessing: '愿道祖护佑，平安顺遂',
        items: {
          create: order.items.map(item => ({
            productId: firstProducts[item.productIdx].id,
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
          templeId: firstTempleId,
          orderId: newOrder.id,
          type: 'income',
          amount: order.totalAmount,
          balance: order.totalAmount,
          remark: '祈福订单收入',
        },
      })
    }
  }

  console.log('')
  console.log('========================================')
  console.log('  数字道观 Seed 完成！')
  console.log('========================================')
  console.log('')
  console.log('演示账号：')
  console.log('  平台管理员：admin / admin123456')
  console.log('  宫观管理员：daoguan / daoguan123456')
  console.log('  体验用户：u_demo（微信 code=demo）')
  console.log('')
  console.log('数据统计：')
  console.log(`  宫观：${DAOGUAN_DATA.length} 座`)
  console.log(`  吕祖灵签：${LVZU_FORTUNES.length} 支`)
  console.log(`  道教节日：${DAO_FESTIVALS.length} 个`)
  console.log(`  祈福商品：${products.length} 种`)
  console.log(`  徽章：${badges.length} 种`)
  console.log('')
  console.log('重点宫观：')
  DAOGUAN_DATA.slice(0, 5).forEach((t, i) => {
    console.log(`  ${i + 1}. ${t.name}（${t.city}·${t.school}）`)
  })
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
