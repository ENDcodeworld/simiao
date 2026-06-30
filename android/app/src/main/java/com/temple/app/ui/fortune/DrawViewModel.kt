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

data class DrawState(
    val loading: Boolean = false,
    val result: Fortune? = null,
    val recordId: String? = null,
    val error: String? = null
)

@HiltViewModel
class DrawViewModel @Inject constructor(
    private val repo: FortuneRepository
) : ViewModel() {
    private val _state = MutableStateFlow(DrawState())
    val state: StateFlow<DrawState> = _state.asStateFlow()

    fun draw(question: String?) = viewModelScope.launch {
        _state.value = _state.value.copy(loading = true, error = null)
        try {
            val r = repo.draw(question)
            _state.value = DrawState(result = r.fortune, recordId = r.recordId)
        } catch (e: ApiException) {
            _state.value = _state.value.copy(loading = false, error = e.message)
        }
    }

    fun reset() {
        _state.value = DrawState()
    }
}
