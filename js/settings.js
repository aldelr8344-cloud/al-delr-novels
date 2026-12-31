// js/settings.js : شاشة الإعدادات

const ANIM_OPTIONS = [
  { key: 'full', label: 'كامل' },
  { key: 'light', label: 'خفيف' }
];

// اختيارات اسم الدلع: متغير + الأسماء اللي في config.js
function getNicknameOptions() {
  const options = [{ key: 'random', label: 'متغير' }];

  CONFIG.nicknames.forEach(function (name) {
    options.push({ key: name, label: name });
  });

  return options;
}

function setSwitch(button, isOn) {
  button.classList.toggle('on', isOn);
  button.setAttribute('aria-checked', isOn ? 'true' : 'false');
}

function renderSegment(containerId, options, currentKey, onSelect) {
  const container = document.getElementById(containerId);
  container.innerHTML = '';

  options.forEach(function (option) {
    const className = 'seg-btn' + (option.key === currentKey ? ' active' : '');
    const button = makeEl('button', className, option.label);

    button.addEventListener('click', function () {
      onSelect(option.key);
    });

    container.appendChild(button);
  });
}

function isMusicOn() {
  return loadValue('musicOn', true) !== false;
}

function isNeonOn() {
  return loadValue('neonOn', true) !== false;
}

function getAnimMode() {
  return loadValue('animMode', 'full') === 'light' ? 'light' : 'full';
}

function getNicknameSetting() {
  const saved = loadValue('nickname', 'random');
  if (saved !== 'random' && CONFIG.nicknames.indexOf(saved) === -1) {
    return 'random';
  }
  return saved;
}

// بتطبق الإعدادات المحفوظة على التطبيق
function applyAnimMode() {
  const mode = getAnimMode();
  setSkyMode(mode);
  document.body.classList.toggle('light-anim', mode === 'light');
}

function applyNeon() {
  document.body.classList.toggle('no-neon', !isNeonOn());
}

function renderSettings() {
  setSwitch(document.getElementById('set-music'), isMusicOn());
  setSwitch(document.getElementById('set-neon'), isNeonOn());

  renderSegment('set-anim', ANIM_OPTIONS, getAnimMode(), function (key) {
    saveValue('animMode', key);
    applyAnimMode();
    renderSettings();
  });

  renderSegment('set-nick', getNicknameOptions(), getNicknameSetting(), function (key) {
    saveValue('nickname', key);
    document.dispatchEvent(new CustomEvent('settings:changed'));
    renderSettings();
  });
}

// بتمسح كل بيانات التطبيق من الجهاز وتعيد التشغيل
function resetAllData() {
  try {
    const keys = [];

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key.indexOf(STORAGE_PREFIX) === 0) {
        keys.push(key);
      }
    }

    keys.forEach(function (key) {
      localStorage.removeItem(key);
    });
  } catch (error) {
    console.error('فشل المسح: ' + error.message);
    showToast('تعذر مسح البيانات');
    return;
  }

  showToast('تم المسح، جاري إعادة التشغيل...');
  setTimeout(function () {
    location.reload();
  }, 900);
}

function confirmReset() {
  showPopup({
    icon: 'lock',
    title: 'مسح كل البيانات؟',
    text: 'هيتمسح نجومك وتقدمك واللي فتحته. ما تقدرش ترجعه غير بكود نسخة احتياطية.',
    buttons: [
      { label: 'نسخة احتياطية الأول', style: 'gold', onClick: openBackupMenu },
      { label: 'مسح', style: 'main', onClick: resetAllData },
      { label: 'إلغاء', style: 'ghost' }
    ]
  });
}

function initSettings() {
  applyAnimMode();
  applyNeon();
  renderSettings();

  document.getElementById('set-music').addEventListener('click', function () {
    setMusicEnabled(!isMusicOn());
    renderSettings();
  });

  document.getElementById('set-neon').addEventListener('click', function () {
    saveValue('neonOn', !isNeonOn());
    applyNeon();
    renderSettings();
  });

  document.getElementById('set-backup').addEventListener('click', openBackupMenu);
  document.getElementById('set-reset').addEventListener('click', confirmReset);

  document.addEventListener('screen:shown', function (event) {
    if (event.detail === 'screen-settings') {
      renderSettings();
    }
  });
}