// sw.js : الأوفلاين والتحديث التلقائي

// غيّر الرقم ده (v1 ثم v2 ثم v3...) كل ما ترفع نسخة جديدة من التطبيق على GitHub،
// عشان الموبايلات تعرف إن فيه تحديث
const CACHE_VERSION = 'v4';

const SHELL_CACHE = 'aldelr-shell-' + CACHE_VERSION;
const RUNTIME_CACHE = 'aldelr-runtime';

// ملفات التطبيق الأساسية: بتتحفظ أول ما التطبيق يتثبت
const SHELL_FILES = [
  './',
  'index.html',
  'manifest.json',

  'css/base.css',
  'css/layout.css',
  'css/ui.css',
  'css/splash.css',
  'css/home.css',
  'css/library.css',
  'css/details.css',
  'css/reader.css',
  'css/player.css',
  'css/popups.css',
  'css/stars.css',
  'css/games.css',
  'css/ship.css',
  'css/memory.css',
  'css/settings.css',
  'css/sheet.css',
  'css/developer.css',
  'css/welcome.css',
  'css/planets.css',
  'css/space.css',

  'data/config.js',
  'data/novels.js',
  'data/novels-romance.js',
  'data/novels-more.js',
  'data/songs.js',

  'js/storage.js',
  'js/novel-state.js',
  'js/novel-card.js',
  'js/planets.js',
  'js/popups.js',
  'js/home.js',
  'js/library.js',
  'js/details.js',
  'js/reader.js',
  'js/player.js',
  'js/economy.js',
  'js/stars.js',
  'js/backup.js',
  'js/games-hub.js',
  'js/games/star-catcher.js',
  'js/games/ship.js',
  'js/games/memory.js',
  'js/settings.js',
  'js/reading-font.js',
  'js/developer.js',
  'js/welcome.js',
  'js/pwa.js',
  'js/sky.js',
  'js/app.js',

  'images/icons/icon-192.png',
  'images/icons/icon-512.png'
];

// أول تثبيت: نحفظ ملفات التطبيق. ولو ملف ناقص ما نوقفش باقي الملفات
self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(SHELL_CACHE).then(function (cache) {
      return Promise.all(
        SHELL_FILES.map(function (file) {
          return cache.add(file).catch(function () {
            console.warn('ملف ناقص في التخزين: ' + file);
          });
        })
      );
    })
  );
});

// لما النسخة تشتغل: نمسح تخزين النسخ القديمة (والأغاني والروايات المحفوظة تفضل)
self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches
      .keys()
      .then(function (names) {
        return Promise.all(
          names
            .filter(function (name) {
              return name.indexOf('aldelr-shell-') === 0 && name !== SHELL_CACHE;
            })
            .map(function (name) {
              return caches.delete(name);
            })
        );
      })
      .then(function () {
        return self.clients.claim();
      })
  );
});

// الصفحة بتبعت الرسالة دي لما المستخدمة تضغط "حدّث دلوقتي"
self.addEventListener('message', function (event) {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// بتقص جزء من الملف لو المتصفح طلب جزء بس (الصوت بيطلب كده)
function makeRangeResponse(request, response) {
  const rangeHeader = request.headers.get('range');
  if (!rangeHeader) {
    return Promise.resolve(response);
  }

  return response.arrayBuffer().then(function (buffer) {
    const total = buffer.byteLength;
    const match = /bytes=(\d*)-(\d*)/.exec(rangeHeader);
    let start = 0;
    let end = total - 1;

    if (match) {
      if (match[1] !== '') {
        start = parseInt(match[1], 10);
        if (match[2] !== '') {
          end = parseInt(match[2], 10);
        }
      } else if (match[2] !== '') {
        // "آخر N بايت"
        start = Math.max(0, total - parseInt(match[2], 10));
      }
    }

    if (end >= total) {
      end = total - 1;
    }
    if (start > end) {
      return new Response('', { status: 416, headers: { 'Content-Range': 'bytes */' + total } });
    }

    const body = buffer.slice(start, end + 1);
    return new Response(body, {
      status: 206,
      statusText: 'Partial Content',
      headers: {
        'Content-Type': response.headers.get('Content-Type') || 'audio/mpeg',
        'Content-Range': 'bytes ' + start + '-' + end + '/' + total,
        'Content-Length': String(body.byteLength)
      }
    });
  });
}

// الأغاني: لو محفوظة نقدمها من الذاكرة، وإلا نحملها كلها مرة واحدة ونحفظها
function handleSong(request) {
  return caches.open(RUNTIME_CACHE).then(function (cache) {
    return cache.match(request.url).then(function (cached) {
      if (cached) {
        return makeRangeResponse(request, cached);
      }

      return fetch(request.url).then(function (response) {
        if (!response.ok) {
          return response;
        }
        cache.put(request.url, response.clone());
        return makeRangeResponse(request, response);
      });
    });
  });
}

// نقدم المحفوظ فوراً، وفي الخلفية نحمل النسخة الجديدة ونحفظها للمرة الجاية
function staleWhileRevalidate(request) {
  return caches.open(RUNTIME_CACHE).then(function (cache) {
    return cache.match(request).then(function (cached) {
      const network = fetch(request)
        .then(function (response) {
          if (response && (response.status === 200 || response.type === 'opaque')) {
            cache.put(request, response.clone());
          }
          return response;
        })
        .catch(function () {
          return cached || Response.error();
        });

      return cached || network;
    });
  });
}

// ملفات التطبيق: من الذاكرة لو موجودة، وإلا من النت
function cacheFirst(request) {
  return caches.match(request, { ignoreSearch: true }).then(function (cached) {
    if (cached) {
      return cached;
    }

    return fetch(request).catch(function () {
      if (request.mode === 'navigate') {
        return caches.match('index.html');
      }
      return Response.error();
    });
  });
}

self.addEventListener('fetch', function (event) {
  const request = event.request;
  if (request.method !== 'GET') {
    return;
  }

  const url = new URL(request.url);

  // الخطوط من جوجل
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(staleWhileRevalidate(request));
    return;
  }

  // أي حاجة من موقع تاني ما بنتدخلش فيها
  if (url.origin !== self.location.origin) {
    return;
  }

  if (url.pathname.indexOf('/songs/') !== -1) {
    event.respondWith(handleSong(request));
    return;
  }

  // نصوص الروايات والصور
  if (url.pathname.indexOf('/data/novels/') !== -1 || url.pathname.indexOf('/images/') !== -1) {
    event.respondWith(staleWhileRevalidate(request));
    return;
  }

  event.respondWith(cacheFirst(request));
});
