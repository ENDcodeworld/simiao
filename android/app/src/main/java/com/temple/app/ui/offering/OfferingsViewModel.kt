package com.temple.app.ui.offering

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

@HiltViewModel
class OfferingsViewModel @Inject constructor(
    private val repo: TempleRepository
) : ViewModel() {
    private val _temples = MutableStateFlow<List<Temple>>(emptyList())
    val temples: StateFlow<List<Temple>> = _temples.asStateFlow()

    init { load() }

    fun load() = viewModelScope.launch {
        runCatching { _temples.value = repo.list().list }
    }
}
