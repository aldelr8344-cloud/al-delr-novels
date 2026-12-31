// js/planets.js : قايمة الكواكب (15 نوع) ودالة بتبني الكوكب

// كل كوكب: النوع + 3 ألوان (فاتح، غامق، تفصيلة)
const PLANET_SET = [
  { type: 'gas', light: '#ff9ccb', dark: '#7a1f5a', accent: '#b84f8e' },
  { type: 'gas', light: '#f2d27a', dark: '#8a5a1a', accent: '#c9962e' },
  { type: 'gas', light: '#8ec5ff', dark: '#24437a', accent: '#4f86c9' },
  { type: 'ice', light: '#bfe6ff', dark: '#3d6aa8', accent: '#ffffff' },
  { type: 'ice', light: '#c9a0ff', dark: '#4a2a8a', accent: '#efe0ff' },
  { type: 'ice', light: '#9ef0e0', dark: '#1d6b66', accent: '#e6fffa' },
  { type: 'rock', light: '#d98a6a', dark: '#6a3426', accent: '#a4543a' },
  { type: 'rock', light: '#b5f28a', dark: '#3a6b1a', accent: '#6fa83e' },
  { type: 'rock', light: '#ffb38a', dark: '#8a3a1a', accent: '#c96a3a' },
  { type: 'ring', light: '#c9a0ff', dark: '#4a2a8a', accent: '#f2d27a' },
  { type: 'ring', light: '#ff9ccb', dark: '#5a0f2e', accent: '#ffd6ea' },
  { type: 'ring', light: '#9ef0e0', dark: '#1d6b66', accent: '#f7f0a0' },
  { type: 'gold', light: '#f7f0a0', dark: '#8a7a1a', accent: '#d9a840' },
  { type: 'gold', light: '#ff8aa0', dark: '#7a1030', accent: '#ffc4d0' },
  { type: 'moon', light: '#c4bcc8', dark: '#5e566a', accent: '#8f8799' }
];

// بتبني عنصر كوكب رقم index (من 0). extraClass كلاس إضافي اختياري (زي mem-planet)
function createPlanetElement(index, extraClass) {
  const info = PLANET_SET[index % PLANET_SET.length];
  const className = 'pl pl-' + info.type + (extraClass ? ' ' + extraClass : '');
  const planet = makeEl('div', className);

  planet.style.setProperty('--light', info.light);
  planet.style.setProperty('--dark', info.dark);
  planet.style.setProperty('--accent', info.accent);

  if (info.type === 'ring') {
    planet.appendChild(makeEl('span', 'pl-band'));
  }

  return planet;
}