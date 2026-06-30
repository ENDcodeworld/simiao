# proguard-rules.pro
-keepattributes Signature
-keepattributes *Annotation*

# Moshi
-keep class com.squareup.moshi.** { *; }
-keep class kotlin.reflect.jvm.internal.impl.builtins.BuiltInsLoaderImpl
-keepclassmembers class kotlin.Metadata { public <methods>; }

# Retrofit
-keep,allowobfuscation,allowshrinking interface retrofit2.Call
-keep,allowobfuscation,allowshrinking class retrofit2.Response

# DTO
-keep class com.temple.app.data.api.dto.** { *; }

# Hilt
-keep class * extends dagger.hilt.android.internal.managers.* { *; }
