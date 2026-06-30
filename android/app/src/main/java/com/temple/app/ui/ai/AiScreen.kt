@file:OptIn(ExperimentalMaterial3Api::class)

package com.temple.app.ui.ai

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.navigation.NavController
import com.temple.app.ui.common.CardSurface
import com.temple.app.ui.common.ErrorText
import com.temple.app.ui.common.PrimaryButton

@Composable
fun AiScreen(nav: NavController, vm: AiViewModel = hiltViewModel()) {
    val state by vm.state.collectAsStateWithLifecycle()
    var q by remember { mutableStateOf("") }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .verticalScroll(rememberScrollState())
    ) {
        TopAppBar(title = { Text("AI 文化解读") })
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            CardSurface(Modifier.fillMaxWidth()) {
                Text("说说您的困惑", style = MaterialTheme.typography.titleMedium)
                Spacer(Modifier.height(4.dp))
                Text(
                    "小檀会从传统文化角度，引用典故、劝人向善。Ta 不做预测、不算命。",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                Spacer(Modifier.height(12.dp))
                OutlinedTextField(
                    value = q,
                    onValueChange = { q = it },
                    modifier = Modifier.fillMaxWidth(),
                    label = { Text("您的困惑") },
                    placeholder = { Text("如：最近总感觉心浮气躁，如何安顿身心？") },
                    maxLines = 6
                )
                Spacer(Modifier.height(8.dp))
                ErrorText(state.error)
                Spacer(Modifier.height(8.dp))
                PrimaryButton(
                    text = if (state.loading) "解读中…" else "请教小檀",
                    onClick = { vm.ask(q) },
                    enabled = !state.loading && q.isNotBlank()
                )
            }
            state.text?.let {
                CardSurface(Modifier.fillMaxWidth()) {
                    Text("小檀 · 解读", fontWeight = androidx.compose.ui.text.font.FontWeight.SemiBold)
                    Spacer(Modifier.height(4.dp))
                    Text(it, style = MaterialTheme.typography.bodyMedium)
                }
            }
        }
    }
}
