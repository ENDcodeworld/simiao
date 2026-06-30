package com.temple.app.data.api.dto

import com.squareup.moshi.Json
import com.squareup.moshi.JsonClass

@JsonClass(generateAdapter = true)
data class ApiResponse<T>(
    val code: Int,
    val message: String,
    val data: T?
)

@JsonClass(generateAdapter = true)
data class TempleListData(
    val list: List<Temple>,
    val total: Int
)

@JsonClass(generateAdapter = true)
data class Temple(
    val id: String,
    val name: String,
    val shortName: String?,
    val description: String?,
    val address: String,
    val city: String,
    val longitude: Double,
    val latitude: Double,
    val coverImage: String?,
    @Json(name = "licenseNo") val licenseNo: String? = null,
    val status: String? = null,
    val spots: List<Spot>? = null
)

@JsonClass(generateAdapter = true)
data class Spot(
    val id: String,
    val templeId: String,
    val name: String,
    val description: String,
    val image: String? = null,
    val audioUrl: String? = null
)

@JsonClass(generateAdapter = true)
data class Fortune(
    val id: String,
    val serialNo: String,
    val level: String,
    val title: String,
    val poem: String,
    val interpretation: String,
    val source: String?,
    val category: String?
)

@JsonClass(generateAdapter = true)
data class DrawFortuneRequest(
    val templeId: String? = null,
    val userQuestion: String? = null
)

@JsonClass(generateAdapter = true)
data class DrawFortuneData(
    val fortune: Fortune,
    val recordId: String
)

@JsonClass(generateAdapter = true)
data class AiInterpretRequest(
    val fortuneId: String,
    val userQuestion: String? = null,
    val recordId: String? = null
)

@JsonClass(generateAdapter = true)
data class AiInterpretData(
    val text: String
)

@JsonClass(generateAdapter = true)
data class Product(
    val id: String,
    val templeId: String,
    val name: String,
    val description: String,
    val price: Int,
    val category: String,
    val coverImage: String? = null
)

@JsonClass(generateAdapter = true)
data class ProductListData(
    val list: List<Product>
)

@JsonClass(generateAdapter = true)
data class CreateOrderRequest(
    val templeId: String,
    val items: List<OrderItemReq>,
    val blessing: String? = null
)

@JsonClass(generateAdapter = true)
data class OrderItemReq(
    val productId: String,
    val quantity: Int
)

@JsonClass(generateAdapter = true)
data class CreateOrderData(
    val orderId: String,
    val orderNo: String,
    val total: Int
)

@JsonClass(generateAdapter = true)
data class Order(
    val id: String,
    val orderNo: String,
    val status: String,
    val totalAmount: Int,
    val payTime: String? = null,
    val blessing: String? = null,
    val proofImages: String? = null,
    val temple: OrderTemple,
    val items: List<OrderItem>
)

@JsonClass(generateAdapter = true)
data class OrderTemple(
    val id: String,
    val name: String
)

@JsonClass(generateAdapter = true)
data class OrderItem(
    val id: String,
    val price: Int,
    val quantity: Int,
    val product: OrderItemProduct
)

@JsonClass(generateAdapter = true)
data class OrderItemProduct(
    val name: String
)

@JsonClass(generateAdapter = true)
data class OrderListData(
    val list: List<Order>
)

@JsonClass(generateAdapter = true)
data class LoginRequest(
    val code: String,
    val nickname: String? = null
)

@JsonClass(generateAdapter = true)
data class LoginData(
    val token: String,
    val user: Me
)

@JsonClass(generateAdapter = true)
data class Me(
    val id: String,
    val nickname: String?,
    val avatar: String? = null,
    val role: String
)
