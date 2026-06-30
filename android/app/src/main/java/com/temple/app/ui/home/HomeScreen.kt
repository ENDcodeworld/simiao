package com.temple.app.ui.home

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.AutoStories
import androidx.compose.material.icons.outlined.LocalFireDepartment
import androidx.compose.material.icons.outlined.QrCodeScanner
import androidx.compose.material.icons.outlined.Favorite
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.navigation.NavController
import coil.compose.AsyncImage
import com.temple.app.data.api.dto.Temple
import com.temple.app.ui.Routes
import com.temple.app.ui.common.CardSurface
import com.temple.app.ui.common.ComplianceBanner
import com.temple.app.ui.theme.Gold
import com.temple.app.ui.theme.TempleRed

@Composable
fun HomeScreen(nav: NavController, vm: HomeViewModel = hiltViewModel()) {
    val temples by vm.temples.collectAsStateWithLifecycle()

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .padding(horizontal = 16.dp),
        contentPadding = PaddingValues(top = 16.dp, bottom = 32.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(20.dp))
                    .background(
                        Brush.linearGradient(
                            listOf(TempleRed, Color(0xFF6F1414))
                        )
                    )
                    .padding(20.dp)
            ) {
                Column {
                    Text("文化 · 便民 · 公益", color = Gold.copy(alpha = 0.9f), style = MaterialTheme.typography.bodySmall)
                    Spacer(Modifier.height(6.dp))
                    Text(
                        "亲近千年文化\n数字便利生活",
                        color = Color.White,
                        style = MaterialTheme.typography.titleLarge
                    )
                    Spacer(Modifier.height(8.dp))
                    Text(
                        "扫码解签、AI 文化解读、线上供奉、寺庙导览",
                        color = Color.White.copy(alpha = 0.85f),
                        style = MaterialTheme.typography.bodySmall
                    )
                    Spacer(Modifier.height(12.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(
                            onClick = { nav.navigate(Routes.DRAW) },
                            shape = RoundedCornerShape(50),
                            colors = ButtonDefaults.buttonColors(containerColor = Color.White, contentColor = TempleRed)
                        ) { Text("立即求签") }
                        OutlinedButton(
                            onClick = { nav.navigate(Routes.TEMPLES) },
                            shape = RoundedCornerShape(50),
                            border = ButtonDefaults.outlinedButtonBorder.copy(width = 1.dp)
                        ) { Text("浏览寺庙", color = Color.White) }
                    }
                }
            }
        }
        item { QuickEntries(nav) }
        item { ComplianceBanner(Modifier.fillMaxWidth()) }
        item {
            Row(
                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text("名刹巡礼", style = MaterialTheme.typography.titleMedium)
                TextButton(onClick = { nav.navigate(Routes.TEMPLES) }) { Text("查看全部", color = TempleRed) }
            }
        }
        items(temples) { t -> TempleItem(t) { nav.navigate(Routes.templeDetail(t.id)) } }
        item {
            CardSurface(Modifier.fillMaxWidth()) {
                Text("关于本平台", fontWeight = androidx.compose.ui.text.font.FontWeight.SemiBold)
                Spacer(Modifier.height(6.dp))
                Text(
                    "「数字寺庙」为传统文化机构（寺庙、宫观）提供数字化经营工具。提供扫码解签、AI 文化解读、线上供奉、寺庙导览等便民服务，不参与、不宣扬任何封建迷信活动。",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }
    }
}

@Composable
private fun QuickEntries(nav: NavController) {
    val items = listOf(
        Triple("求签", Icons.Outlined.LocalFireDepartment, Routes.DRAW),
        Triple("解读", Icons.Outlined.AutoStories, Routes.AI),
        Triple("供奉", Icons.Outlined.Favorite, Routes.OFFERINGS),
        Triple("扫码", Icons.Outlined.QrCodeScanner, Routes.SCAN),
    )
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        items.forEach { (label, icon, route) ->
            CardSurface(
                modifier = Modifier.weight(1f),
                onClick = { nav.navigate(route) }
            ) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier.fillMaxWidth().padding(vertical = 8.dp)
                ) {
                    Icon(icon, null, tint = TempleRed)
                    Spacer(Modifier.height(4.dp))
                    Text(label, style = MaterialTheme.typography.bodySmall)
                }
            }
        }
    }
}

@Composable
private fun TempleItem(t: Temple, onClick: () -> Unit) {
    CardSurface(modifier = Modifier.fillMaxWidth(), onClick = onClick) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(
                modifier = Modifier
                    .size(72.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(Color(0xFFEEDFC2))
            ) {
                if (!t.coverImage.isNullOrBlank()) {
                    AsyncImage(
                        model = t.coverImage,
                        contentDescription = t.name,
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.fillMaxSize()
                    )
                }
            }
            Spacer(Modifier.width(12.dp))
            Column(Modifier.weight(1f)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(t.name, style = MaterialTheme.typography.titleSmall)
                    Spacer(Modifier.width(6.dp))
                    AssistChip(
                        onClick = {},
                        label = { Text(t.city, style = MaterialTheme.typography.bodySmall) },
                        colors = AssistChipDefaults.assistChipColors(
                            containerColor = Gold.copy(alpha = 0.18f),
                            labelColor = TempleRed
                        )
                    )
                }
                Spacer(Modifier.height(4.dp))
                Text(
                    t.description.orEmpty(),
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 2
                )
            }
        }
    }
}
