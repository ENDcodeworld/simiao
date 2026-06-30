package com.temple.app.ui.temple

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.temple.app.data.api.dto.Temple
import com.temple.app.data.repo.TempleRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class TemplesViewModel @Inject constructor(
    private val repo: TempleRepository
) : ViewModel() {
    private val _all = MutableStateFlow<List<Temple>>(emptyList())
    private val _selectedCity = MutableStateFlow("全部")

    val selectedCity: StateFlow<String> = _selectedCity.asStateFlow()
    val cities: StateFlow<List<String>> = _all
        .map { listOf("全部") + it.map { t -> t.city }.distinct() }
        .stateIn(viewModelScope, SharingStarted.Lazily, listOf("全部"))

    val filtered: StateFlow<List<Temple>> = combine(_all, _selectedCity) { list, c ->
        if (c == "全部") list else list.filter { it.city == c }
    }.stateIn(viewModelScope, SharingStarted.Lazily, emptyList())

    init { load() }

    fun load() = viewModelScope.launch {
        runCatching { _all.value = repo.list().list }
    }

    fun selectCity(c: String) { _selectedCity.value = c }
}
