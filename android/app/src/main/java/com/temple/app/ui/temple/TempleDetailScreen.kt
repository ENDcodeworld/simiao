@file:OptIn(ExperimentalMaterial3Api::class)

package com.temple.app.ui.temple

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.navigation.NavController
import coil.compose.AsyncImage
import com.temple.app.data.api.dto.Spot
import com.temple.app.data.api.dto.Temple
import com.temple.app.ui.Routes
import com.temple.app.ui.common.CardSurface

@Composable
fun TempleDetailScreen(nav: NavController, id: String, vm: TempleDetailViewModel = hiltViewModel()) {
    val state by vm.state.collectAsStateWithLifecycle()
    LaunchedEffect(id) { vm.load(id) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
    ) {
        TopAppBar(
            title = { Text(state.temple?.name ?: "寺庙") },
            navigationIcon = { TextButton(onClick = { nav.popBackStack() }) { Text("‹ 返回") } }
        )
        when {
            state.loading -> Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { CircularProgressIndicator() }
            state.error != null -> Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { Text(state.error ?: "") }
            state.temple != null -> DetailBody(state.temple!!, nav)
        }
    }
}

@Composable
private fun DetailBody(t: Temple, nav: NavController) {
    var tab by remember { mutableStateOf(0) }
    LazyColumn(
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(180.dp)
                    .clip(RoundedCornerShape(16.dp))
                    .background(Color(0xFFEEDFC2))
            ) {
                if (!t.coverImage.isNullOrBlank()) {
                    AsyncImage(model = t.coverImage, contentDescription = t.name, contentScale = ContentScale.Crop, modifier = Modifier.fillMaxSize())
                }
            }
        }
        item {
            Column {
                Text(t.name, style = MaterialTheme.typography.titleLarge)
                Spacer(Modifier.height(2.dp))
                Text(t.address, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
        item {
            TabRow(selectedTabIndex = tab) {
                Tab(selected = tab == 0, onClick = { tab = 0 }, text = { Text("简介") })
                Tab(selected = tab == 1, onClick = { tab = 1 }, text = { Text("景点 ${t.spots?.size ?: 0}") })
                Tab(selected = tab == 2, onClick = { tab = 2 }, text = { Text("供奉") })
            }
        }
        when (tab) {
            0 -> item {
                CardSurface(Modifier.fillMaxWidth()) {
                    Text(t.description.orEmpty(), style = MaterialTheme.typography.bodyMedium)
                }
            }
            1 -> items(t.spots.orEmpty()) { s -> SpotItem(s) }
            2 -> item {
                CardSurface(Modifier.fillMaxWidth(), onClick = { nav.navigate(Routes.offeringSelect(t.id)) }) {
                    Text("前往供奉", style = MaterialTheme.typography.titleSmall)
                    Spacer(Modifier.height(4.dp))
                    Text("在线请香、供灯、祈福，寺庙统一代为办理。", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Spacer(Modifier.height(8.dp))
                    Text("进入 →", color = androidx.compose.ui.graphics.Color(0xFF8B1A1A))
                }
            }
        }
    }
}

@Composable
private fun SpotItem(s: Spot) {
    CardSurface(Modifier.fillMaxWidth()) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text(s.name, style = MaterialTheme.typography.titleSmall)
                Spacer(Modifier.height(4.dp))
                Text(s.description, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            OutlinedButton(onClick = { /* TODO 语音讲解 */ }, shape = RoundedCornerShape(50)) {
                Text("语音", color = androidx.compose.ui.graphics.Color(0xFF8B1A1A))
            }
        }
    }
}
