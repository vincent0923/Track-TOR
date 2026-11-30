package app.bg.g

import androidx.activity.result.ActivityResult
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.PermissionController
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.*
import androidx.health.connect.client.request.AggregateGroupByPeriodRequest
import androidx.health.connect.client.request.ReadRecordsRequest
import androidx.health.connect.client.time.TimeRangeFilter
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.ActivityCallback
import com.getcapacitor.annotation.CapacitorPlugin
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import java.time.Duration
import java.time.Instant
import java.time.LocalDate
import java.time.Period
import java.time.ZoneId

/* Health Connect, the phone's own health store (what scales, bands and the phone's step counter write into), for
   the page (js/app.js): status, connect (the system's permission screen), and read, which hands back each day's
   weight, steps, active calories, sleep length (on the day you wake), resting heart rate and HRV. Which days get
   filled is the page's rule: only days without the number. */
@CapacitorPlugin(name = "Health")
class HealthPlugin : Plugin() {
    private val perms = setOf(WeightRecord::class, StepsRecord::class, ActiveCaloriesBurnedRecord::class, SleepSessionRecord::class,
        RestingHeartRateRecord::class, HeartRateVariabilityRmssdRecord::class).map { HealthPermission.getReadPermission(it) }.toSet()
    private val contract = PermissionController.createRequestPermissionResultContract()
    private val io = CoroutineScope(Dispatchers.IO)
    private fun sdk() = HealthConnectClient.getSdkStatus(context)

    @PluginMethod
    fun status(call: PluginCall) {
        if (sdk() != HealthConnectClient.SDK_AVAILABLE) { call.resolve(JSObject().put("available", false).put("granted", 0)); return }
        io.launch { val n = runCatching { HealthConnectClient.getOrCreate(context).permissionController.getGrantedPermissions().count { it in perms } }.getOrDefault(0)
            call.resolve(JSObject().put("available", true).put("granted", n).put("all", perms.size)) }
    }

    @PluginMethod
    fun connect(call: PluginCall) {
        if (sdk() != HealthConnectClient.SDK_AVAILABLE) { call.reject("unavailable"); return }
        startActivityForResult(call, contract.createIntent(context, perms), "permResult")
    }

    @ActivityCallback
    private fun permResult(call: PluginCall, result: ActivityResult) {
        val got = runCatching { contract.parseResult(result.resultCode, result.data) }.getOrDefault(emptySet())
        call.resolve(JSObject().put("granted", got.count { it in perms }))
    }

    @PluginMethod
    fun read(call: PluginCall) {
        if (sdk() != HealthConnectClient.SDK_AVAILABLE) { call.resolve(JSObject().put("days", JSObject())); return }
        val days = (call.getInt("days") ?: 30).toLong().coerceIn(1, 365)
        io.launch {
            try {
                val c = HealthConnectClient.getOrCreate(context); val have = c.permissionController.getGrantedPermissions()
                val zone = ZoneId.systemDefault(); val end = LocalDate.now().plusDays(1).atStartOfDay(); val start = LocalDate.now().minusDays(days - 1).atStartOfDay()
                val range = TimeRangeFilter.between(start.atZone(zone).toInstant(), end.atZone(zone).toInstant())
                val out = sortedMapOf<String, JSObject>()
                fun put(d: String, k: String, v: Any) { out.getOrPut(d) { JSObject() }.put(k, v) }
                fun day(i: Instant) = i.atZone(zone).toLocalDate().toString()
                fun ok(r: kotlin.reflect.KClass<out Record>) = HealthPermission.getReadPermission(r) in have
                if (ok(WeightRecord::class)) c.readRecords(ReadRecordsRequest(WeightRecord::class, range)).records.groupBy { day(it.time) }
                    .forEach { (d, l) -> put(d, "weightC", Math.round(l.maxBy { it.time }.weight.inKilograms * 10) / 10.0) }
                if (ok(StepsRecord::class) || ok(ActiveCaloriesBurnedRecord::class)) {
                    val ms = buildSet { if (ok(StepsRecord::class)) add(StepsRecord.COUNT_TOTAL); if (ok(ActiveCaloriesBurnedRecord::class)) add(ActiveCaloriesBurnedRecord.ACTIVE_CALORIES_TOTAL) }
                    c.aggregateGroupByPeriod(AggregateGroupByPeriodRequest(ms, TimeRangeFilter.between(start, end), Period.ofDays(1))).forEach { r ->
                        val d = r.startTime.toLocalDate().toString()
                        r.result[StepsRecord.COUNT_TOTAL]?.takeIf { it > 0 }?.let { put(d, "steps", it.toInt()) }
                        r.result[ActiveCaloriesBurnedRecord.ACTIVE_CALORIES_TOTAL]?.inKilocalories?.takeIf { it > 0 }?.let { put(d, "active", Math.round(it).toInt()) } }
                }
                if (ok(SleepSessionRecord::class)) c.readRecords(ReadRecordsRequest(SleepSessionRecord::class, range)).records.groupBy { day(it.endTime) }
                    .forEach { (d, l) -> val h = l.sumOf { Duration.between(it.startTime, it.endTime).toMinutes() } / 60.0; if (h > 0.5) put(d, "sleepH", Math.round(h * 100) / 100.0) }
                if (ok(RestingHeartRateRecord::class)) c.readRecords(ReadRecordsRequest(RestingHeartRateRecord::class, range)).records.groupBy { day(it.time) }
                    .forEach { (d, l) -> put(d, "rhr", l.minOf { it.beatsPerMinute }.toInt()) }
                if (ok(HeartRateVariabilityRmssdRecord::class)) c.readRecords(ReadRecordsRequest(HeartRateVariabilityRmssdRecord::class, range)).records.groupBy { day(it.time) }
                    .forEach { (d, l) -> put(d, "hrv", Math.round(l.map { it.heartRateVariabilityMillis }.average()).toInt()) }
                val o = JSObject(); out.forEach { (d, v) -> o.put(d, v) }
                call.resolve(JSObject().put("days", o))
            } catch (e: Exception) { call.reject(e.message ?: "read failed") }
        }
    }
}
