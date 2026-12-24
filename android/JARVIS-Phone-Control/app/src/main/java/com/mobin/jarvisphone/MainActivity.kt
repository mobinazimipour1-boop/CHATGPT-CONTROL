package com.mobin.jarvisphone

import android.app.Activity
import android.os.BatteryManager
import android.os.Bundle
import android.content.Context
import android.graphics.Color
import android.view.Gravity
import android.widget.LinearLayout
import android.widget.TextView

class MainActivity : Activity() {
    private lateinit var batteryText: TextView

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
            setPadding(0, 36, 0, 18)
        }
        val bridgeText = TextView(this).apply {
            text = "Bridge: Not connected"
            textSize = 17f
            setTextColor(Color.rgb(255, 190, 90))
            gravity = Gravity.CENTER
            setPadding(0, 12, 0, 12)
        }
        val note = TextView(this).apply {
            text = "Starter build • Local device status only\nNo remote commands are enabled yet."
            textSize = 13f
            setTextColor(Color.LTGRAY)
            gravity = Gravity.CENTER
            setPadding(0, 26, 0, 0)
        }

        layout.addView(title)
        layout.addView(subtitle)
        layout.addView(batteryText)
        layout.addView(bridgeText)
        layout.addView(note)
        setContentView(layout)
        refreshBattery()
    }

    private fun refreshBattery() {
        val manager = getSystemService(Context.BATTERY_SERVICE) as BatteryManager
        val level = manager.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY)
        batteryText.text = if (level in 0..100) {
            "Battery: $level%"
        } else {
            "Battery: unavailable"
        }
    }
}
