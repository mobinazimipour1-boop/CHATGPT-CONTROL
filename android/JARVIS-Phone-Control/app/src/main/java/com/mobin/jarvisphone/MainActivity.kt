package com.mobin.jarvisphone

import android.app.Activity
import android.os.BatteryManager
import android.os.Bundle
import android.content.Context
import android.graphics.Color
import android.view.Gravity
import android.view.ViewGroup
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.TextView
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.Executors

class MainActivity : Activity() {
    private lateinit var batteryText: TextView
    private lateinit var bridgeText: TextView
    private lateinit var tokenInput: EditText
    private val networkExecutor = Executors.newSingleThreadExecutor()
    private val bridgeUrl = "https://chatgpt-control.jarvis11.workers.dev/api/phone/heartbeat"

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val layout = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setPadding(28, 28, 28, 28)
            setBackgroundColor(Color.rgb(10, 16, 28))
        }

        val title = TextView(this).apply {
            text = "JARVIS"
            textSize = 34f
            setTextColor(Color.rgb(80, 220, 255))
            gravity = Gravity.CENTER
        }
        val subtitle = TextView(this).apply {
            text = "PHONE CONTROL"
            textSize = 16f
            setTextColor(Color.WHITE)
            gravity = Gravity.CENTER
        }
        batteryText = TextView(this).apply {
            textSize = 19f
            setTextColor(Color.WHITE)
            gravity = Gravity.CENTER
            setPadding(0, 30, 0, 18)
        }
        tokenInput = EditText(this).apply {
            hint = "Owner bridge token"
            setHintTextColor(Color.GRAY)
            setTextColor(Color.WHITE)
            textSize = 15f
            setSingleLine(true)
            inputType = android.text.InputType.TYPE_CLASS_TEXT or
                android.text.InputType.TYPE_TEXT_VARIATION_PASSWORD
            setPadding(16, 12, 16, 12)
        }
        val connectButton = Button(this).apply {
            text = "Connect & send battery status"
            setOnClickListener { sendBatteryHeartbeat() }
        }
        bridgeText = TextView(this).apply {
            text = "Bridge: Not connected"
            textSize = 16f
            setTextColor(Color.rgb(255, 190, 90))
            gravity = Gravity.CENTER
            setPadding(0, 18, 0, 12)
        }
        val note = TextView(this).apply {
            text = "Secure HTTPS battery-status bridge\nNo remote commands or background control."
            textSize = 13f
            setTextColor(Color.LTGRAY)
            gravity = Gravity.CENTER
            setPadding(0, 22, 0, 0)
        }

        layout.addView(title)
        layout.addView(subtitle)
        layout.addView(batteryText)
        layout.addView(tokenInput, LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT
        ))
        layout.addView(connectButton)
        layout.addView(bridgeText)
        layout.addView(note)
        setContentView(layout)
        refreshBattery()
    }

    private fun currentBatteryPayload(): JSONObject {
        val manager = getSystemService(Context.BATTERY_SERVICE) as BatteryManager
        val level = manager.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY)
        val batteryStatus = registerReceiver(
            null, android.content.IntentFilter(android.content.Intent.ACTION_BATTERY_CHANGED)
        )
        val status = batteryStatus?.getIntExtra(BatteryManager.EXTRA_STATUS, -1) ?: -1
        val charging = status == BatteryManager.BATTERY_STATUS_CHARGING ||
            status == BatteryManager.BATTERY_STATUS_FULL
        return JSONObject()
            .put("batteryLevel", level.coerceIn(0, 100))
            .put("charging", charging)
    }

    private fun refreshBattery() {
        val payload = currentBatteryPayload()
        batteryText.text = "Battery: ${payload.optInt("batteryLevel")}%"
    }

    private fun sendBatteryHeartbeat() {
        val token = tokenInput.text.toString().trim()
        if (token.length < 24) {
            bridgeText.text = "Bridge: Enter the owner token from Cloudflare"
            bridgeText.setTextColor(Color.rgb(255, 190, 90))
            return
        }

        bridgeText.text = "Bridge: Connecting securely…"
        bridgeText.setTextColor(Color.rgb(255, 210, 100))
        val payload = currentBatteryPayload()

        networkExecutor.execute {
            var connection: HttpURLConnection? = null
            try {
                connection = (URL(bridgeUrl).openConnection() as HttpURLConnection).apply {
                    requestMethod = "POST"
                    connectTimeout = 10000
                    readTimeout = 10000
                    doOutput = true
                    setRequestProperty("Content-Type", "application/json; charset=utf-8")
                    setRequestProperty("Accept", "application/json")
                    setRequestProperty("Authorization", "Bearer $token")
                }
                connection.outputStream.use { it.write(payload.toString().toByteArray(Charsets.UTF_8)) }
                val code = connection.responseCode
                val stream = if (code in 200..299) connection.inputStream else connection.errorStream
                val response = stream?.bufferedReader()?.use { it.readText() }.orEmpty()
                val result = JSONObject(response)
                val success = code in 200..299 && result.optBoolean("received")
                runOnUiThread {
                    if (success) {
                        bridgeText.text = "Bridge: Connected • Battery sent"
                        bridgeText.setTextColor(Color.rgb(80, 220, 150))
                    } else {
                        val error = result.optString("error", "HTTP $code")
                        bridgeText.text = "Bridge: $error"
                        bridgeText.setTextColor(Color.rgb(255, 110, 110))
                    }
                }
            } catch (e: Exception) {
                runOnUiThread {
                    bridgeText.text = "Bridge: Connection failed • Check internet and token"
                    bridgeText.setTextColor(Color.rgb(255, 110, 110))
                }
            } finally {
                connection?.disconnect()
            }
        }
    }

    override fun onDestroy() {
        networkExecutor.shutdownNow()
        super.onDestroy()
    }
}
