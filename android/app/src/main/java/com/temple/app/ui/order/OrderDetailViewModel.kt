package com.temple.app.ui.order

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.temple.app.data.api.ApiException
import com.temple.app.data.api.dto.Order
import com.temple.app.data.repo.OfferingRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import javax.inject.Inject

data class OrderDetailState(
    val loading: Boolean = false,
    val order: Order? = null,
    val paying: Boolean = false,
    val error: String? = null
)

@HiltViewModel
class OrderDetailViewModel @Inject constructor(
    private val repo: OfferingRepository
) : ViewModel() {
    private val _state = MutableStateFlow(OrderDetailState())
    val state: StateFlow<OrderDetailState> = _state.asStateFlow()

    fun load(id: String) = viewModelScope.launch {
        _state.value = _state.value.copy(loading = true, error = null)
        try {
            val o = repo.orderDetail(id)
            _state.value = _state.value.copy(loading = false, order = o)
        } catch (e: ApiException) {
            _state.value = _state.value.copy(loading = false, error = e.message)
        }
    }

    fun pay(id: String) = viewModelScope.launch {
        _state.update { it.copy(paying = true, error = null) }
        try {
            repo.pay(id)
            val o = repo.orderDetail(id)
            _state.update { it.copy(paying = false, order = o) }
        } catch (e: ApiException) {
            _state.update { it.copy(paying = false, error = e.message) }
        }
    }
}
