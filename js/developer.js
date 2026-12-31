 // js/developer.js : كارت تعريف المطور (جوه شاشة الإعدادات) + أنيميشن الظهور

function fillDeveloperCard() {
  document.getElementById('dev-name').textContent = CONFIG.developerName;
  document.getElementById('dev-bio').textContent = CONFIG.developerBio;
  document.getElementById('dev-rights').textContent = CONFIG.copyright;
  document.getElementById('dev-note').textContent = CONFIG.rightsNote;

  // رابط تيليجرام بيتبني من اسم المستخدم (بنشيل علامة @)
  const username = CONFIG.telegram.replace('@', '');
  document.getElementById('dev-telegram').href = 'https://t.me/' + username;
  document.getElementById('dev-telegram-name').textContent = CONFIG.telegram;

  // اللوجو: لو الصورة موجودة بتظهر، وإلا يفضل الاسم مكتوب
  const logo = document.getElementById('dev-logo');
  const image = document.createElement('img');
  image.alt = '';
  image.addEventListener('error', function () {
    image.remove();
  });
  image.src = '/images/logo.jpg';
  logo.appendChild(image);
}

// بيراقب الكارت: لما يدخل الشاشة بالتمرير بنضيف كلاس in-view فتشتغل الحركة،
// ولما يطلع منها بنشيله عشان الحركة تتكرر لما ترجع له
function watchDeveloperCard() {
  const card = document.getElementById('dev-card');
  const scroller = document.querySelector('#screen-settings .scroll');

  // لو المتصفح قديم ومفيش IntersectionObserver نظهر الكارت من غير حركة
  if (!('IntersectionObserver' in window)) {
    card.classList.add('in-view');
    return;
  }

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        card.classList.toggle('in-view', entry.isIntersecting);
      });
    },
    { root: scroller, threshold: 0.25 }
  );

  observer.observe(card);
}

function initDeveloper() {
  fillDeveloperCard();
  watchDeveloperCard();
}