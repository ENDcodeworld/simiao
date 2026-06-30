# 数字寺庙 · Android 端

> Kotlin + Jetpack Compose + Hilt + Retrofit + ML Kit

## 启动

```bash
# 1. 确保 web 端已运行
cd ../web && npm run dev &   # 监听 3000 端口

# 2. 启动 Android
cd ../android
./gradlew :app:assembleDebug
# 产物：app/build/outputs/apk/debug/app-debug.apk
```

Android 模拟器访问宿主机用 `10.0.2.2`，已默认配在 `BuildConfig.API_BASE_URL`。
真机调试请改成局域网 IP。

## 目录

```
app/src/main/java/com/temple/app/
├── MainActivity.kt          # Compose 入口
├── TempleApp.kt             # Application
├── data/
│   ├── api/                 # Retrofit + DTO
│   ├── local/               # DataStore（Token）
│   └── repo/                # 仓库层
├── di/                      # Hilt 模块
└── ui/
    ├── theme/               # 主题
    ├── common/              # 公共组件
    ├── home/                # 首页
    ├── temple/              # 寺庙列表/详情
    ├── fortune/             # 抽签 + 详情 + AI
    ├── ai/                  # AI 解读
    ├── offering/            # 供奉
    ├── order/               # 订单
    ├── me/                  # 个人中心
    └── scan/                # 扫码
```

## 关键功能

- ✅ 扫码（ZXing + ML Kit）
- ✅ 抽签 + 签文详情 + AI 解读
- ✅ 寺庙列表 + 详情 + 导览
- ✅ 商品选择 + 订单 + 模拟支付
- ✅ 个人中心 + 登录
- ✅ 完整合规边界（前端禁用按钮 + 后端过滤）

## 演示流程

1. 启动 APP → 体验登录（自动调用 `mockLogin`）
2. 首页 → "立即求签" → 抽签 → AI 解读
3. 首页 → "供奉" → 选品 → 模拟支付
4. 首页 → "扫码" → 扫描签筒/寺庙二维码

## 权限

- INTERNET
- CAMERA（扫码）
- ACCESS_FINE_LOCATION（未来：附近寺庙）

## 合规

- 输入过滤：客户端 + 服务端双重
- 输出过滤：服务端 LLM 输出后再扫敏感词
- 用户协议 / 平台合规说明 入口
