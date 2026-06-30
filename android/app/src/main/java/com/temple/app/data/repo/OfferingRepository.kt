package com.temple.app.data.repo

import com.temple.app.data.api.ApiService
import com.temple.app.data.api.dto.*
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class OfferingRepository @Inject constructor(
    private val api: ApiService
) : BaseRepository() {

    suspend fun listProducts(templeId: String? = null): List<Product> =
        call { api.listProducts(templeId = templeId) }.list

    suspend fun createOrder(
        templeId: String,
        items: List<OrderItemReq>,
        blessing: String?
    ): CreateOrderData {
        val key = java.util.UUID.randomUUID().toString()
        return call { api.createOrder(key, CreateOrderRequest(templeId, items, blessing)) }
    }

    suspend fun myOrders(): List<Order> = call { api.myOrders() }.list

    suspend fun orderDetail(id: String): Order = call { api.getOrder(id) }

    suspend fun pay(id: String) = call { api.payOrder(id) }
}
