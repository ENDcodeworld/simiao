@file:OptIn(ExperimentalMaterial3Api::class)

package com.temple.app.ui.order

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.navigation.NavController
import com.temple.app.ui.common.CardSurface
import com.temple.app.ui.common.ErrorText
import com.temple.app.ui.common.PrimaryButton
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
fun OrderDetailScreen(
    nav: NavController,
    orderId: String,
    vm: OrderDetailViewModel = hiltViewModel()
) {
    val state by vm.state.collectAsStateWithLifecycle()
    LaunchedEffect(orderId) { vm.load(orderId) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
    ) {
        TopAppBar(
            title = { Text("订单详情") },
            navigationIcon = { TextButton(onClick = { nav.popBackStack() }) { Text("‹ 返回") } }
        )
        when {
            state.loading -> Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { CircularProgressIndicator() }
            state.order != null -> {
                val o = state.order!!
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    CardSurface(Modifier.fillMaxWidth()) {
                        Text("订单号 ${o.orderNo}", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Spacer(Modifier.height(4.dp))
                        Text(o.temple.name, style = MaterialTheme.typography.titleSmall)
                        Spacer(Modifier.height(4.dp))
                        AssistChip(
                            onClick = {},
                            label = { Text(STATUS[o.status] ?: o.status) },
                            colors = AssistChipDefaults.assistChipColors(
                                containerColor = TempleRed.copy(alpha = 0.1f),
                                labelColor = TempleRed
                            )
                        )
                    }
                    CardSurface(Modifier.fillMaxWidth()) {
                        o.items.forEach {
                            Row(modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp)) {
                                Text("${it.product.name} × ${it.quantity}", modifier = Modifier.weight(1f))
                                Text("¥ ${"%.2f".format(it.price * it.quantity / 100.0)}")
                            }
                        }
                        Divider(Modifier.padding(vertical = 4.dp))
                        Row(modifier = Modifier.fillMaxWidth()) {
                            Text("合计", modifier = Modifier.weight(1f))
                            Text("¥ ${"%.2f".format(o.totalAmount / 100.0)}", color = TempleRed)
                        }
                    }
                    val blessing = o.blessing
                    if (!blessing.isNullOrBlank()) {
                        CardSurface(Modifier.fillMaxWidth()) {
                            Text("祈福语", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            Spacer(Modifier.height(4.dp))
                            Text(blessing)
                        }
                    }
                    ErrorText(state.error)
                    if (o.status == "pending") {
                        PrimaryButton(
                            text = if (state.paying) "处理中…" else "模拟支付",
                            onClick = { vm.pay(o.id) },
                            enabled = !state.paying
                        )
                    }
                }
            }
        }
    }
}
