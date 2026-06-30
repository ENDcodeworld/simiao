package com.temple.app.data.repo

import com.temple.app.data.api.ApiException
import com.temple.app.data.api.ApiService
import com.temple.app.data.api.dto.ApiResponse
import retrofit2.HttpException

abstract class BaseRepository {
    protected suspend fun <T> call(block: suspend () -> ApiResponse<T>): T {
        return try {
            val r = block()
            if (r.code != 0) throw ApiException(r.code, r.message)
            r.data ?: throw ApiException(500000, "empty data")
        } catch (e: HttpException) {
            throw ApiException(e.code(), "网络错误 ${e.code()}")
        } catch (e: ApiException) {
            throw e
        } catch (e: Exception) {
            throw ApiException(500000, e.message ?: "未知错误")
        }
    }
}
