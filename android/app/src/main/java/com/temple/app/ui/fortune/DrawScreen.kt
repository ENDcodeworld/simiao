@file:OptIn(ExperimentalMaterial3Api::class)

package com.temple.app.ui.fortune

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.navigation.NavController
import com.temple.app.data.api.dto.Fortune
import com.temple.app.ui.Routes
import com.temple.app.ui.common.CardSurface
import com.temple.app.ui.common.ErrorText
import com.temple.app.ui.common.PrimaryButton
import com.temple.app.ui.theme.Gold
import com.temple.app.ui.theme.TempleRed

@Composable
fun DrawScreen(nav: NavController, vm: DrawViewModel = hiltViewModel()) {
    val state by vm.state.collectAsStateWithLifecycle()
    var question by remember { mutableStateOf("") }

    if (state.result != null) {
        ResultView(
            fortune = state.result!!,
            onAgain = { vm.reset() },
            onAi = { nav.navigate(Routes.fortuneDetail(state.result!!.id, state.recordId)) }
        )
        return
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .verticalScroll(rememberScrollState())
    ) {
        TopAppBar(title = { Text("诚心求签") })
        Column(modifier = Modifier.padding(16.dp)) {
            CardSurface(Modifier.fillMaxWidth()) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier.fillMaxWidth().padding(vertical = 12.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(64.dp)
                            .clip(RoundedCornerShape(50))
                            .background(TempleRed.copy(alpha = 0.1f)),
                        contentAlignment = Alignment.Center
                    ) { Text("签", color = TempleRed, fontSize = 28.sp) }
                    Spacer(Modifier.height(12.dp))
                    Text("洗心静意，诚心求签", style = MaterialTheme.typography.titleMedium)
                    Spacer(Modifier.height(4.dp))
                    Text(
                        "心诚则灵。签诗为传统典籍内容，仅作文化体验。",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Spacer(Modifier.height(16.dp))
                    OutlinedTextField(
                        value = question,
                        onValueChange = { question = it },
                        modifier = Modifier.fillMaxWidth(),
                        label = { Text("您可写下当下的困惑（选填）") },
                        placeholder = { Text("如：最近工作压力大，想静下心来…") },
                        maxLines = 4
                    )
                    Spacer(Modifier.height(8.dp))
                    ErrorText(state.error)
                    Spacer(Modifier.height(16.dp))
                    PrimaryButton(
                        text = if (state.loading) "求签中…" else "诚心求签",
                        onClick = { vm.draw(question.ifBlank { null }) },
                        enabled = !state.loading
                    )
                }
            }
        }
    }
}

@Composable
private fun ResultView(
    fortune: Fortune,
    onAgain: () -> Unit,
    onAi: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .verticalScroll(rememberScrollState())
            .padding(16.dp)
    ) {
        TextButton(onClick = onAgain) { Text("← 再求一签") }
        CardSurface(Modifier.fillMaxWidth()) {
            Column(Modifier.fillMaxWidth()) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(12.dp))
                        .background(Brush.linearGradient(listOf(TempleRed, Color(0xFF6F1414))))
                        .padding(20.dp)
                ) {
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text("第 ${fortune.serialNo}", color = Gold.copy(alpha = 0.9f), style = MaterialTheme.typography.bodySmall)
                        Spacer(Modifier.height(4.dp))
                        Text(fortune.title, color = Color.White, style = MaterialTheme.typography.titleLarge)
                        Spacer(Modifier.height(6.dp))
                        AssistChip(
                            onClick = {},
                            label = { Text("${fortune.level}签") },
                            colors = AssistChipDefaults.assistChipColors(
                                containerColor = Color.White.copy(alpha = 0.2f),
                                labelColor = Color.White
                            )
                        )
                    }
                }
                Spacer(Modifier.height(12.dp))
                Text(
                    fortune.poem,
                    style = MaterialTheme.typography.titleSmall.copy(fontSize = 18.sp, lineHeight = 30.sp),
                    modifier = Modifier.padding(horizontal = 8.dp)
                )
                if (!fortune.source.isNullOrBlank()) {
                    Spacer(Modifier.height(4.dp))
                    Text(
                        "—— ${fortune.source}",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.fillMaxWidth(),
                        textAlign = androidx.compose.ui.text.style.TextAlign.End
                    )
                }
                Spacer(Modifier.height(12.dp))
                CardSurface(Modifier.fillMaxWidth()) {
                    Text("文化释义", fontWeight = androidx.compose.ui.text.font.FontWeight.SemiBold)
                    Spacer(Modifier.height(4.dp))
                    Text(fortune.interpretation, style = MaterialTheme.typography.bodyMedium)
                }
                Spacer(Modifier.height(12.dp))
                PrimaryButton(text = "查看 AI 解读", onClick = onAi)
            }
        }
        Spacer(Modifier.height(12.dp))
        Text(
            "抽签为随机抽取，仅作文化体验。谨祝身心安泰、善缘广结。",
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            modifier = Modifier.fillMaxWidth(),
            textAlign = androidx.compose.ui.text.style.TextAlign.Center
        )
    }
}

