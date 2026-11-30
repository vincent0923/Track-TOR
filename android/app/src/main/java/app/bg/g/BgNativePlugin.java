package app.bg.g;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.net.HttpURLConnection;
import java.net.URL;

/* What the page can't do by itself inside the app. location(url): requests the address without following its
   redirect and hands back where it points. COROS's last authorization step answers with a redirect to the website
   carrying the code; in the app that would leave for the browser, so the page reads the code from here instead. */
@CapacitorPlugin(name = "BgNative")
public class BgNativePlugin extends Plugin {
    /* the system bars wear the page's own colour (theme-color, which follows the theme), with dark or light icons */
    @PluginMethod
    public void bars(PluginCall call) {
        String col = call.getString("color", "#F1F1EC"); boolean light = Boolean.TRUE.equals(call.getBoolean("light", true));
        getActivity().runOnUiThread(() -> {
            try {
                int c = android.graphics.Color.parseColor(col);
                android.view.Window w = getActivity().getWindow();
                w.getDecorView().setBackgroundColor(c);
                if (android.os.Build.VERSION.SDK_INT < 35) { w.setStatusBarColor(c); w.setNavigationBarColor(c); }
                androidx.core.view.WindowInsetsControllerCompat ic = androidx.core.view.WindowCompat.getInsetsController(w, w.getDecorView());
                ic.setAppearanceLightStatusBars(light); ic.setAppearanceLightNavigationBars(light);
            } catch (Exception ignored) {}
            call.resolve();
        });
    }
    @PluginMethod
    public void location(PluginCall call) {
        String u = call.getString("url");
        if (u == null || !u.startsWith("https://")) { call.reject("https only"); return; }
        new Thread(() -> {
            HttpURLConnection c = null;
            try {
                c = (HttpURLConnection) new URL(u).openConnection();
                c.setInstanceFollowRedirects(false); c.setConnectTimeout(15000); c.setReadTimeout(20000);
                int code = c.getResponseCode();
                JSObject r = new JSObject(); r.put("status", code); r.put("location", c.getHeaderField("Location"));
                call.resolve(r);
            } catch (Exception e) { call.reject(String.valueOf(e.getMessage())); }
            finally { if (c != null) c.disconnect(); }
        }).start();
    }
}
