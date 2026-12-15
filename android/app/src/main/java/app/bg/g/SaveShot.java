package app.bg.g;

import android.app.Activity;
import android.os.Bundle;

/* "Save to photos" in the share sheet (BgNative.share): copies the picture just shared (cache/share/<time>/<name>, only by
   folder and name, so nothing else can be reached through it) into the gallery, tells the page (shareSaved: the tick) and closes
   without showing anything */
public class SaveShot extends Activity {
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        boolean ok = false;
        try {
            String name = getIntent().getStringExtra("f"), sub = getIntent().getStringExtra("d"), mime = getIntent().getStringExtra("m");
            if (name != null && !name.contains("/") && !name.contains("..") && sub != null && sub.matches("\\d+") && android.os.Build.VERSION.SDK_INT >= 29) {
                java.io.File f = new java.io.File(new java.io.File(new java.io.File(getCacheDir(), "share"), sub), name);
                byte[] bytes = new byte[(int) f.length()];
                try (java.io.FileInputStream in = new java.io.FileInputStream(f)) { int n = 0; while (n < bytes.length) { int r = in.read(bytes, n, bytes.length - n); if (r < 0) break; n += r; } }
                BgNativePlugin.toGallery(this, bytes, name, mime != null && mime.startsWith("image/") ? mime : "image/png");
                ok = true;
            }
        } catch (Exception e) { ok = false; }
        BgNativePlugin.shotSaved(ok);
        finish();
        overridePendingTransition(0, 0);
    }
}
