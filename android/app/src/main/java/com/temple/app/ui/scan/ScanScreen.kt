package com.temple.app.ui.scan

import android.app.Activity
import android.content.Intent
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.navigation.NavController
import com.journeyapps.barcodescanner.ScanContract
import com.journeyapps.barcodescanner.ScanOptions
import com.temple.app.ui.Routes

@Composable
fun ScanScreen(nav: NavController) {
    val context = LocalContext.current

    val scanLauncher = rememberLauncherForActivityResult(ScanContract()) { result ->
        if (result.contents != null) {
            // 解析 URL：/fortune/{id} 或 /temple/{id}
            val url = result.contents
            val fortuneId = Regex("/fortune/([\\w-]+)").find(url)?.groupValues?.get(1)
            val templeId  = Regex("/temple/([\\w-]+)").find(url)?.groupValues?.get(1)
            when {
                fortuneId != null -> nav.navigate(Routes.fortuneDetail(fortuneId))
                templeId  != null -> nav.navigate(Routes.templeDetail(templeId))
                else -> nav.popBackStack()
            }
        } else {
            nav.popBackStack()
        }
    }

    LaunchedEffect(Unit) {
        val options = ScanOptions()
            .setOrientationLocked(false)
            .setBeepEnabled(true)
            .setPrompt("将二维码/签诗图片放入框内")
            .setDesiredBarcodeFormats(ScanOptions.QR_CODE)
        scanLauncher.launch(options)
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        Text("正在启动扫码…", style = MaterialTheme.typography.titleMedium)
        Spacer(Modifier.height(12.dp))
        Text(
            "扫描签筒/签诗/寺庙导览上的二维码，获取文化信息。",
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
        Spacer(Modifier.height(24.dp))
        OutlinedButton(onClick = {
            val options = ScanOptions()
                .setOrientationLocked(false)
                .setBeepEnabled(true)
                .setDesiredBarcodeFormats(ScanOptions.QR_CODE)
            scanLauncher.launch(options)
        }) { Text("重新扫描") }
        Spacer(Modifier.height(8.dp))
        TextButton(onClick = { nav.popBackStack() }) { Text("返回") }
    }
}
