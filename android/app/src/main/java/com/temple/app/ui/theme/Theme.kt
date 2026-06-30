package com.temple.app.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import androidx.compose.material3.Typography

val TempleRed   = Color(0xFF8B1A1A)
val TempleRedDark = Color(0xFF6F1414)
val Gold        = Color(0xFFC9A96E)
val Cream       = Color(0xFFF8F4EC)
val Paper       = Color(0xFFFFFCF5)
val Ink         = Color(0xFF1A1A1A)
val Line        = Color(0xFFE8DFD0)

private val LightColors = lightColorScheme(
    primary = TempleRed,
    onPrimary = Color.White,
    primaryContainer = Color(0xFFFAE5E5),
    onPrimaryContainer = TempleRed,
    secondary = Gold,
    onSecondary = Color.White,
    background = Cream,
    onBackground = Ink,
    surface = Paper,
    onSurface = Ink,
    surfaceVariant = Color(0xFFEFE6D5),
    onSurfaceVariant = Color(0xFF555050),
    outline = Line,
    error = Color(0xFFB00020)
)

private val DarkColors = darkColorScheme(
    primary = Color(0xFFE6A0A0),
    onPrimary = Color(0xFF330000),
    background = Color(0xFF1A1410),
    onBackground = Color(0xFFF1E8D8),
    surface = Color(0xFF26201A),
    onSurface = Color(0xFFF1E8D8),
)

private val Serif = FontFamily.Serif

val TempleTypography = Typography(
    titleLarge = TextStyle(fontFamily = Serif, fontWeight = FontWeight.SemiBold, fontSize = 22.sp),
    titleMedium = TextStyle(fontFamily = Serif, fontWeight = FontWeight.Medium, fontSize = 18.sp),
    titleSmall = TextStyle(fontFamily = Serif, fontWeight = FontWeight.Medium, fontSize = 15.sp),
    bodyLarge = TextStyle(fontSize = 16.sp),
    bodyMedium = TextStyle(fontSize = 14.sp),
    bodySmall = TextStyle(fontSize = 12.sp),
    labelLarge = TextStyle(fontWeight = FontWeight.Medium, fontSize = 14.sp),
)

@Composable
fun TempleTheme(content: @Composable () -> Unit) {
    val colors = if (isSystemInDarkTheme()) DarkColors else LightColors
    MaterialTheme(
        colorScheme = colors,
        typography = TempleTypography,
        content = content
    )
}
