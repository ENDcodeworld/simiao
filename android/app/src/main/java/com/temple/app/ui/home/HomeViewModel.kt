package com.temple.app.ui.home

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.temple.app.data.api.ApiException
import com.temple.app.data.api.dto.Temple
import com.temple.app.data.repo.TempleRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class HomeViewModel @Inject constructor(
    private val repo: TempleRepository
) : ViewModel() {
    private val _temples = MutableStateFlow<List<Temple>>(emptyList())
    val temples: StateFlow<List<Temple>> = _temples

    private val _error = MutableStateFlow<String?>(null)
    val error: StateFlow<String?> = _error

    init { load() }

    fun load() = viewModelScope.launch {
        try {
            _temples.value = repo.list().list.take(4)
        } catch (e: ApiException) {
            _error.value = e.message
        }
    }
}
