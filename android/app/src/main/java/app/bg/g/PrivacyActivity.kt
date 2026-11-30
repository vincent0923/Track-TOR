package app.bg.g

import android.app.Activity
import android.os.Bundle
import android.widget.ScrollView
import android.widget.TextView
import java.util.Locale

/* The page Health Connect shows for "why does this app read my health data". */
class PrivacyActivity : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val zh = Locale.getDefault().language == "zh"
        val t = TextView(this).apply { textSize = 16f; setPadding(56, 120, 56, 56); setLineSpacing(0f, 1.35f)
            text = if (zh) "博G 读哪些健康数据\n\n体重、步数、活动热量、睡眠时长、静息心率和 HRV，只读不写。用来算每天的热量消耗和缺口、画统计页的图，只补高驰和手动没记的天。\n\n数据只存在这台手机上的博G 里，不上传到任何服务器；你存的进度文件里会带上这些数字。可以随时在 Health Connect 里关掉。"
            else "What health data bG reads\n\nWeight, steps, active calories, sleep time, resting heart rate and HRV, read only. Used for each day's burn and calorie gap and the charts on the Stats page, filling only days COROS and you left empty.\n\nThe data stays in bG on this phone and goes to no server; progress files you save carry these numbers. Turn it off in Health Connect any time." }
        setContentView(ScrollView(this).apply { addView(t) })
    }
}
