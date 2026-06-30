@file:OptIn(ExperimentalMaterial3Api::class)

package com.temple.app.ui.offering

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
import com.temple.app.data.api.dto.OrderItemReq
import com.temple.app.data.api.dto.Product
import com.temple.app.ui.Routes
import com.temple.app.ui.common.CardSurface
import com.temple.app.ui.common.ErrorText
import com.temple.app.ui.common.PrimaryButton

@Composable
fun OfferingSelectScreen(
    nav: NavController,
    templeId: String,
    vm: OfferingSelectViewModel = hiltViewModel()
) {
    val state by vm.state.collectAsStateWithLifecycle()
    var blessing by remember { mutableStateOf("") }

    LaunchedEffect(templeId) { vm.load(templeId) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
    ) {
        TopAppBar(
            title = { Text("请选择供奉") },
            navigationIcon = { TextButton(onClick = { nav.popBackStack() }) { Text("‹ 返回") } }
        )
        Text(
            "代客焚香 / 供灯 / 祈福，统一由寺庙办理",
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            modifier = Modifier.padding(horizontal = 16.dp, vertical = 4.dp)
        )
        LazyColumn(
            modifier = Modifier.weight(1f),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            items(state.products) { p ->
                ProductRow(
                    product = p,
                    qty = state.cart[p.id] ?: 0,
                    onMinus = { vm.changeQty(p.id, -1) },
                    onAdd = { vm.changeQty(p.id, +1) }
                )
            }
            item {
                CardSurface(Modifier.fillMaxWidth()) {
                    Text("祈福语（选填）", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Spacer(Modifier.height(4.dp))
                    OutlinedTextField(
                        value = blessing,
                        onValueChange = { blessing = it },
                        modifier = Modifier.fillMaxWidth(),
                        placeholder = { Text("例：愿家人平安健康") },
                        maxLines = 3
                    )
                }
            }
            item { ErrorText(state.error) }
        }
        Surface(tonalElevation = 4.dp, shadowElevation = 4.dp) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(16.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(Modifier.weight(1f)) {
                    Text("合计", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Text("¥ ${"%.2f".format(state.total / 100.0)}", style = MaterialTheme.typography.titleLarge, color = androidx.compose.ui.graphics.Color(0xFF8B1A1A))
                }
                PrimaryButton(
                    text = "去结算 (${state.totalQty})",
                    onClick = {
                        vm.checkout(blessing, onOk = { orderId ->
                            nav.navigate(Routes.orderDetail(orderId))
                        })
                    },
                    enabled = state.totalQty > 0 && !state.loading,
                    modifier = Modifier.weight(1f)
                )
            }
        }
    }
}

@Composable
private fun ProductRow(
    product: Product,
    qty: Int,
    onMinus: () -> Unit,
    onAdd: () -> Unit
) {
    CardSurface(Modifier.fillMaxWidth()) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(
                modifier = Modifier
                    .size(64.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(Color(0xFFEEDFC2))
            ) {
                if (!product.coverImage.isNullOrBlank()) {
                    AsyncImage(model = product.coverImage, contentDescription = product.name, contentScale = ContentScale.Crop, modifier = Modifier.fillMaxSize())
                }
            }
            Spacer(Modifier.width(12.dp))
            Column(Modifier.weight(1f)) {
                Text(product.name, style = MaterialTheme.typography.titleSmall)
                Text(product.description, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 2)
                Spacer(Modifier.height(4.dp))
                Text("¥ ${"%.2f".format(product.price / 100.0)}", color = androidx.compose.ui.graphics.Color(0xFF8B1A1A))
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconButton(onClick = onMinus) { Text("−", style = MaterialTheme.typography.titleMedium) }
                Text("$qty", modifier = Modifier.width(24.dp), textAlign = androidx.compose.ui.text.style.TextAlign.Center)
                IconButton(onClick = onAdd) { Text("+", style = MaterialTheme.typography.titleMedium) }
            }
        }
    }
}
