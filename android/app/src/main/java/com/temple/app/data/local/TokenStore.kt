package com.temple.app.data.local

import android.content.Context
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.flow.first
import javax.inject.Inject
import javax.inject.Singleton

private val Context.dataStore by preferencesDataStore(name = "temple")

@Singleton
class TokenStore @Inject constructor(
    @ApplicationContext private val context: Context
) {
    private val KEY = stringPreferencesKey("token")

    suspend fun get(): String? = context.dataStore.data.first()[KEY]
    suspend fun set(value: String?) {
        context.dataStore.edit { p ->
            if (value == null) p.remove(KEY) else p[KEY] = value
        }
    }
}
