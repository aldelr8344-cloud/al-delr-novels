// js/pwa.js : تسجيل الأوفلاين + نافذة التحديث + نافذة "مفيش نت" + مسح الأغاني المحفوظة

const RUNTIME_CACHE_NAME = 'aldelr-runtime';

// في معاينة Spck (localhost) ما بنسجلش الأوفلاين عشان ما يخزنش نسخ قديمة
function isLocalHost() {
  return location.hostname === 'localhost' || location.hostname === '127.0.0.1';
}

function showUpdatePopup(worker) {
  showPopup({
    icon: 'refresh',
    title: 'نسخة جديدة متاحة',
    text: 'حدّث عشان تلاقي آخر التحسينات',
    buttons: [
      {
        label: 'حدّث دلوقتي',
        style: 'main',
        onClick: function () {
          worker.postMessage({ type: 'SKIP_WAITING' });
        }
      },
      { label: 'بعدين', style: 'ghost' }
    ]
  });
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator) || isLocalHost()) {
    return;
  }

  // لو مفيش نسخة شغالة قبل كده (أول زيارة) ما نعيدش تحميل الصفحة
  const hadController = Boolean(navigator.serviceWorker.controller);
  let reloading = false;

  navigator.serviceWorker.addEventListener('controllerchange', function () {
    if (!hadController || reloading) {
      return;
    }
    reloading = true;
    location.reload();
  });

  navigator.serviceWorker
    .register('sw.js')
    .then(function (registration) {
      // فيه نسخة جديدة مستنية من قبل
      if (registration.waiting && navigator.serviceWorker.controller) {
        showUpdatePopup(registration.waiting);
      }

      // نسخة جديدة بتتحمل دلوقتي
      registration.addEventListener('updatefound', function () {
        const worker = registration.installing;
        if (!worker) {
          return;
        }

        worker.addEventListener('statechange', function () {
          if (worker.state === 'installed' && navigator.serviceWorker.controller) {
            showUpdatePopup(worker);
          }
        });
      });
    })
    .catch(function (error) {
      console.error('فشل تسجيل الأوفلاين: ' + error.message);
    });
}

function initConnectionNotices() {
  window.addEventListener('offline', function () {
    showPopup({
      icon: 'offline',
      title: 'مفيش نت',
      text: 'الروايات والأغاني اللي اتحفظت قبل كده شغالة عادي',
      buttons: [{ label: 'تمام', style: 'main' }]
    });
  });

  window.addEventListener('online', function () {
    showToast('رجع النت');
  });
}

// حجم الأغاني المحفوظة بالبايت (null لو التخزين مش متاح)
async function getSongsCacheSize() {
  if (!('caches' in window)) {
    return null;
  }

  try {
    const cache = await caches.open(RUNTIME_CACHE_NAME);
    const requests = await cache.keys();
    let total = 0;

    for (let i = 0; i < requests.length; i++) {
      if (requests[i].url.indexOf('/songs/') === -1) {
        continue;
      }

      const response = await cache.match(requests[i]);
      if (response) {
        total += Number(response.headers.get('content-length')) || 0;
      }
    }

    return total;
  } catch (error) {
    return null;
  }
}

async function renderSongsCacheSize() {
  const label = document.getElementById('set-songs-size');
  const size = await getSongsCacheSize();

  if (size === null || isLocalHost()) {
    label.textContent = '';
    return;
  }

  label.textContent = (size / 1024 / 1024).toFixed(1) + ' ميجا';
}

async function clearSongsCache() {
  try {
    const cache = await caches.open(RUNTIME_CACHE_NAME);
    const requests = await cache.keys();

    for (let i = 0; i < requests.length; i++) {
      if (requests[i].url.indexOf('/songs/') !== -1) {
        await cache.delete(requests[i]);
      }
    }

    showToast('تم مسح الأغاني المحفوظة');
  } catch (error) {
    showToast('تعذر المسح');
  }

  renderSongsCacheSize();
}

function confirmClearSongs() {
  showPopup({
    icon: 'lock',
    title: 'مسح الأغاني المحفوظة؟',
    text: 'هتتحمل تاني من النت لما تشغلها (هتستهلك نت).',
    buttons: [
      { label: 'مسح', style: 'main', onClick: clearSongsCache },
      { label: 'إلغاء', style: 'ghost' }
    ]
  });
}

function initPwa() {
  registerServiceWorker();
  initConnectionNotices();
  renderSongsCacheSize();

  document.getElementById('set-songs-cache').addEventListener('click', confirmClearSongs);

  document.addEventListener('screen:shown', function (event) {
    if (event.detail === 'screen-settings') {
      renderSongsCacheSize();
    }
  });
}