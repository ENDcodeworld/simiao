@file:OptIn(ExperimentalMaterial3Api::class)

package com.temple.app.ui.me

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.ChevronRight
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.navigation.NavController
import com.temple.app.ui.Routes
import com.temple.app.ui.common.CardSurface
import com.temple.app.ui.common.GhostButton
import com.temple.app.ui.theme.TempleRed

@Composable
fun MeScreen(nav: NavController, vm: MeViewModel = hiltViewModel()) {
    val me by vm.me.collectAsStateWithLifecycle()
    val loggedIn by vm.loggedIn.collectAsStateWithLifecycle()

    LaunchedEffect(Unit) { vm.refresh() }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
    ) {
        TopAppBar(title = { Text("个人中心") })

        if (!loggedIn) {
            Column(modifier = Modifier.padding(16.dp)) {
                CardSurface(Modifier.fillMaxWidth()) {
                    Text("您尚未登录", style = MaterialTheme.typography.titleSmall)
                    Spacer(Modifier.height(4.dp))
                    Text("登录后可查看订单、管理供奉。", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Spacer(Modifier.height(12.dp))
                    Button(onClick = { vm.loginDemo() }, colors = ButtonDefaults.buttonColors(containerColor = TempleRed), shape = androidx.compose.foundation.shape.RoundedCornerShape(50)) {
                        Text("体验登录")
                    }
                }
            }
        } else {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                CardSurface(Modifier.fillMaxWidth()) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(
                            modifier = Modifier
                                .size(48.dp)
                                .clip(CircleShape)
                                .background(TempleRed.copy(alpha = 0.15f)),
                            contentAlignment = Alignment.Center
                        ) { Text((me?.nickname ?: "?").take(1), color = TempleRed) }
                        Spacer(Modifier.width(12.dp))
                        Column(Modifier.weight(1f)) {
                            Text(me?.nickname ?: "体验用户", fontWeight = FontWeight.SemiBold)
                            Text(
                                when (me?.role) {
                                    "user" -> "普通用户"
                                    "temple_admin" -> "寺庙管理员"
                                    "platform_admin" -> "平台管理员"
                                    else -> me?.role ?: ""
                                },
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
                CardSurface(Modifier.fillMaxWidth()) {
                    MenuRow("我的订单") { nav.navigate(Routes.ORDERS) }
                    Divider()
                    MenuRow("求签记录") { nav.navigate(Routes.DRAW) }
                    Divider()
                    Text(
                        "本平台为传统文化展示与便民服务，不提供算命、占卜、预测等服务。",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.padding(vertical = 12.dp)
                    )
                }
                GhostButton("退出登录") { vm.logout() }
            }
        }
    }
}

@Composable
private fun MenuRow(label: String, onClick: () -> Unit) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .padding(vertical = 12.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(label, modifier = Modifier.weight(1f))
        Icon(Icons.Outlined.ChevronRight, null, tint = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}

