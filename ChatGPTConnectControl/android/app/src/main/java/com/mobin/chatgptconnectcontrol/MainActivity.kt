package com.mobin.chatgptconnectcontrol

import android.app.Activity
import android.app.AlertDialog
import android.content.Intent
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import android.view.Gravity
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import android.graphics.Color
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import kotlin.concurrent.thread

class MainActivity : Activity() {
    private val api = "https://chatgpt-connect-control-bridge.jarvis11.workers.dev"
    private val prefs by lazy { getSharedPreferences("connect_control", MODE_PRIVATE) }
    private lateinit var status: TextView
    private lateinit var codeView: TextView
    private var claimId: String? = null
    private val heartbeatHandler = Handler(Looper.getMainLooper())
    private val heartbeatTask = object : Runnable {
        override fun run() {
            thread {
                try { request("/api/device/heartbeat", "POST", JSONObject()) } catch (_: Exception) { }
            }
            heartbeatHandler.postDelayed(this, 30_000)
        }
    }

    override fun onResume() {
        super.onResume()
        heartbeatHandler.removeCallbacks(heartbeatTask)
        heartbeatTask.run()
    }

    override fun onPause() {
        heartbeatHandler.removeCallbacks(heartbeatTask)
        super.onPause()
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val layout = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setPadding(28, 28, 28, 28)
            setBackgroundColor(Color.rgb(11, 18, 32))
        }
        val title = TextView(this).apply {
            text = "ChatGPT Connect & Control"
            textSize = 23f
            setTextColor(Color.WHITE)
            gravity = Gravity.CENTER
        }
        status = TextView(this).apply {
            text = "وضعیت: هنوز متصل نیست"
            textSize = 16f
            setTextColor(Color.LTGRAY)
            gravity = Gravity.CENTER
            setPadding(0, 24, 0, 12)
        }
        codeView = TextView(this).apply {
            text = "برای اتصال، دکمه شروع را بزن."
            textSize = 20f
            setTextColor(Color.rgb(125, 211, 252))
            gravity = Gravity.CENTER
            setPadding(0, 16, 0, 16)
        }
        val start = Button(this).apply {
            text = "شروع جفت‌سازی"
            setOnClickListener { startPairing() }
        }
        val check = Button(this).apply {
            text = "بررسی درخواست سایت"
            setOnClickListener { checkPairing() }
        }
        val approve = Button(this).apply {
            text = "تأیید اتصال سایت"
            setOnClickListener { approvePairing() }
        }
        val commands = Button(this).apply {
            text = "بررسی درخواست‌های کنترل"
            setOnClickListener { checkCommands() }
        }
        val info = TextView(this).apply {
            text = "هیچ دسترسی پنهانی فعال نیست. هر درخواست باید روی خود گوشی تأیید شود."
            textSize = 13f
            setTextColor(Color.LTGRAY)
            gravity = Gravity.CENTER
            setPadding(0, 20, 0, 0)
        }
        layout.addView(title); layout.addView(status); layout.addView(codeView)
        layout.addView(start); layout.addView(check); layout.addView(approve)
        layout.addView(commands); layout.addView(info)
        setContentView(layout)
    }

    private fun request(path: String, method: String = "GET", data: JSONObject? = null, withToken: Boolean = true): JSONObject {
        val conn = (URL(api + path).openConnection() as HttpURLConnection)
        conn.requestMethod = method
        conn.connectTimeout = 10000
        conn.readTimeout = 10000
        conn.setRequestProperty("Accept", "application/json")
        if (withToken) prefs.getString("device_token", null)?.let {
            conn.setRequestProperty("Authorization", "Bearer $it")
        }
        if (data != null) {
            conn.doOutput = true
            conn.setRequestProperty("Content-Type", "application/json")
            conn.outputStream.use { it.write(data.toString().toByteArray(Charsets.UTF_8)) }
        }
        val stream = if (conn.responseCode in 200..299) conn.inputStream else conn.errorStream
        val text = stream.bufferedReader().use { it.readText() }
        conn.disconnect()
        return JSONObject(text)
    }

    private fun onWorker(block: () -> String, success: (String) -> Unit) {
        status.text = "در حال ارتباط با سرور…"
        thread {
            try {
                val result = block()
                runOnUiThread { success(result) }
            } catch (e: Exception) {
                runOnUiThread { status.text = "خطا در اتصال: " + (e.message ?: "نامشخص") }
            }
        }
    }

    private fun startPairing() = onWorker({
        val data = JSONObject().put("deviceName", "Samsung Galaxy A17")
        val result = request("/api/pair/start", "POST", data, false)
        prefs.edit().putString("device_token", result.getString("deviceToken")).apply()
        result.getString("pairCode")
    }) { code ->
        codeView.text = "کد اتصال:\n$code"
        status.text = "این کد را فقط در پنل سایت خودت وارد کن. کد پس از ۳ دقیقه منقضی می‌شود."
    }

    private fun checkPairing() = onWorker({
        val result = request("/api/pair/check")
        if (!result.optBoolean("pending")) "هنوز درخواستی از سایت نیامده."
        else {
            claimId = result.optString("claimId")
            "یک درخواست اتصال رسیده است. اگر خودت آن را از سایت شروع کردی، دکمه تأیید را بزن."
        }
    }) { status.text = it }

    private fun approvePairing() {
        val id = claimId ?: run {
            status.text = "اول درخواست سایت را بررسی کن."
            return
        }
        AlertDialog.Builder(this)
            .setTitle("تأیید جفت‌سازی")
            .setMessage("آیا اجازه می‌دهی این مرورگر به پنل دستگاه جفت شود؟")
            .setNegativeButton("لغو", null)
            .setPositiveButton("تأیید") { _, _ ->
                onWorker({
                    request("/api/pair/approve", "POST", JSONObject().put("claimId", id))
                    "اتصال تأیید شد. برنامه را باز نگه دار و به پنل سایت برگرد."
                }) { status.text = it }
            }.show()
    }

    private fun checkCommands() = onWorker({
        val result = request("/api/device/next")
        val list = result.optJSONArray("commands")
        if (list == null || list.length() == 0) ""
        else (0 until list.length()).joinToString(",") { list.getJSONObject(it).optString("command") }
    }) { commands ->
        if (commands.isBlank()) status.text = "درخواستی وجود ندارد."
        else if (commands.split(",").contains("open_settings")) {
            AlertDialog.Builder(this)
                .setTitle("درخواست بازکردن تنظیمات")
                .setMessage("سایت درخواست کرده تنظیمات گوشی باز شود. فقط اگر خودت می‌خواهی ادامه بده.")
                .setNegativeButton("رد", null)
                .setPositiveButton("بازکردن") { _, _ ->
                    startActivity(Intent(Settings.ACTION_SETTINGS))
                }.show()
        } else status.text = "درخواست ناشناخته نادیده گرفته شد."
    }
}
