package com.temple.app.data.api

import com.temple.app.data.api.dto.*
import retrofit2.Response
import retrofit2.http.*

interface ApiService {
    @POST("auth/wechat-login")
    suspend fun login(@Body body: LoginRequest): ApiResponse<LoginData>

    @GET("auth/me")
    suspend fun me(): ApiResponse<Me>

    @GET("temples")
    suspend fun listTemples(
        @Query("city") city: String? = null,
        @Query("page") page: Int = 1,
        @Query("pageSize") pageSize: Int = 20
    ): ApiResponse<TempleListData>

    @GET("temples/{id}")
    suspend fun getTemple(@Path("id") id: String): ApiResponse<Temple>

    @POST("fortunes/draw")
    suspend fun drawFortune(@Body body: DrawFortuneRequest): ApiResponse<DrawFortuneData>

    @GET("fortunes/{id}")
    suspend fun getFortune(@Path("id") id: String): ApiResponse<Fortune>

    @POST("ai/interpret")
    suspend fun interpret(@Body body: AiInterpretRequest): ApiResponse<AiInterpretData>

    @GET("offerings/products")
    suspend fun listProducts(
        @Query("templeId") templeId: String? = null,
        @Query("category") category: String? = null
    ): ApiResponse<ProductListData>

    @POST("offerings/orders")
    suspend fun createOrder(
        @Header("Idempotency-Key") idempotencyKey: String,
        @Body body: CreateOrderRequest
    ): ApiResponse<CreateOrderData>

    @GET("offerings/orders")
    suspend fun myOrders(): ApiResponse<OrderListData>

    @GET("offerings/orders/{id}")
    suspend fun getOrder(@Path("id") id: String): ApiResponse<Order>

    @POST("offerings/orders/{id}/pay")
    suspend fun payOrder(@Path("id") id: String): ApiResponse<*>
}
