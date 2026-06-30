package com.temple.app.ui.offering

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.temple.app.data.api.ApiException
import com.temple.app.data.api.dto.OrderItemReq
import com.temple.app.data.api.dto.Product
import com.temple.app.data.repo.AuthRepository
import com.temple.app.data.repo.OfferingRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import javax.inject.Inject

data class OfferingSelectState(
    val products: List<Product> = emptyList(),
    val cart: Map<String, Int> = emptyMap(),
    val loading: Boolean = false,
    val error: String? = null
) {
    val total: Int get() = products.filter { cart[it.id] != null && cart[it.id]!! > 0 }
        .sumOf { it.price * cart[it.id]!! }
    val totalQty: Int get() = cart.values.sum()
}

@HiltViewModel
class OfferingSelectViewModel @Inject constructor(
    private val repo: OfferingRepository,
    private val auth: AuthRepository
) : ViewModel() {
    private val _state = MutableStateFlow(OfferingSelectState())
    val state: StateFlow<OfferingSelectState> = _state.asStateFlow()
    private var templeId: String = ""

    fun load(templeId: String) = viewModelScope.launch {
        this@OfferingSelectViewModel.templeId = templeId
        _state.update { it.copy(loading = true, error = null) }
        try {
            val list = repo.listProducts(templeId)
            _state.update { it.copy(products = list, loading = false) }
        } catch (e: ApiException) {
            _state.update { it.copy(loading = false, error = e.message) }
        }
    }

    fun changeQty(id: String, delta: Int) {
        _state.update {
            val next = (it.cart[id] ?: 0) + delta
            val c = it.cart.toMutableMap()
            if (next <= 0) c.remove(id) else c[id] = next.coerceAtMost(99)
            it.copy(cart = c)
        }
    }

    fun checkout(blessing: String, onOk: (String) -> Unit) = viewModelScope.launch {
        _state.update { it.copy(loading = true, error = null) }
        try {
            if (!auth.isLoggedIn()) {
                // 演示环境：自动登录
                auth.mockLogin()
            }
            val items = _state.value.cart.filterValues { it > 0 }
                .map { OrderItemReq(it.key, it.value) }
            val r = repo.createOrder(templeId, items, blessing.ifBlank { null })
            onOk(r.orderId)
            _state.update { OfferingSelectState() } // 重置
        } catch (e: ApiException) {
            _state.update { it.copy(loading = false, error = e.message) }
        }
    }
}
