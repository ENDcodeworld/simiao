@file:OptIn(ExperimentalMaterial3Api::class)

package com.temple.app.ui.order

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.navigation.NavController
import com.temple.app.data.api.dto.Order
import com.temple.app.ui.Routes
import com.temple.app.ui.common.CardSurface
import com.temple.app.ui.theme.TempleRed

private val STATUS = mapOf(
    "pending" to "待支付",
    "paid" to "已支付",
    "fulfilled" to "已接单",
    "done" to "已完成",
    "canceled" to "已取消",
    "refunded" to "已退款"
)

@Composable
fun OrdersScreen(nav: NavController, vm: OrdersViewModel = hiltViewModel()) {
    val list by vm.orders.collectAsStateWithLifecycle()
    val loading by vm.loading.collectAsStateWithLifecycle()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
    ) {
        TopAppBar(title = { Text("我的订单") })
        if (loading) {
            Box(Modifier.fillMaxSize(), contentAlignment = androidx.compose.ui.Alignment.Center) { CircularProgressIndicator() }
        } else if (list.isEmpty()) {
            Box(Modifier.fillMaxSize(), contentAlignment = androidx.compose.ui.Alignment.Center) { Text("暂无订单", color = MaterialTheme.colorScheme.onSurfaceVariant) }
        } else {
            LazyColumn(
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                items(list) { o -> OrderCard(o) { nav.navigate(Routes.orderDetail(o.id)) } }
            }
        }
    }
}

@Composable
private fun OrderCard(o: Order, onClick: () -> Unit) {
    CardSurface(Modifier.fillMaxWidth().clickable(onClick = onClick)) {
        Row(verticalAlignment = androidx.compose.ui.Alignment.CenterVertically) {
            Text(o.temple.name, style = MaterialTheme.typography.titleSmall, modifier = Modifier.weight(1f))
            AssistChip(
                onClick = {},
                label = { Text(STATUS[o.status] ?: o.status) },
                colors = AssistChipDefaults.assistChipColors(
                    containerColor = TempleRed.copy(alpha = 0.1f),
                    labelColor = TempleRed
                )
            )
        }
        Spacer(Modifier.height(4.dp))
        Text(
            o.items.joinToString("，") { "${it.product.name} × ${it.quantity}" },
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
        Spacer(Modifier.height(6.dp))
        Text("¥ ${"%.2f".format(o.totalAmount / 100.0)}", color = TempleRed, modifier = Modifier.fillMaxWidth(), textAlign = TextAlign.End, style = MaterialTheme.typography.titleSmall)
    }
}
