 // js/reading-font.js : اختيار خط القراءة

const READING_FONTS = [
  { name: 'Tajawal', label: 'تجوال', note: 'هادي ومودرن' },
  { name: 'Noto Naskh Arabic', label: 'نسخ', note: 'كلاسيكي للقراءة الطويلة' },
  { name: 'Amiri', label: 'أميري', note: 'زي الكتب المطبوعة' },
  { name: 'Cairo', label: 'القاهرة', note: 'واضح وبسيط' }
];

const FONT_SAMPLE = 'كانت الليلة هادية على غير العادة، والنجوم معلّقة فوق الأسطح';

// الخطوط اللي بتتحمل وقت الحاجة بس (تجوال والقاهرة بيتحملوا مع الصفحة)
const LAZY_FONT_URLS = {
  'Noto Naskh Arabic': 'https://fonts.googleapis.com/css2?family=Noto+Naskh+Arabic:wght@400;700&display=swap',
  Amiri: 'https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=swap'
};

const requestedFonts = {};

// بتحمل الخط لو لسه ما اتحملش (مرة واحدة بس)
function ensureFontLoaded(name) {
  const url = LAZY_FONT_URLS[name];
  if (!url || requestedFonts[name]) {
    return;
  }
  requestedFonts[name] = true;
  
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = url;
  document.head.appendChild(link);
}

// الخط المحفوظ، ولو الاسم مش معروف بنرجع لتجوال
function getReadingFont() {
  const saved = loadValue('readingFont', 'Tajawal');
  
  for (let i = 0; i < READING_FONTS.length; i++) {
    if (READING_FONTS[i].name === saved) {
      return READING_FONTS[i];
    }
  }
  return READING_FONTS[0];
}

function renderFontValue() {
  document.getElementById('set-font-value').textContent = getReadingFont().label;
}

function renderFontOptions() {
  const list = document.getElementById('font-options');
  list.innerHTML = '';
  
  const current = getReadingFont();
  
  READING_FONTS.forEach(function(font) {
    const isSelected = font.name === current.name;
    const option = makeEl('button', 'font-option' + (isSelected ? ' selected' : ''));
    
    const head = makeEl('div', 'font-head');
    head.appendChild(makeEl('span', '', font.label + ' (' + font.note + ')'));
    
    if (isSelected) {
      const check = makeEl('span');
      check.innerHTML = CHECK_ICON;
      head.appendChild(check);
    }
    option.appendChild(head);
    
    // عينة النص بنفس شكل الخط عشان تشوفه قبل ما تختاره
    const sample = makeEl('div', 'font-sample', FONT_SAMPLE);
    sample.style.fontFamily = "'" + font.name + "', sans-serif";
    option.appendChild(sample);
    
    option.addEventListener('click', function() {
      ensureFontLoaded(font.name);
      saveValue('readingFont', font.name);
      applyReadingFont();
      renderFontValue();
      renderFontOptions();
    });
    
    list.appendChild(option);
  });
}

function openFontSheet() {
  // لما النافذة تفتح نحمل كل الخطوط عشان العينات تظهر بشكلها
  READING_FONTS.forEach(function(font) {
    ensureFontLoaded(font.name);
  });
  
  renderFontOptions();
  document.getElementById('font-sheet').classList.add('show');
}

function closeFontSheet() {
  document.getElementById('font-sheet').classList.remove('show');
}

function initReadingFont() {
  // لو الخط المحفوظ من النوع اللي بيتحمل وقت الحاجة، نحمله دلوقتي
  ensureFontLoaded(getReadingFont().name);
  renderFontValue();
  
  const sheet = document.getElementById('font-sheet');
  
  document.getElementById('set-font').addEventListener('click', openFontSheet);
  document.getElementById('font-done').addEventListener('click', closeFontSheet);
  
  // الضغط على الخلفية الداكنة (برا النافذة) يقفلها
  sheet.addEventListener('click', function(event) {
    if (event.target === sheet) {
      closeFontSheet();
    }
  });
}