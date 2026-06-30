@file:OptIn(ExperimentalMaterial3Api::class)

package com.temple.app.ui.temple

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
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
import com.temple.app.data.api.dto.Temple
import com.temple.app.ui.Routes
import com.temple.app.ui.common.CardSurface

@Composable
fun TemplesScreen(nav: NavController, vm: TemplesViewModel = hiltViewModel()) {
    val list by vm.filtered.collectAsStateWithLifecycle()
    val cities by vm.cities.collectAsStateWithLifecycle()
    val selectedCity by vm.selectedCity.collectAsStateWithLifecycle()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
    ) {
        TopAppBar(title = { Text("寺庙导览") })
        LazyRow(
            contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            items(cities) { c ->
                FilterChip(
                    selected = c == selectedCity,
                    onClick = { vm.selectCity(c) },
                    label = { Text(c) }
                )
            }
        }
        if (list.isEmpty()) {
            Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                Text("暂无数据", color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        } else {
            LazyColumn(
                contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                items(list) { t -> TempleCard(t) { nav.navigate(Routes.templeDetail(t.id)) } }
            }
        }
    }
}

@Composable
private fun TempleCard(t: Temple, onClick: () -> Unit) {
    CardSurface(modifier = Modifier.fillMaxWidth(), onClick = onClick) {
        Column {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(140.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(Color(0xFFEEDFC2))
            ) {
                if (!t.coverImage.isNullOrBlank()) {
                    AsyncImage(model = t.coverImage, contentDescription = t.name, contentScale = ContentScale.Crop, modifier = Modifier.fillMaxSize())
                }
            }
            Spacer(Modifier.height(8.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(t.name, style = MaterialTheme.typography.titleSmall)
                Spacer(Modifier.width(8.dp))
                AssistChip(
                    onClick = {},
                    label = { Text(t.city, style = MaterialTheme.typography.bodySmall) },
                    colors = AssistChipDefaults.assistChipColors(
                        containerColor = androidx.compose.ui.graphics.Color(0xFFC9A96E).copy(alpha = 0.18f),
                        labelColor = androidx.compose.ui.graphics.Color(0xFF8B1A1A)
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
