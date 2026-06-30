package com.temple.app.ui.fortune

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.temple.app.data.api.ApiException
import com.temple.app.data.api.dto.Fortune
import com.temple.app.data.repo.FortuneRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class FortuneDetailState(
    val loading: Boolean = false,
    val fortune: Fortune? = null,
    val aiText: String? = null,
    val error: String? = null
)

@HiltViewModel
class FortuneDetailViewModel @Inject constructor(
    private val repo: FortuneRepository
) : ViewModel() {
    private val _state = MutableStateFlow(FortuneDetailState())
    val state: StateFlow<FortuneDetailState> = _state.asStateFlow()

    fun load(id: String, recordId: String?) = viewModelScope.launch {
        _state.value = _state.value.copy(loading = true, error = null)
        try {
            val f = repo.detail(id)
            _state.value = _state.value.copy(loading = false, fortune = f)
        } catch (e: ApiException) {
            _state.value = _state.value.copy(loading = false, error = e.message)
        }
    }

    fun interpret(fortuneId: String, question: String?, recordId: String?) = viewModelScope.launch {
        _state.value = _state.value.copy(loading = true, error = null)
        try {
            val r = repo.interpret(fortuneId, question, recordId)
            _state.value = _state.value.copy(loading = false, aiText = r.text)
        } catch (e: ApiException) {
            _state.value = _state.value.copy(loading = false, error = e.message)
        }
    }
}
