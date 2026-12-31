// js/welcome.js : الرسالة الترحيبية (أول مرة بس)

function renderWelcomeText() {
  document.getElementById('welcome-title').textContent = 'أهلاً يا ' + CONFIG.nicknames.join('، يا ');
  document.getElementById('welcome-text').textContent = CONFIG.welcomeText;
}

// صورتها: لو موجودة بتظهر، وإلا يفضل رمز الشخص
function renderWelcomeAvatar() {
  const avatar = document.getElementById('welcome-avatar');
  const image = document.createElement('img');
  image.alt = '';
  image.addEventListener('error', function () {
    image.remove();
  });
  image.src = 'images/her.jpg';
  avatar.appendChild(image);
}

function showWelcome() {
  const overlay = document.getElementById('welcome');
  overlay.classList.add('show');

  // لحظة صغيرة بعد ما الرسالة تظهر عشان الحركة تشتغل
  setTimeout(function () {
    overlay.classList.add('in');
  }, 30);
}

function closeWelcome() {
  const overlay = document.getElementById('welcome');
  overlay.classList.remove('in');

  setTimeout(function () {
    overlay.classList.remove('show');
  }, 350);

  saveValue('welcomeSeen', true);
}

function initWelcome() {
  renderWelcomeText();
  renderWelcomeAvatar();

  document.getElementById('welcome-start').addEventListener('click', closeWelcome);

  // الصف اللي في الإعدادات بيعرض الرسالة تاني
  document.getElementById('set-welcome').addEventListener('click', showWelcome);

  // أول مرة بس: بعد ما تضغط شاشة البداية بلحظة
  document.addEventListener('app:started', function () {
    if (loadValue('welcomeSeen', false) !== true) {
      setTimeout(showWelcome, 700);
    }
  });
}