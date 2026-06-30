@file:OptIn(ExperimentalMaterial3Api::class)

package com.temple.app.ui.fortune

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.navigation.NavController
import com.temple.app.data.api.dto.Fortune
import com.temple.app.ui.common.CardSurface
import com.temple.app.ui.common.ErrorText
import com.temple.app.ui.common.PrimaryButton

@Composable
fun FortuneDetailScreen(
    nav: NavController,
    fortuneId: String,
    recordId: String?,
    vm: FortuneDetailViewModel = hiltViewModel()
) {
    val state by vm.state.collectAsStateWithLifecycle()
    var question by remember { mutableStateOf("") }

    LaunchedEffect(fortuneId, recordId) { vm.load(fortuneId, recordId) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .verticalScroll(rememberScrollState())
    ) {
        TopAppBar(
            title = { Text(state.fortune?.title ?: "签文详情") },
            navigationIcon = { TextButton(onClick = { nav.popBackStack() }) { Text("‹ 返回") } }
        )
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            state.fortune?.let { FortuneCard(it) }
            CardSurface(Modifier.fillMaxWidth()) {
                Text("让小檀为您解读", style = MaterialTheme.typography.titleMedium)
                Spacer(Modifier.height(4.dp))
                Text(
                    "小檀是「数字寺庙」的文化助手，仅从传统典籍角度提供人文关怀。",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                Spacer(Modifier.height(12.dp))
                OutlinedTextField(
                    value = question,
                    onValueChange = { question = it },
                    modifier = Modifier.fillMaxWidth(),
                    label = { Text("说说您当下的困惑（选填）") },
                    maxLines = 4
                )
                Spacer(Modifier.height(8.dp))
                ErrorText(state.error)
                Spacer(Modifier.height(8.dp))
                PrimaryButton(
                    text = when {
                        state.loading -> "解读中…"
                        state.aiText != null -> "重新解读"
                        else -> "开始解读"
                    },
                    onClick = { vm.interpret(fortuneId, question.ifBlank { null }, recordId) },
                    enabled = !state.loading
                )
                state.aiText?.let {
                    Spacer(Modifier.height(12.dp))
                    CardSurface(Modifier.fillMaxWidth()) {
                        Text("小檀 · 解读", fontWeight = androidx.compose.ui.text.font.FontWeight.SemiBold)
                        Spacer(Modifier.height(4.dp))
                        Text(it, style = MaterialTheme.typography.bodyMedium)
                    }
                }
            }
        }
    }
}

@Composable
private fun FortuneCard(f: Fortune) {
    CardSurface(Modifier.fillMaxWidth()) {
        Text("第 ${f.serialNo} · ${f.level}签", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        Spacer(Modifier.height(2.dp))
        Text(f.title, style = MaterialTheme.typography.titleMedium)
        Spacer(Modifier.height(8.dp))
        Text(f.poem, style = MaterialTheme.typography.titleSmall)
        if (!f.source.isNullOrBlank()) {
            Spacer(Modifier.height(4.dp))
            Text("—— ${f.source}", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.fillMaxWidth(), textAlign = androidx.compose.ui.text.style.TextAlign.End)
        }
        Spacer(Modifier.height(8.dp))
        Text("文化释义", fontWeight = androidx.compose.ui.text.font.FontWeight.SemiBold)
        Spacer(Modifier.height(2.dp))
        Text(f.interpretation, style = MaterialTheme.typography.bodyMedium)
    }
}
