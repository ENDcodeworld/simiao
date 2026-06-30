@file:OptIn(ExperimentalMaterial3Api::class)

package com.temple.app.ui.offering

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.ChevronRight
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
fun OfferingsScreen(nav: NavController, vm: OfferingsViewModel = hiltViewModel()) {
    val list by vm.temples.collectAsStateWithLifecycle()
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
    ) {
        TopAppBar(title = { Text("线上供奉") })
        Column(modifier = Modifier.padding(horizontal = 16.dp, vertical = 8.dp)) {
            CardSurface(Modifier.fillMaxWidth()) {
                Text("供奉为代客焚香/点灯/挂祈福带的便民服务，由寺庙统一代为办理，并提供回执。", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
        LazyColumn(
            contentPadding = PaddingValues(horizontal = 16.dp, vertical = 4.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            items(list) { t ->
                CardSurface(modifier = Modifier.fillMaxWidth(), onClick = { nav.navigate(Routes.offeringSelect(t.id)) }) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(
                            modifier = Modifier
                                .size(56.dp)
                                .clip(RoundedCornerShape(12.dp))
                                .background(Color(0xFFEEDFC2))
                        ) {
                            if (!t.coverImage.isNullOrBlank()) {
                                AsyncImage(model = t.coverImage, contentDescription = t.name, contentScale = ContentScale.Crop, modifier = Modifier.fillMaxSize())
                            }
                        }
                        Spacer(Modifier.width(12.dp))
                        Column(Modifier.weight(1f)) {
                            Text(t.name, style = MaterialTheme.typography.titleSmall)
                            Text(t.city, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                        Icon(Icons.Outlined.ChevronRight, null, tint = androidx.compose.ui.graphics.Color(0xFF8B1A1A))
                    }
                }
            }
        }
    }
}
