# Android 端开发文档

> 路径：`android/`。Kotlin + Jetpack Compose + Hilt + Retrofit。

## 0. 启动

```bash
cd android
./gradlew :app:assembleDebug
# 产物：app/build/outputs/apk/debug/app-debug.apk
```

环境要求：
- Android Studio Hedgehog (2023.1) 及以上
- JDK 17
- Android SDK 34、minSdk 24

## 1. 模块结构

```
com.temple.app
├── MainActivity.kt              # 单 Activity 入口
├── TempleApp.kt                 # Application
├── data/
│   ├── api/                     # Retrofit 接口
│   │   ├── ApiService.kt
│   │   └── dto/                 # 数据传输对象
│   ├── repo/                    # Repository
│   │   ├── TempleRepository.kt
│   │   ├── FortuneRepository.kt
│   │   └── OfferingRepository.kt
│   └── local/                   # 本地存储（DataStore）
├── domain/
│   └── model/                   # 领域模型
├── ui/
│   ├── theme/                   # 主题
│   ├── nav/                     # 导航
│   ├── home/                    # 首页
│   ├── temple/                  # 寺庙
│   ├── fortune/                 # 抽签
│   ├── ai/                      # AI 解读
│   ├── offering/                # 供奉
│   ├── order/                   # 订单
│   └── me/                      # 个人中心
└── di/                          # Hilt 模块
```

## 2. 关键依赖（`app/build.gradle.kts`）

```kotlin
dependencies {
    implementation("androidx.core:core-ktx:1.12.0")
    implementation("androidx.activity:activity-compose:1.8.2")
    implementation(platform("androidx.compose:compose-bom:2024.02.00"))
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.7.0")
    implementation("androidx.navigation:navigation-compose:2.7.7")

    implementation("com.squareup.retrofit2:retrofit:2.9.0")
    implementation("com.squareup.retrofit2:converter-moshi:2.9.0")
    implementation("com.squareup.okhttp3:logging-interceptor:4.12.0")
    implementation("com.squareup.moshi:moshi-kotlin:1.15.1")

    implementation("com.google.dagger:hilt-android:2.50")
    kapt("com.google.dagger:hilt-android-compiler:2.50")
    implementation("androidx.hilt:hilt-navigation-compose:1.1.0")

    implementation("io.coil-kt:coil-compose:2.5.0")

    implementation("com.journeyapps:zxing-android-embedded:4.3.0")
    implementation("com.google.mlkit:barcode-scanning:17.2.0")
}
```

## 3. 屏幕与导航

使用 `NavHost` + 字符串路由：

| 路由 | 页面 | 入参 |
|------|------|------|
| `home` | 首页 | - |
| `temples` | 寺庙列表 | - |
| `temple/{id}` | 寺庙详情 | id |
| `fortune/draw` | 抽签 | - |
| `fortune/{id}` | 签文详情 | id |
| `ai` | AI 解读 | - |
| `offerings` | 供奉 | - |
| `offerings/{templeId}` | 选品 | templeId |
| `checkout` | 下单 | - |
| `orders` | 我的订单 | - |
| `order/{id}` | 订单详情 | id |
| `me` | 个人中心 | - |
| `scan` | 扫码 | - |

## 4. 关键页面

### 4.1 首页
- TopAppBar：Logo + 城市选择
- Banner 轮播
- 4 个快捷入口：解签、寺庙、供奉、解读
- 滚动列表：推荐寺庙

### 4.2 抽签
1. 顶部插画（祥云 + 签筒）
2. 输入框：想说点什么（可选）
3. 大按钮"诚心求签" → 转盘动画 3 秒
4. 弹出结果：签诗 + 文化解读 + AI 解读按钮
5. 底部固定："本平台仅作文化展示"

### 4.3 扫码
- 调起相机权限
- `ML Kit Barcode` 识别
- 解析 URL `/fortune/{id}` 或 `/temple/{id}` → 跳转

### 4.4 供奉
- 选寺庙 → 选商品 → 数量 → 祈福语
- 提交 → Loading → 订单详情

## 5. API 对接

`ApiService.kt`：

```kotlin
interface ApiService {
    @GET("temples")
    suspend fun listTemples(
        @Query("city") city: String? = null,
        @Query("page") page: Int = 1,
        @Query("pageSize") pageSize: Int = 20
    ): ApiResponse<TempleListData>

    @POST("fortunes/draw")
    suspend fun drawFortune(
        @Body req: DrawFortuneRequest
    ): ApiResponse<DrawFortuneData>

    @POST("ai/interpret")
    suspend fun interpret(
        @Body req: AiInterpretRequest
    ): ApiResponse<AiInterpretData>

    @POST("offerings/orders")
    suspend fun createOrder(
        @Header("Idempotency-Key") idempotencyKey: String,
        @Body req: CreateOrderRequest
    ): ApiResponse<CreateOrderData>
}
```

## 6. Hilt 注入

`NetworkModule.kt`：

```kotlin
@Module
@InstallIn(SingletonComponent::class)
object NetworkModule {
    @Provides @Singleton
    fun provideOkHttp(): OkHttpClient = OkHttpClient.Builder()
        .addInterceptor(AuthInterceptor(tokenProvider))
        .addInterceptor(HttpLoggingInterceptor().apply {
            level = HttpLoggingInterceptor.Level.BODY
        })
        .build()

    @Provides @Singleton
    fun provideRetrofit(client: OkHttpClient): Retrofit = Retrofit.Builder()
        .baseUrl(BuildConfig.API_BASE_URL)
        .client(client)
        .addConverterFactory(MoshiConverterFactory.create())
        .build()

    @Provides @Singleton
    fun provideApi(retrofit: Retrofit): ApiService =
        retrofit.create(ApiService::class.java)
}
```

## 7. 主题

`ui/theme/Color.kt`：

```kotlin
val TempleRed = Color(0xFF8B1A1A)
val Gold      = Color(0xFFC9A96E)
val Cream     = Color(0xFFF8F4EC)
val Ink       = Color(0xFF1A1A1A)
```

## 8. 权限

`AndroidManifest.xml`：
```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-feature android:name="android.hardware.camera" android:required="false" />
```

## 9. ProGuard

发布构建保留：
- Retrofit / Moshi 注解
- DTO 数据类
- Hilt 生成代码

