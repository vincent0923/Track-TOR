package app.bg.g;

import android.os.Build;
import android.os.Bundle;
import android.view.Display;
import android.view.WindowManager;
import android.view.ViewGroup.MarginLayoutParams;
import android.view.View;
import android.webkit.CookieManager;
import android.webkit.WebView;
import android.webkit.WebSettings;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    static volatile float cutTop = 0;
    /* full screen as set (BgNativePlugin.fullscreen), kept so the next start is full from the first frame */
    static boolean full;
    void hideBars() {
        androidx.core.view.WindowInsetsControllerCompat ic = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        ic.setSystemBarsBehavior(androidx.core.view.WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        ic.hide(WindowInsetsCompat.Type.systemBars());
    }
    /* back from the app switcher or a dialog: the bars it brought in go away again */
    @Override
    public void onWindowFocusChanged(boolean has) { super.onWindowFocusChanged(has); if (has && full) hideBars(); }
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(BgNativePlugin.class);
        registerPlugin(HealthPlugin.class);
        registerPlugin(MediaPlugin.class);
        registerPlugin(GDrivePlugin.class);
        registerPlugin(WidgetPlugin.class);
        registerPlugin(AppUpdatePlugin.class);
        full = getSharedPreferences("bg", MODE_PRIVATE).getBoolean("full", false);
        super.onCreate(savedInstanceState);
        /* the page keeps clear of the status bar, the navigation bar, a camera cut-out and the keyboard: the window
           draws edge to edge (Android 15 insists on it), and the web view is inset by whichever of them takes the
           most room on each side, so a panel with a text box rises above the keyboard instead of hiding under it */
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        WebView wv = getBridge().getWebView();
        ViewCompat.setOnApplyWindowInsetsListener(wv, (v, wi) -> {
            /* full screen: only the setting counts, not whether the bars show this moment. The app-switch gesture, a swipe
               from the edge or another window lets them in over the page for a while; the page must not move for them */
            Insets cut = wi.getInsets(WindowInsetsCompat.Type.displayCutout());
            Insets bars = full ? cut : wi.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            Insets ime = wi.getInsets(WindowInsetsCompat.Type.ime());
            MarginLayoutParams m = (MarginLayoutParams) v.getLayoutParams();
            int bottom = Math.max(bars.bottom, ime.bottom);
            /* full screen: the status bar is gone but the camera cut-out stays. The page then runs up to the top edge
               (its own background, not a flat strip) and keeps its content clear of the cut-out itself (--cut-top,
               BgNativePlugin.cut) */
            int top = full ? 0 : bars.top;
            cutTop = full ? bars.top / v.getResources().getDisplayMetrics().density : 0;
            if (m.leftMargin != bars.left || m.topMargin != top || m.rightMargin != bars.right || m.bottomMargin != bottom) {
                m.leftMargin = bars.left; m.topMargin = top; m.rightMargin = bars.right; m.bottomMargin = bottom;
                v.setLayoutParams(m);
            }
            return WindowInsetsCompat.CONSUMED;
        });
        ViewCompat.requestApplyInsets(wv);
        if (full) hideBars();
        /* an app doesn't zoom: no pinch, no double-tap zoom, no zoom buttons (the page's viewport says the same) */
        WebSettings ws = wv.getSettings();
        ws.setSupportZoom(false); ws.setBuiltInZoomControls(false); ws.setDisplayZoomControls(false);
        textZoom();
        /* Spotify plays inside the page (Web Playback SDK, an iframe from sdk.scdn.co with its own cookies): sound may
           start from a Web API call rather than a touch. Its DRM (protected media) is granted by Capacitor's own
           BridgeWebChromeClient, which allows every request that isn't the camera or microphone */
        ws.setMediaPlaybackRequiresUserGesture(false);
        CookieManager.getInstance().setAcceptThirdPartyCookies(wv, true);
        /* the ends of the page stretch like the phone's own lists (Android 12+); the older glow stays off */
        wv.setOverScrollMode(Build.VERSION.SDK_INT >= 31 ? View.OVER_SCROLL_IF_CONTENT_SCROLLS : View.OVER_SCROLL_NEVER);
        fastest();
    }
    /* ask for the screen's highest refresh rate (90/120 Hz) at the current resolution: many phones keep an app at
       60 Hz unless it asks, and a web view can only draw as often as its window is shown */
    private void fastest() {
        /* Android 15+ also lets the rate sink by itself between and after touches; not in this window: a panel let go
           would slide on at half the rate the finger had been drawing it at */
        if (Build.VERSION.SDK_INT >= 35) { getWindow().setFrameRatePowerSavingsBalanced(false); getWindow().setFrameRateBoostOnTouchEnabled(true); }
        Display d = getWindowManager().getDefaultDisplay();
        if (d == null) return;
        Display.Mode cur = d.getMode(), best = cur;
        for (Display.Mode m : d.getSupportedModes())
            if (m.getPhysicalWidth() == cur.getPhysicalWidth() && m.getPhysicalHeight() == cur.getPhysicalHeight()
                    && m.getRefreshRate() > best.getRefreshRate()) best = m;
        WindowManager.LayoutParams lp = getWindow().getAttributes();
        if (lp.preferredDisplayModeId == best.getModeId() && lp.preferredRefreshRate == best.getRefreshRate()) return;
        lp.preferredDisplayModeId = best.getModeId();
        lp.preferredRefreshRate = best.getRefreshRate();
        getWindow().setAttributes(lp);
    }
    /* the page's text follows the phone's font size, up to twice: the page is told by how much (BgNativePlugin.cut) and lets
       its big figures grow less (js/early.js textBig). tools/devices.mjs checks every page at 130% and 200% */
    static float tz = 1f;
    private void textZoom() {
        tz = Math.max(0.85f, Math.min(getResources().getConfiguration().fontScale, 2f));
        getBridge().getWebView().getSettings().setTextZoom(Math.round(tz * 100));
    }
    @Override
    public void onResume() {
        super.onResume();
        fastest();
        textZoom();
        /* the page shows its own lyrics subtitles while it's on screen; the ones over other apps wait */
        LyricOverlay.INSTANCE.front(this, true);
    }
    /* the app icon picked inside the app takes over the home screen once the app is out of sight (BgNativePlugin.icon) */
    @Override
    public void onStop() {
        super.onStop();
        LyricOverlay.INSTANCE.front(this, false);
        BgNativePlugin.settleIcon(getApplicationContext());
    }
}
