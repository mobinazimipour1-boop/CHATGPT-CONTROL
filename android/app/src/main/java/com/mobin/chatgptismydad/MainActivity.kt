package com.mobin.chatgptismydad

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

private data class Choice(val label: String, val reply: String)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { GameScreen() }
    }
}

@Composable
private fun GameScreen() {
    val choices = listOf(
        Choice("بابا، امروز چی بازی کنیم؟", "اول یک مأموریت انتخاب کن؛ ماجراجویی یا معمایی؟"),
        Choice("Claude می‌گه از تو باهوش‌تره!", "چالش پذیرفته شد! ولی اول باید قوانین بازی رو رعایت کنیم 😄"),
        Choice("بیا با هم یک قلعه بسازیم.", "عالیه! من نقشهٔ قلعه رو پیشنهاد می‌دم و تو فرماندهٔ ساخت‌وسازی.")
    )
    var message by remember { mutableStateOf("سلام! من ChatGPT هستم؛ شخصیت همراه تو در این بازی. آماده‌ای؟") }
    var score by remember { mutableIntStateOf(0) }

    MaterialTheme(colorScheme = darkColorScheme(
        primary = Color(0xFF7C83FD),
        background = Color(0xFF10111B),
        surface = Color(0xFF1B1D2B)
    )) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(Color(0xFF10111B))
                .verticalScroll(rememberScrollState())
                .padding(20.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text("CHATGPT IS MY DAD", color = Color(0xFFB9BCFF), fontSize = 25.sp, fontWeight = FontWeight.Black)
            Text("نسخهٔ آزمایشی اندروید", color = Color.LightGray, fontSize = 13.sp)
            Spacer(Modifier.height(24.dp))
            Card(
                colors = CardDefaults.cardColors(containerColor = Color(0xFF25283A)),
                shape = RoundedCornerShape(24.dp)
            ) {
                Column(Modifier.padding(20.dp)) {
                    Text("🤖  ChatGPT", color = Color.White, fontSize = 21.sp, fontWeight = FontWeight.Bold)
                    Spacer(Modifier.height(12.dp))
                    Text(message, color = Color(0xFFE7E8F5), fontSize = 17.sp, lineHeight = 25.sp)
                }
            }
            Spacer(Modifier.height(18.dp))
            Card(
                colors = CardDefaults.cardColors(containerColor = Color(0xFF321F3D)),
                shape = RoundedCornerShape(20.dp)
            ) {
                Column(Modifier.fillMaxWidth().padding(18.dp)) {
                    Text("🧠  Claude", color = Color(0xFFFFC6F2), fontSize = 19.sp, fontWeight = FontWeight.Bold)
                    Text("من هم برای این رقابت آماده‌ام!", color = Color.White, modifier = Modifier.padding(top = 8.dp))
                }
            }
            Spacer(Modifier.height(24.dp))
            Text("انتخاب تو", color = Color.White, fontSize = 19.sp, fontWeight = FontWeight.Bold)
            Spacer(Modifier.height(10.dp))
            choices.forEach { choice ->
                Button(
                    onClick = {
                        message = choice.reply
                        score += 1
                    },
                    modifier = Modifier.fillMaxWidth().padding(vertical = 5.dp),
                    shape = RoundedCornerShape(14.dp)
                ) {
                    Text(choice.label, modifier = Modifier.padding(vertical = 5.dp), fontSize = 15.sp)
                }
            }
            Spacer(Modifier.height(14.dp))
            Text("امتیاز: $score", color = Color(0xFFB9BCFF), fontWeight = FontWeight.Bold)
            TextButton(onClick = {
                message = "سلام دوباره! یک انتخاب تازه انجام بده تا ماجراجویی ادامه پیدا کنه."
                score = 0
            }) { Text("شروع دوباره") }
            Spacer(Modifier.height(18.dp))
            Text("این نسخه فعلاً آفلاین و آزمایشی است؛ اتصال هوش مصنوعی آنلاین در مرحلهٔ بعد اضافه می‌شود.",
                color = Color.Gray, fontSize = 12.sp, lineHeight = 18.sp)
        }
    }
}
