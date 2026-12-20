package com.mobin.chatgptconnectcontrol

import android.app.Activity
import android.os.Bundle
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import android.view.Gravity
import android.graphics.Color

class MainActivity : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val layout = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setPadding(32, 32, 32, 32)
            setBackgroundColor(Color.rgb(11, 18, 32))
        }

        val title = TextView(this).apply {
            text = "ChatGPT Connect & Control"
            textSize = 24f
            setTextColor(Color.WHITE)
            gravity = Gravity.CENTER
        }

        val status = TextView(this).apply {
            text = "Status: Not connected"
            textSize = 17f
            setTextColor(Color.LTGRAY)
            setPadding(0, 28, 0, 24)
            gravity = Gravity.CENTER
        }

        val info = TextView(this).apply {
            text = "This starter app does not access or control your phone yet. Pairing and any screen sharing will require your explicit approval."
            textSize = 15f
            setTextColor(Color.LTGRAY)
            gravity = Gravity.CENTER
        }

        val button = Button(this).apply {
            text = "Connection setup coming next"
            isEnabled = false
        }

        layout.addView(title)
        layout.addView(status)
        layout.addView(info)
        layout.addView(button)
        setContentView(layout)
    }
}
