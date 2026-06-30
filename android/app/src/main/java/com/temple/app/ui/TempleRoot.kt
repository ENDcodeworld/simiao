package com.temple.app.ui

import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.AccountCircle
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.Favorite
import androidx.compose.material.icons.outlined.LocalFireDepartment
import androidx.compose.material.icons.outlined.QrCodeScanner
import androidx.compose.material.icons.outlined.Place
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.unit.dp
import androidx.navigation.NavDestination.Companion.hierarchy
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.temple.app.ui.ai.AiScreen
import com.temple.app.ui.fortune.DrawScreen
import com.temple.app.ui.fortune.FortuneDetailScreen
import com.temple.app.ui.home.HomeScreen
import com.temple.app.ui.me.MeScreen
import com.temple.app.ui.offering.OfferingSelectScreen
import com.temple.app.ui.offering.OfferingsScreen
import com.temple.app.ui.order.OrderDetailScreen
import com.temple.app.ui.order.OrdersScreen
import com.temple.app.ui.scan.ScanScreen
import com.temple.app.ui.temple.TempleDetailScreen
import com.temple.app.ui.temple.TemplesScreen

object Routes {
    const val HOME = "home"
    const val TEMPLES = "temples"
    const val TEMPLE_DETAIL = "temple/{id}"
    const val DRAW = "fortune/draw"
    const val FORTUNE_DETAIL = "fortune/{id}?recordId={recordId}"
    const val AI = "ai"
    const val OFFERINGS = "offerings"
    const val OFFERING_SELECT = "offerings/{templeId}"
    const val ORDERS = "orders"
    const val ORDER_DETAIL = "order/{id}"
    const val ME = "me"
    const val SCAN = "scan"

    fun templeDetail(id: String) = "temple/$id"
    fun fortuneDetail(id: String, recordId: String? = null) =
        "fortune/$id?recordId=${recordId ?: ""}"
    fun offeringSelect(templeId: String) = "offerings/$templeId"
    fun orderDetail(id: String) = "order/$id"
}

private data class TabItem(val route: String, val label: String, val icon: ImageVector)

private val tabs = listOf(
    TabItem(Routes.HOME, "首页", Icons.Outlined.Home),
    TabItem(Routes.TEMPLES, "寺庙", Icons.Outlined.Place),
    TabItem(Routes.DRAW, "求签", Icons.Outlined.LocalFireDepartment),
    TabItem(Routes.OFFERINGS, "供奉", Icons.Outlined.Favorite),
    TabItem(Routes.ME, "我的", Icons.Outlined.AccountCircle),
)

@Composable
fun TempleRoot() {
    val nav = rememberNavController()
    val backStack by nav.currentBackStackEntryAsState()
    val currentRoute = backStack?.destination?.route

    val showBar = currentRoute in tabs.map { it.route }

    Scaffold(
        bottomBar = {
            if (showBar) {
                NavigationBar {
                    tabs.forEach { tab ->
                        val selected = backStack?.destination?.hierarchy?.any { it.route == tab.route } == true
                        NavigationBarItem(
                            selected = selected,
                            onClick = {
                                nav.navigate(tab.route) {
                                    popUpTo(nav.graph.findStartDestination().id) { saveState = true }
                                    launchSingleTop = true
                                    restoreState = true
                                }
                            },
                            icon = { Icon(tab.icon, contentDescription = tab.label) },
                            label = { Text(tab.label) }
                        )
                    }
                }
            }
        }
    ) { padding ->
        NavHost(
            navController = nav,
            startDestination = Routes.HOME,
            modifier = Modifier.padding(padding)
        ) {
            composable(Routes.HOME) { HomeScreen(nav) }
            composable(Routes.TEMPLES) { TemplesScreen(nav) }
            composable(Routes.TEMPLE_DETAIL) { entry ->
                val id = entry.arguments?.getString("id") ?: return@composable
                TempleDetailScreen(nav, id)
            }
            composable(Routes.DRAW) { DrawScreen(nav) }
            composable(Routes.FORTUNE_DETAIL) { entry ->
                val id = entry.arguments?.getString("id") ?: return@composable
                val recordId = entry.arguments?.getString("recordId")?.ifBlank { null }
                FortuneDetailScreen(nav, id, recordId)
            }
            composable(Routes.AI) { AiScreen(nav) }
            composable(Routes.OFFERINGS) { OfferingsScreen(nav) }
            composable(Routes.OFFERING_SELECT) { entry ->
                val id = entry.arguments?.getString("templeId") ?: return@composable
                OfferingSelectScreen(nav, id)
            }
            composable(Routes.ORDERS) { OrdersScreen(nav) }
            composable(Routes.ORDER_DETAIL) { entry ->
                val id = entry.arguments?.getString("id") ?: return@composable
                OrderDetailScreen(nav, id)
            }
            composable(Routes.ME) { MeScreen(nav) }
            composable(Routes.SCAN) { ScanScreen(nav) }
        }
    }
}
