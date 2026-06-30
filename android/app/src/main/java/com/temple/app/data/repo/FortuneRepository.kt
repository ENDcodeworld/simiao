package com.temple.app.data.repo

import com.temple.app.data.api.ApiService
import com.temple.app.data.api.dto.AiInterpretData
import com.temple.app.data.api.dto.DrawFortuneData
import com.temple.app.data.api.dto.DrawFortuneRequest
import com.temple.app.data.api.dto.AiInterpretRequest
import com.temple.app.data.api.dto.Fortune
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class FortuneRepository @Inject constructor(
    private val api: ApiService
) : BaseRepository() {
    suspend fun draw(question: String? = null, templeId: String? = null): DrawFortuneData =
        call { api.drawFortune(DrawFortuneRequest(templeId, question)) }

    suspend fun detail(id: String): Fortune = call { api.getFortune(id) }

    suspend fun interpret(fortuneId: String, question: String?, recordId: String?): AiInterpretData =
        call { api.interpret(AiInterpretRequest(fortuneId, question, recordId)) }
}
