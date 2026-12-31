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
    /* the live plugin, so SaveShot (the share sheet's "Save to photos") can tell the page it saved */
    static BgNativePlugin live;
    @Override public void load() { live = this; }
    static void shotSaved(boolean ok) { BgNativePlugin p = live; if (p == null) return; JSObject r = new JSObject(); r.put("ok", ok); p.notifyListeners("shareSaved", r, true); }
    /* bytes into the phone's gallery (Pictures/薄g) or Downloads/薄g; Android 10 and later */
    static void toGallery(android.content.Context ctx, byte[] bytes, String name, String mime) throws Exception {
        boolean img = mime.startsWith("image/");
        android.content.ContentValues v = new android.content.ContentValues();
        v.put(android.provider.MediaStore.MediaColumns.DISPLAY_NAME, name); v.put(android.provider.MediaStore.MediaColumns.MIME_TYPE, mime);
        v.put(android.provider.MediaStore.MediaColumns.RELATIVE_PATH, (img ? "Pictures" : "Download") + "/薄g");
        android.net.Uri uri = ctx.getContentResolver().insert(img ? android.provider.MediaStore.Images.Media.EXTERNAL_CONTENT_URI : android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
        if (uri == null) throw new Exception("no uri");
        try (java.io.OutputStream out = ctx.getContentResolver().openOutputStream(uri)) { out.write(bytes); }
    }
    /* one short, crisp knock of the phone's motor for one action (js/p1data.js buzz): what it was, v how strong (0–2).
       A motor that can be told how hard to knock plays the finer kind; others the phone's own tick, click and heavy click */
    @PluginMethod
    public void hap(PluginCall call) {
        call.resolve();
        String what = call.getString("what", "key"); int v = Math.max(0, Math.min(2, call.getInt("v", 1)));
        try {
            android.os.Vibrator m = (android.os.Vibrator) getContext().getSystemService(android.content.Context.VIBRATOR_SERVICE);
            if (m == null || !m.hasVibrator()) return;
            int n = "step".equals(what) ? 0 : "key".equals(what) || "no".equals(what) ? 1 : "land".equals(what) ? 2 : 3;
            boolean two = "no".equals(what) || "done".equals(what);
            if (android.os.Build.VERSION.SDK_INT >= 30) {
                int T = android.os.VibrationEffect.Composition.PRIMITIVE_TICK, C = android.os.VibrationEffect.Composition.PRIMITIVE_CLICK;
                if (m.areAllPrimitivesSupported(T, C)) {
                    float f = Math.min(1f, new float[]{.45f, .5f, .75f, 1f}[n] * new float[]{.55f, 1f, 1.6f}[v]);
                    android.os.VibrationEffect.Composition c = android.os.VibrationEffect.startComposition();
                    if (two) c.addPrimitive(C, f * .6f).addPrimitive(C, f, 90); else c.addPrimitive(n == 0 ? T : C, f);
                    m.vibrate(c.compose()); return;
                }
            }
            if (two) { int a = new int[]{90, 160, 255}[v]; m.vibrate(android.os.VibrationEffect.createWaveform(new long[]{0, 12, 90, 18}, new int[]{0, a * 2 / 3, 0, a}, -1)); return; }
            if (android.os.Build.VERSION.SDK_INT >= 29) {
                int k = (n == 0 ? 0 : n < 3 ? 1 : 2) + v - 1;
                m.vibrate(android.os.VibrationEffect.createPredefined(k <= 0 ? android.os.VibrationEffect.EFFECT_TICK : k == 1 ? android.os.VibrationEffect.EFFECT_CLICK : android.os.VibrationEffect.EFFECT_HEAVY_CLICK)); return;
            }
            m.vibrate(android.os.VibrationEffect.createOneShot(new long[]{8, 14, 18, 26}[n], new int[]{80, 150, 240}[v]));
        } catch (Exception ignored) {}
    }
    /* full screen (Settings › Look): the status and navigation bars hidden, a swipe from the edge shows them for a
       moment; the web view's insets follow (MainActivity), so the page takes the whole screen but the camera cut-out */
    @PluginMethod
    public void fullscreen(PluginCall call) {
        boolean on = Boolean.TRUE.equals(call.getBoolean("on", false));
        getActivity().runOnUiThread(() -> {
            MainActivity.full = on; getContext().getSharedPreferences("bg", android.content.Context.MODE_PRIVATE).edit().putBoolean("full", on).apply();
            android.view.Window w = getActivity().getWindow();
            if (on) ((MainActivity) getActivity()).hideBars();
            else androidx.core.view.WindowCompat.getInsetsController(w, w.getDecorView()).show(androidx.core.view.WindowInsetsCompat.Type.systemBars());
            androidx.core.view.ViewCompat.requestApplyInsets(w.getDecorView());
            call.resolve();
        });
    }
    /* what the frame meter (js/fpsmeter.js) can't see from the page: hz, the rate the screen runs at; max, the fastest it
       can; app, how often the system lets this app draw; drawn, how often the window really put a new picture up while
       something moved (the usual gap between frames, pauses left out), which the page's own count misses: a browser may run
       a page's scripts at 60 while its slides run at 120. Counts only while the meter is on */
    private final java.util.ArrayDeque<Long> fDrawn = new java.util.ArrayDeque<>(), fTicks = new java.util.ArrayDeque<>();
    private android.view.Window.OnFrameMetricsAvailableListener fL;
    private android.view.Choreographer.FrameCallback fC;
    private static void keep(java.util.ArrayDeque<Long> q, long t) { q.addLast(t); while (!q.isEmpty() && t - q.peekFirst() > 2_000_000_000L) q.removeFirst(); }
    private static int rate(java.util.ArrayDeque<Long> q) {
        java.util.ArrayList<Long> g = new java.util.ArrayList<>(); long last = 0;
        for (long t : q) { if (last > 0 && t > last && t - last < 60_000_000L) g.add(t - last); last = t; }
        if (g.size() < 5) return 0;
        java.util.Collections.sort(g); return (int) Math.round(1e9 / g.get(g.size() / 2));
    }
    @PluginMethod
    public void frames(PluginCall call) {
        final boolean on = Boolean.TRUE.equals(call.getBoolean("on", true));
        getActivity().runOnUiThread(() -> {
            android.view.Window w = getActivity().getWindow();
            if (on && fL == null) {
                fL = (win, m, dropped) -> keep(fDrawn, m.getMetric(android.view.FrameMetrics.INTENDED_VSYNC_TIMESTAMP));
                w.addOnFrameMetricsAvailableListener(fL, new android.os.Handler(android.os.Looper.getMainLooper()));
                fC = t -> { if (fC == null) return; keep(fTicks, t); android.view.Choreographer.getInstance().postFrameCallback(fC); };
                android.view.Choreographer.getInstance().postFrameCallback(fC);
            } else if (!on && fL != null) {
                w.removeOnFrameMetricsAvailableListener(fL); fL = null;
                android.view.Choreographer.getInstance().removeFrameCallback(fC); fC = null; fDrawn.clear(); fTicks.clear();
            }
            android.view.Display d = getActivity().getWindowManager().getDefaultDisplay(); float max = d.getRefreshRate();
            for (android.view.Display.Mode m : d.getSupportedModes()) max = Math.max(max, m.getRefreshRate());
            JSObject r = new JSObject();
            r.put("hz", Math.round(d.getRefreshRate())); r.put("max", Math.round(max)); r.put("app", rate(fTicks)); r.put("drawn", rate(fDrawn));
            call.resolve(r);
        });
    }
    /* the page behind an open panel, as one still picture: a CSS blur over the whole page is redone on every frame
       something moves (a scrolling panel, the rain), which a phone's GPU can't keep up with at 60. This copies what the
       web view shows at a quarter size, blurs it (three box passes ≈ a gaussian), and hands it back as a JPEG; the page
       then shows it in place of the live blurred layers */
    @PluginMethod
    public void backdrop(PluginCall call) {
        final int rad = Math.max(1, call.getInt("r", 3));
        getActivity().runOnUiThread(() -> {
            try {
                android.view.View v = getBridge().getWebView();
                int[] at = new int[2]; v.getLocationInWindow(at);
                int w = v.getWidth(), h = v.getHeight();
                if (w <= 0 || h <= 0) { call.reject("size"); return; }
                final android.graphics.Bitmap bm = android.graphics.Bitmap.createBitmap(Math.max(1, w / 4), Math.max(1, h / 4), android.graphics.Bitmap.Config.ARGB_8888);
                android.graphics.Rect src = new android.graphics.Rect(at[0], at[1], at[0] + w, at[1] + h);
                android.view.PixelCopy.request(getActivity().getWindow(), src, bm, res -> {
                    if (res != android.view.PixelCopy.SUCCESS) { call.reject("copy"); return; }
                    new Thread(() -> {
                        try {
                            boxBlur(bm, rad); boxBlur(bm, rad); boxBlur(bm, rad);
                            java.io.ByteArrayOutputStream o = new java.io.ByteArrayOutputStream();
                            bm.compress(android.graphics.Bitmap.CompressFormat.JPEG, 80, o);
                            JSObject r = new JSObject();
                            r.put("data", android.util.Base64.encodeToString(o.toByteArray(), android.util.Base64.NO_WRAP));
                            call.resolve(r);
                        } catch (Exception e) { call.reject("blur"); }
                    }).start();
                }, new android.os.Handler(android.os.Looper.getMainLooper()));
            } catch (Exception e) { call.reject("copy"); }
        });
    }
    /* one box-blur pass, rows then columns (running sums), in place */
    private static void boxBlur(android.graphics.Bitmap b, int r) {
        int w = b.getWidth(), h = b.getHeight(); int[] px = new int[w * h], out = new int[w * h];
        b.getPixels(px, 0, w, 0, 0, w, h);
        for (int pass = 0; pass < 2; pass++) {
            int[] in = pass == 0 ? px : out, to = pass == 0 ? out : px;
            int lines = pass == 0 ? h : w, len = pass == 0 ? w : h;
            for (int l = 0; l < lines; l++) {
                int sa = 0, sr = 0, sg = 0, sb = 0, n = 0;
                for (int i = -r; i <= r; i++) { int k = Math.min(len - 1, Math.max(0, i)); int c = in[pass == 0 ? l * w + k : k * w + l];
                    sa += c >>> 24; sr += (c >> 16) & 255; sg += (c >> 8) & 255; sb += c & 255; n++; }
                for (int i = 0; i < len; i++) {
                    to[pass == 0 ? l * w + i : i * w + l] = ((sa / n) << 24) | ((sr / n) << 16) | ((sg / n) << 8) | (sb / n);
                    int a0 = Math.max(0, i - r), a1 = Math.min(len - 1, i + r + 1);
                    int c0 = in[pass == 0 ? l * w + a0 : a0 * w + l], c1 = in[pass == 0 ? l * w + a1 : a1 * w + l];
                    sa += (c1 >>> 24) - (c0 >>> 24); sr += ((c1 >> 16) & 255) - ((c0 >> 16) & 255); sg += ((c1 >> 8) & 255) - ((c0 >> 8) & 255); sb += (c1 & 255) - (c0 & 255);
                }
            }
        }
        b.setPixels(px, 0, w, 0, 0, w, h);
    }
    /* how far the camera cut-out reaches into the page while in full screen (CSS px; 0 otherwise), see MainActivity */
    @PluginMethod
    public void cut(PluginCall call) {
        com.getcapacitor.JSObject r = new com.getcapacitor.JSObject(); r.put("top", MainActivity.cutTop); r.put("tz", MainActivity.tz); call.resolve(r);
    }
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
    /* the home-screen icon (js/p1.js iconApply → js/app.js): the alias of the chosen g on, the others off. Called on
       every theme change too, so it only touches what differs; the launcher may take a moment to show the new one */
    @PluginMethod
    public void icon(PluginCall call) {
        String id = call.getString("id", "g1");
        if (!id.matches("g([1-9]|1[0-4])")) { call.reject("unknown icon"); return; }
        /* only the new icon is switched on now; the others go off when the app leaves the screen (MainActivity.onStop),
           since switching off the icon the app was opened from, or leaving none on for a moment, makes Android close it */
        getContext().getSharedPreferences("bg", android.content.Context.MODE_PRIVATE).edit().putString("icon", id).apply();
        boolean changed = setIcon(getContext(), id, true, false);
        JSObject r = new JSObject(); r.put("changed", changed); call.resolve(r);
    }
    static boolean isOn(android.content.pm.PackageManager pm, android.content.ComponentName c, int n) {
        int now = pm.getComponentEnabledSetting(c);
        return now == android.content.pm.PackageManager.COMPONENT_ENABLED_STATE_ENABLED || (now == android.content.pm.PackageManager.COMPONENT_ENABLED_STATE_DEFAULT && n == 1);
    }
    /* on: switch the chosen icon on; off: switch every other one off */
    static boolean setIcon(android.content.Context ctx, String id, boolean on, boolean off) {
        android.content.pm.PackageManager pm = ctx.getPackageManager(); boolean changed = false;
        for (int n = 1; n <= 14; n++) {
            android.content.ComponentName c = new android.content.ComponentName(ctx, "app.bg.g.IconG" + n);
            boolean mine = ("g" + n).equals(id), now = isOn(pm, c, n);
            if (mine && on && !now) { pm.setComponentEnabledSetting(c, android.content.pm.PackageManager.COMPONENT_ENABLED_STATE_ENABLED, android.content.pm.PackageManager.DONT_KILL_APP); changed = true; }
            if (!mine && off && now) { pm.setComponentEnabledSetting(c, android.content.pm.PackageManager.COMPONENT_ENABLED_STATE_DISABLED, android.content.pm.PackageManager.DONT_KILL_APP); changed = true; }
        }
        return changed;
    }
    static void settleIcon(android.content.Context ctx) {
        String id = ctx.getSharedPreferences("bg", android.content.Context.MODE_PRIVATE).getString("icon", null);
        if (id == null || !id.matches("g([1-9]|1[0-4])")) return;
        try { setIcon(ctx, id, true, true); } catch (Exception ignored) {}
    }
    /* an address opened outside the app: Strava's sign-in (the Strava app takes it when installed); with browser:true
       always in the browser, for web pages an app would otherwise catch (Strava's developer settings) */
    @PluginMethod
    public void open(PluginCall call) {
        String u = call.getString("url");
        if (u == null || !u.startsWith("https://")) { call.reject("https only"); return; }
        android.content.Intent i = new android.content.Intent(android.content.Intent.ACTION_VIEW, android.net.Uri.parse(u)).addCategory(android.content.Intent.CATEGORY_BROWSABLE);
        if (Boolean.TRUE.equals(call.getBoolean("browser", false)))
            i.setSelector(android.content.Intent.makeMainSelectorActivity(android.content.Intent.ACTION_MAIN, android.content.Intent.CATEGORY_APP_BROWSER));
        try { getActivity().startActivity(i); call.resolve(); }
        catch (Exception e) {
            try { getActivity().startActivity(new android.content.Intent(android.content.Intent.ACTION_VIEW, android.net.Uri.parse(u))); call.resolve(); }
            catch (Exception e2) { call.reject(String.valueOf(e2.getMessage())); } }
    }
    /* a mail, written and left for the user to send in their own mail app ("Tell the developer", js/corosask.js) */
    @PluginMethod
    public void mail(PluginCall call) {
        String to = call.getString("to", "");
        if (!to.isEmpty() && !to.matches("[\\w.+-]+@[\\w.-]+")) { call.reject("bad address"); return; }
        android.content.Intent i = new android.content.Intent(android.content.Intent.ACTION_SENDTO, android.net.Uri.parse("mailto:" + to
            + "?subject=" + android.net.Uri.encode(call.getString("subject", "")) + "&body=" + android.net.Uri.encode(call.getString("body", ""))));
        try { getActivity().startActivity(i); call.resolve(); } catch (Exception e) { call.reject(String.valueOf(e.getMessage())); }
    }
    /* a picture from the app's own files (www/…) into the phone's photos, Pictures/薄g: something to upload where a
       site insists on an image (Strava's API app icon) */
    @PluginMethod
    public void saveImage(PluginCall call) {
        String path = call.getString("path", "icon-512.png"), name = call.getString("name", "bG.png");
        if (path.contains("..")) { call.reject("bad path"); return; }
        try (java.io.InputStream in = getContext().getAssets().open("public/" + path)) {
            if (android.os.Build.VERSION.SDK_INT < 29) { call.reject("old android"); return; }
            android.content.ContentValues v = new android.content.ContentValues();
            v.put(android.provider.MediaStore.Images.Media.DISPLAY_NAME, name); v.put(android.provider.MediaStore.Images.Media.MIME_TYPE, "image/png");
            v.put(android.provider.MediaStore.Images.Media.RELATIVE_PATH, "Pictures/薄g");
            android.net.Uri uri = getContext().getContentResolver().insert(android.provider.MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
            if (uri == null) { call.reject("no uri"); return; }
            try (java.io.OutputStream out = getContext().getContentResolver().openOutputStream(uri)) { byte[] b = new byte[8192]; int n; while ((n = in.read(b)) > 0) out.write(b, 0, n); }
            call.resolve();
        } catch (Exception e) { call.reject(String.valueOf(e.getMessage())); }
    }
    /* a file made in the page (base64 data): pictures go to Pictures/薄g, anything else (the progress file) to Download/薄g;
       before Android 10 there's no folder to write to without a permission, so the page falls back to share */
    @PluginMethod
    public void saveFile(PluginCall call) {
        String data = call.getString("data"), name = call.getString("name", "bG.png"), mime = call.getString("mime", "image/png");
        if (data == null) { call.reject("no data"); return; }
        if (android.os.Build.VERSION.SDK_INT < 29) { call.reject("old android"); return; }
        try {
            toGallery(getContext(), android.util.Base64.decode(data, android.util.Base64.DEFAULT), name, mime);
            call.resolve();
        } catch (Exception e) { call.reject(String.valueOf(e.getMessage())); }
    }
    /* the system share sheet with a file made in the page (the web view's navigator.share can't take files); with
       "save" (its label) the sheet also offers saving the picture to the gallery: Android 14's own action row, before
       that an entry of ours at the front of the list (SaveShot) */
    @PluginMethod
    public void share(PluginCall call) {
        String data = call.getString("data"), name = call.getString("name", "bG.png"), mime = call.getString("mime", "image/png");
        if (data == null || name.contains("/") || name.contains("..")) { call.reject("bad file"); return; }
        try {
            /* each share gets a folder of its own, so its address is new: share sheets keep a thumbnail per address, and
               the same name twice a day showed the earlier picture. Older folders are cleared */
            java.io.File root = new java.io.File(getContext().getCacheDir(), "share"); root.mkdirs();
            java.io.File[] old = root.listFiles();
            if (old != null) for (java.io.File o : old) { java.io.File[] in = o.listFiles(); if (in != null) for (java.io.File x : in) x.delete(); o.delete(); }
            String sub = String.valueOf(System.currentTimeMillis());
            java.io.File dir = new java.io.File(root, sub); dir.mkdirs();
            java.io.File f = new java.io.File(dir, name);
            try (java.io.FileOutputStream out = new java.io.FileOutputStream(f)) { out.write(android.util.Base64.decode(data, android.util.Base64.DEFAULT)); }
            android.net.Uri uri = androidx.core.content.FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", f);
            android.content.Intent send = new android.content.Intent(android.content.Intent.ACTION_SEND).setType(mime)
                .putExtra(android.content.Intent.EXTRA_STREAM, uri).addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION);
            send.setClipData(android.content.ClipData.newRawUri("", uri));
            android.content.Intent ch = android.content.Intent.createChooser(send, null).addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION);
            String save = call.getString("save", "");
            if (save != null && !save.isEmpty() && android.os.Build.VERSION.SDK_INT >= 29) {
                android.content.Intent si = new android.content.Intent(getContext(), SaveShot.class).putExtra("f", name).putExtra("d", sub).putExtra("m", mime);
                if (android.os.Build.VERSION.SDK_INT >= 34) {
                    android.app.PendingIntent pi = android.app.PendingIntent.getActivity(getContext(), 71, si, android.app.PendingIntent.FLAG_IMMUTABLE | android.app.PendingIntent.FLAG_UPDATE_CURRENT);
                    ch.putExtra(android.content.Intent.EXTRA_CHOOSER_CUSTOM_ACTIONS, new android.service.chooser.ChooserAction[]{
                        new android.service.chooser.ChooserAction.Builder(android.graphics.drawable.Icon.createWithResource(getContext(), R.drawable.ic_save_shot), save, pi).build()});
                } else {
                    ch.putExtra(android.content.Intent.EXTRA_INITIAL_INTENTS, new android.os.Parcelable[]{
                        new android.content.pm.LabeledIntent(si, getContext().getPackageName(), save, R.drawable.ic_save_shot)});
                }
            }
            getActivity().startActivity(ch);
            call.resolve();
        } catch (Exception e) { call.reject(String.valueOf(e.getMessage())); }
    }
    /* a page's text fetched natively, free of the web view's cross-origin rules: the food table, wherever it lives
       (Tencent Docs and other hosts don't let other sites read their data) */
    @PluginMethod
    public void fetchText(PluginCall call) {
        String u = call.getString("url");
        if (u == null || !u.startsWith("https://")) { call.reject("https only"); return; }
        new Thread(() -> {
            java.net.HttpURLConnection c = null;
            try {
                c = (java.net.HttpURLConnection) new java.net.URL(u).openConnection();
                c.setInstanceFollowRedirects(true); c.setConnectTimeout(15000); c.setReadTimeout(call.getInt("timeout", 30000));
                c.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Mobile Safari/537.36");
                c.setRequestProperty("Accept-Language", "zh-CN,zh;q=0.9,en;q=0.8");
                JSObject hs = call.getObject("headers");
                if (hs != null) { java.util.Iterator<String> it = hs.keys(); while (it.hasNext()) { String k = it.next(); c.setRequestProperty(k, hs.getString(k)); } }
                /* a body makes it a POST (an AI asked about a photo); method can say otherwise */
                String body = call.getString("body"), method = call.getString("method", body != null ? "POST" : "GET");
                c.setRequestMethod(method);
                if (body != null) { c.setDoOutput(true); byte[] bb = body.getBytes("UTF-8"); c.setFixedLengthStreamingMode(bb.length);
                    try (java.io.OutputStream os = c.getOutputStream()) { os.write(bb); } }
                int code = c.getResponseCode();
                java.io.InputStream in = code >= 400 ? c.getErrorStream() : c.getInputStream();
                java.io.ByteArrayOutputStream o = new java.io.ByteArrayOutputStream(); byte[] b = new byte[16384]; int n;
                if (in != null) { while ((n = in.read(b)) > 0 && o.size() < 12_000_000) o.write(b, 0, n); in.close(); }
                JSObject r = new JSObject(); r.put("status", code); r.put("text", o.toString("UTF-8")); call.resolve(r);
            } catch (Exception e) { call.reject(String.valueOf(e.getMessage())); }
            finally { if (c != null) c.disconnect(); }
        }).start();
    }
    /* what's on the clipboard, for the paste keys beside a key or link box (the web view may not read it itself) */
    @PluginMethod
    public void paste(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            String t = "";
            try { android.content.ClipboardManager cm = (android.content.ClipboardManager) getContext().getSystemService(android.content.Context.CLIPBOARD_SERVICE);
                if (cm != null && cm.hasPrimaryClip() && cm.getPrimaryClip().getItemCount() > 0) { CharSequence c = cm.getPrimaryClip().getItemAt(0).coerceToText(getContext()); if (c != null) t = c.toString(); } }
            catch (Exception ignored) {}
            JSObject r = new JSObject(); r.put("text", t); call.resolve(r);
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
