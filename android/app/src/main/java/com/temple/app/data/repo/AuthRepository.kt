package com.temple.app.data.repo

import com.temple.app.data.api.ApiService
import com.temple.app.data.api.dto.LoginData
import com.temple.app.data.api.dto.LoginRequest
import com.temple.app.data.api.dto.Me
import com.temple.app.data.local.TokenStore
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class AuthRepository @Inject constructor(
    private val api: ApiService,
    private val tokenStore: TokenStore
) : BaseRepository() {
    suspend fun mockLogin(code: String = "demo"): LoginData {
        val d = call { api.login(LoginRequest(code, "体验用户")) }
        tokenStore.set(d.token)
        return d
    }

    suspend fun me(): Me = call { api.me() }

    suspend fun logout() = tokenStore.set(null)

    suspend fun isLoggedIn(): Boolean = tokenStore.get() != null
}
