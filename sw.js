// Service Worker for 薄g (bG) PWA
const CACHE_NAME = "tracktor-pwa-v106";
const ASSETS = [
  "./",
  "./index.html",
  "./css/parts/keys.css",
  "./css/parts/miniplayer.css",
  "./css/p1.css",
  "./css/parts/page.css",
  "./css/parts/bowls.css",
  "./css/parts/dock.css",
  "./css/parts/liquid.css",
  "./css/focus-cflow.css",
  "./css/native-polish.css",
  "./css/wide.css",
  "./css/focus-ipod.css",
  "./css/ipod-hd.css",
  "./css/ipod-thumbs.css",
  "./css/mdflow.css",
  "./css/discflow.css",
  "./css/themes/fam-aurora.css",
  "./css/themes/fam-ipclassic.css",
  "./css/themes/fam-ipcolour.css",
  "./css/themes/aurora.css",
  "./css/themes/aqua.css",
  "./css/themes/halo.css",
  "./css/themes/tm4.css",
  "./css/themes/braun.css",
  "./css/themes/bike.css",
  "./css/themes/dyson.css",
  "./css/themes/paper.css",
  "./css/themes/ipc.css",
  "./css/themes/ipsmk.css",
  "./css/themes/ipclr.css",
  "./css/themes/sunoc.css",
  "./css/themes/mist.css",
  "./css/themes/slate.css",
  "./css/themes/dunh.css",
  "./css/themes/cloud.css",
  "./css/themes/dusk.css",
  "./css/themes/plume.css",
  "./css/themes/blobe.css",
  "./css/themes/forest.css",
  "./js/early.js",
  "./js/themereg.js",
  "./js/themeota.js",
  "./js/hant.js",
  "./js/core.js",
  "./js/infodata.js",
  "./js/info.js",
  "./js/engflow.js",
  "./js/diet.js",
  "./js/confetti.js",
  "./js/sheetcore.js",
  "./js/backupcore.js",
  "./js/archive.js",
  "./js/p1data.js",
  "./js/p1fx.js",
  "./js/motion.js",
  "./js/p1stack.js",
  "./js/corosmap.js",
  "./js/corosask.js",
  "./js/coros.js",
  "./js/engine.js",
  "./js/scratch.js",
  "./js/p1.js",
  "./js/pages.js",
  "./js/pwa-update.js",
  "./js/cfart.js",
  "./js/cfart-worker.js",
  "./js/fpsmeter.js",
  "./js/p1focus.js",
  "./js/p1cflow.js",
  "./js/ipod-art.js",
  "./js/p1ipod.js",
  "./js/p1settings.js", "./js/goalnext.js", "./js/appupdate.js",
  "./js/moves.js",
  "./js/bowls.js",
  "./js/mvmerge.js",
  "./js/p1day.js",
  "./js/cycle.js",
  "./js/inbox.js",
  "./js/ready.js",
  "./js/weekly.js",
  "./js/tpl.js",
  "./js/liquid.js",
  "./js/strava.js","./js/cloudbk.js","./js/board.js",
  "./js/app.js",
  "./js/sysmusic.js",
  "./js/p1weather.js",
  "./js/p1music.js",
  "./js/mddiscs.js",
  "./js/mdota.js",
  "./js/mdflow.js",
  "./js/discflow.js",
  "./js/widget.js",
  "./js/mflow.js",
  "./css/mflow.css",
  "./js/plart.js",
  "./js/aicam.js",
  "./manifest.json?v=9",
  "./icon-192.png?v=9",
  "./icon-512.png?v=9",
  "./icon-maskable-512.png?v=9",
  "./apple-touch-icon.png?v=9",
  "./fonts/bg-pixel-sc.woff2",
  "./fonts/doto-wght.woff2",
  "./fonts/geist-wght.woff2",
  "./fonts/inter-tight-wght.woff2",
  "./fonts/paper-num-wght.woff2",
  "./img/gcoin.webp",
  "./img/tex-0.webp",
  "./img/kraft.webp",
  "./snd/tear.mp3",
  "./snd/fx-conf-big.mp3","./snd/fx-conf.mp3","./snd/fx-disc-big.mp3","./snd/fx-disc.mp3","./snd/fx-fw-big.mp3","./snd/fx-fw.mp3","./snd/fx-gel-big.mp3","./snd/fx-gel.mp3","./snd/fx-glint-big.mp3","./snd/fx-glint.mp3","./snd/fx-leaf-big.mp3","./snd/fx-leaf.mp3","./snd/fx-led-big.mp3","./snd/fx-led.mp3","./snd/fx-paper-big.mp3","./snd/fx-paper.mp3","./snd/fx-petal-big.mp3","./snd/fx-petal.mp3",
  "./snd/tick.mp3","./snd/ex.mp3","./snd/lever.mp3","./snd/tap1.mp3","./snd/tap2.mp3","./snd/open.mp3","./snd/back.mp3","./snd/detent.mp3",
  "./img/bg-cloud.webp",
  "./img/bg-dusk.webp",
  "./img/bg-plume.webp",
  "./img/bg-dunh.webp",
  "./img/bg-dunh-blur.webp",
  "./img/bg-cloud-blur.webp",
  "./img/bg-dusk-blur.webp",
  "./img/bg-plume-blur.webp",
  "./img/bg-mist-light-blur.webp",
  "./img/bg-mist-dark-blur.webp",
  "./img/bg-slate-light-blur.webp",
  "./img/bg-slate-dark-blur.webp",
  "./img/tex-1.webp",
  "./img/tex-3.webp",
  "./img/tex-6.webp",
  "./img/tex-paper.webp",
  "./img/tex-paper-d.webp",
  "./img/ipc-light.webp",
  "./img/rivet.webp",
  "./img/ipc-dark.webp",
  "./img/grunge-1.webp",
  "./img/grunge-2.webp",
  "./img/grunge-3.webp"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;   // COROS and other sites go straight to the network
  // Network first for the page, its code and the manifest (so a new app icon is seen); the cached copy
  // is used only when offline. Scripts and styles carry a ?v= stamp from tools/stamp.py, so a new page can't
  // pick up old ones; when a newly stamped copy is stored, the copies with older stamps are dropped.
  if (e.request.mode === "navigate" || /\.(html|js|css|json)$/.test(url.pathname) || url.pathname.endsWith("/")) {
    e.respondWith(
      fetch(e.request, { cache: "no-cache" }).then((resp) => {
        if (resp && resp.status === 200) {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(e.request, copy).then(() => {
            if (!url.search) return;
            return cache.keys().then((keys) => Promise.all(keys.filter((k) => { const u = new URL(k.url); return u.pathname === url.pathname && u.search !== url.search; }).map((k) => cache.delete(k))));
          }));
        }
        return resp;
      }).catch(() => caches.match(e.request, { ignoreSearch: false }).then(cached => cached || caches.match(e.request, { ignoreSearch: true })).then(cached => cached || (e.request.mode === "navigate" ? caches.match("./index.html") : Response.error())))
    );
    return;
  }
  // Cache first for files that never change in place (app icons, fonts, manifest)
  e.respondWith(
    caches.match(e.request).then((cached) => cached || fetch(e.request).then((resp) => {
      if (resp && resp.status === 200) {
        const copy = resp.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(e.request, copy));
      }
      return resp;
    }))
  );
});
