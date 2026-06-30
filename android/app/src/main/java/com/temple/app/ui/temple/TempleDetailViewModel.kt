package com.temple.app.ui.temple

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.temple.app.data.api.dto.Temple
import com.temple.app.data.repo.TempleRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class TempleDetailState(
    val loading: Boolean = false,
    val temple: Temple? = null,
    val error: String? = null
)

@HiltViewModel
class TempleDetailViewModel @Inject constructor(
    private val repo: TempleRepository
) : ViewModel() {
    private val _state = MutableStateFlow(TempleDetailState())
    val state: StateFlow<TempleDetailState> = _state.asStateFlow()

    fun load(id: String) = viewModelScope.launch {
        _state.value = _state.value.copy(loading = true, error = null)
        runCatching { repo.detail(id) }
            .onSuccess { _state.value = TempleDetailState(temple = it) }
            .onFailure { _state.value = _state.value.copy(loading = false, error = it.message) }
    }
}
