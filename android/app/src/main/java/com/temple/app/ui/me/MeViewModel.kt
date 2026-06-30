package com.temple.app.ui.me

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.temple.app.data.api.dto.Me
import com.temple.app.data.repo.AuthRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class MeViewModel @Inject constructor(
    private val auth: AuthRepository
) : ViewModel() {
    private val _me = MutableStateFlow<Me?>(null)
    val me: StateFlow<Me?> = _me.asStateFlow()

    private val _loggedIn = MutableStateFlow(false)
    val loggedIn: StateFlow<Boolean> = _loggedIn.asStateFlow()

    fun refresh() = viewModelScope.launch {
        val has = auth.isLoggedIn()
        _loggedIn.value = has
        if (has) {
            runCatching { _me.value = auth.me() }
        }
    }

    fun loginDemo() = viewModelScope.launch {
        runCatching { auth.mockLogin() }
        refresh()
    }

    fun logout() = viewModelScope.launch {
        auth.logout()
        _loggedIn.value = false
        _me.value = null
    }
}
