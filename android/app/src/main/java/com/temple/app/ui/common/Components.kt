package com.temple.app.ui.common

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.temple.app.ui.theme.Gold
import com.temple.app.ui.theme.Line
import com.temple.app.ui.theme.Paper
import com.temple.app.ui.theme.TempleRed

@Composable
fun CardSurface(
    modifier: Modifier = Modifier,
    onClick: (() -> Unit)? = null,
    content: @Composable ColumnScope.() -> Unit
) {
    val base = Modifier
        .clip(RoundedCornerShape(16.dp))
        .background(Paper)
        .border(1.dp, Line.copy(alpha = 0.6f), RoundedCornerShape(16.dp))
    val withClick = if (onClick != null) base.then(Modifier.clickable(onClick = onClick)) else base
    Column(modifier = modifier.then(withClick).padding(12.dp), content = content)
}

@Composable
fun PrimaryButton(
    text: String,
    onClick: () -> Unit,
    enabled: Boolean = true,
    modifier: Modifier = Modifier
) {
    Button(
        onClick = onClick,
        enabled = enabled,
        shape = RoundedCornerShape(50),
        colors = ButtonDefaults.buttonColors(containerColor = TempleRed, contentColor = androidx.compose.ui.graphics.Color.White),
        modifier = modifier.fillMaxWidth()
    ) {
        Text(text, fontWeight = FontWeight.Medium)
    }
}

@Composable
fun GhostButton(text: String, modifier: Modifier = Modifier, onClick: () -> Unit) {
    OutlinedButton(
        onClick = onClick,
        shape = RoundedCornerShape(50),
        border = ButtonDefaults.outlinedButtonBorder.copy(width = 1.dp),
        colors = ButtonDefaults.outlinedButtonColors(contentColor = TempleRed),
        modifier = modifier.fillMaxWidth()
    ) { Text(text) }
}

@Composable
fun ComplianceBanner(modifier: Modifier = Modifier) {
    Box(
        modifier = modifier
            .clip(RoundedCornerShape(12.dp))
            .background(Gold.copy(alpha = 0.12f))
            .border(1.dp, Gold.copy(alpha = 0.4f), RoundedCornerShape(12.dp))
            .padding(horizontal = 12.dp, vertical = 8.dp)
    ) {
        Text(
            "本平台为传统文化展示与便民服务，不提供算命、占卜、预测等服务。",
            style = MaterialTheme.typography.bodySmall,
            color = androidx.compose.ui.graphics.Color(0xFF4A3A1A)
        )
    }
}

@Composable
fun ErrorText(text: String?, modifier: Modifier = Modifier) {
    if (text.isNullOrBlank()) return
    Box(
        modifier = modifier
            .clip(RoundedCornerShape(8.dp))
            .background(androidx.compose.ui.graphics.Color(0xFFFEE2E2))
            .padding(horizontal = 10.dp, vertical = 6.dp)
    ) {
        Text(text, color = androidx.compose.ui.graphics.Color(0xFFB91C1C), style = MaterialTheme.typography.bodySmall)
    }
}
