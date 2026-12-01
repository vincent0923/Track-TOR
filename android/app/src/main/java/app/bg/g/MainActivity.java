package app.bg.g;

import android.os.Bundle;
import android.view.ViewGroup.MarginLayoutParams;
import android.view.View;
import android.webkit.WebView;
import android.webkit.WebSettings;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(BgNativePlugin.class);
        registerPlugin(HealthPlugin.class);
        registerPlugin(MediaPlugin.class);
        super.onCreate(savedInstanceState);
        /* the page keeps clear of the status bar, the navigation bar, a camera cut-out and the keyboard: the window
           draws edge to edge (Android 15 insists on it), and the web view is inset by whichever of them takes the
           most room on each side, so a panel with a text box rises above the keyboard instead of hiding under it */
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        WebView wv = getBridge().getWebView();
        ViewCompat.setOnApplyWindowInsetsListener(wv, (v, wi) -> {
            Insets bars = wi.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            Insets ime = wi.getInsets(WindowInsetsCompat.Type.ime());
            MarginLayoutParams m = (MarginLayoutParams) v.getLayoutParams();
            int bottom = Math.max(bars.bottom, ime.bottom);
            if (m.leftMargin != bars.left || m.topMargin != bars.top || m.rightMargin != bars.right || m.bottomMargin != bottom) {
                m.leftMargin = bars.left; m.topMargin = bars.top; m.rightMargin = bars.right; m.bottomMargin = bottom;
                v.setLayoutParams(m);
            }
            return WindowInsetsCompat.CONSUMED;
        });
        ViewCompat.requestApplyInsets(wv);
        /* an app doesn't zoom: no pinch, no double-tap zoom, no zoom buttons (the page's viewport says the same) */
        WebSettings ws = wv.getSettings();
        ws.setSupportZoom(false); ws.setBuiltInZoomControls(false); ws.setDisplayZoomControls(false);
        /* no overscroll glow or stretch at the ends of the page */
        wv.setOverScrollMode(View.OVER_SCROLL_NEVER);
    }
    /* the app icon picked inside the app takes over the home screen once the app is out of sight (BgNativePlugin.icon) */
    @Override
    public void onStop() {
        super.onStop();
        BgNativePlugin.settleIcon(getApplicationContext());
    }
}
