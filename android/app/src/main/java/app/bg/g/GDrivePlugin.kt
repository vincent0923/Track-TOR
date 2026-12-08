package app.bg.g

import androidx.activity.result.ActivityResultLauncher
import androidx.activity.result.IntentSenderRequest
import androidx.activity.result.contract.ActivityResultContracts
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import com.google.android.gms.auth.api.identity.AuthorizationRequest
import com.google.android.gms.auth.api.identity.AuthorizationResult
import com.google.android.gms.auth.api.identity.Identity
import com.google.android.gms.common.api.Scope

/* Google Drive for the cloud backup (js/cloudbk.js): the phone's own Google sign-in hands the page a short-lived
   access token that may touch only the files this app made in the person's Drive (drive.file). The first time, Google
   shows its account picker and consent screen; after that a token comes back without any screen. The page talks to
   the Drive API itself. silent: never show a screen (the background backup), fail instead. */
@CapacitorPlugin(name = "GDrive")
class GDrivePlugin : Plugin() {
    private val req = AuthorizationRequest.builder()
        .setRequestedScopes(listOf(Scope("https://www.googleapis.com/auth/drive.file"))).build()
    private var waiting: PluginCall? = null
    private lateinit var consent: ActivityResultLauncher<IntentSenderRequest>

    override fun load() {
        consent = activity.registerForActivityResult(ActivityResultContracts.StartIntentSenderForResult()) { r ->
            val call = waiting ?: return@registerForActivityResult
            waiting = null
            val res = runCatching { Identity.getAuthorizationClient(activity).getAuthorizationResultFromIntent(r.data) }.getOrNull()
            if (res?.accessToken != null) give(call, res) else call.reject("cancelled")
        }
    }

    private fun give(call: PluginCall, r: AuthorizationResult) =
        call.resolve(JSObject().put("token", r.accessToken))

    @PluginMethod
    fun token(call: PluginCall) {
        val silent = call.getBoolean("silent", false) == true
        Identity.getAuthorizationClient(activity).authorize(req)
            .addOnSuccessListener { r ->
                val pi = r.pendingIntent
                if (r.hasResolution() && pi != null) {
                    if (silent) { call.reject("needs_consent"); return@addOnSuccessListener }
                    waiting?.reject("replaced")
                    waiting = call
                    consent.launch(IntentSenderRequest.Builder(pi.intentSender).build())
                } else if (r.accessToken != null) give(call, r) else call.reject("no_token")
            }
            .addOnFailureListener { e -> call.reject(e.message ?: "failed") }
    }
}
