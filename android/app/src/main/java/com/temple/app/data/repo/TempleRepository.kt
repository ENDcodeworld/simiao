package com.temple.app.data.repo

import com.temple.app.data.api.ApiService
import com.temple.app.data.api.dto.Temple
import com.temple.app.data.api.dto.TempleListData
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class TempleRepository @Inject constructor(
    private val api: ApiService
) : BaseRepository() {
    suspend fun list(city: String? = null): TempleListData =
        call { api.listTemples(city = city) }

    suspend fun detail(id: String): Temple = call { api.getTemple(id) }
}
