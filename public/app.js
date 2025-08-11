const form = document.getElementById('hadithForm');
const cardRoot = document.getElementById('card');
const downloadBtn = document.getElementById('downloadBtn');
const errorMsg = document.getElementById('errorMsg');

const SIZES = { square: { w: 1080, h: 1080 }, story: { w: 1080, h: 1920 } };

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  errorMsg.classList.add('hidden');
  downloadBtn.disabled = true;

  const collection = document.getElementById('collection').value;
  const book = document.getElementById('book').value.trim();
  const num = document.getElementById('num').value.trim();
  const size = document.getElementById('size').value;
  const theme = document.getElementById('theme').value;

  const params = new URLSearchParams({ collection, book });
  if (num) params.set('num', num);

  let data;
  try {
    const res = await fetch(`/api/hadith?${params.toString()}`);
    data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to fetch hadith');
  } catch (err) {
    errorMsg.textContent = err.message;
    errorMsg.classList.remove('hidden');
    return;
  }

  renderCard({ size, theme, hadith: data });
  downloadBtn.disabled = false;
});

function renderCard({ size, theme, hadith }) {
  const { w, h } = SIZES[size] || SIZES.square;

  const isDark = theme === 'dark';
  const bgClass = isDark ? 'bg-gradient-dark' : 'bg-gradient-light';
  const fgText = isDark ? 'text-slate-100' : 'text-slate-900';
  const subText = isDark ? 'text-slate-300' : 'text-slate-600';
  const cardBg = isDark ? 'bg-slate-900/70' : 'bg-white/80';
  const divider = isDark ? 'border-slate-700' : 'border-slate-200';

  cardRoot.innerHTML = '';

  const wrapper = document.createElement('div');
  wrapper.className = `${bgClass} rounded-2xl shadow-xl p-10 card-canvas flex`;
  wrapper.style.width = `${w}px`;
  wrapper.style.height = `${h}px`;

  const card = document.createElement('div');
  card.className = `${cardBg} backdrop-blur-md rounded-2xl shadow-xl w-full h-full flex flex-col`;

  const header = document.createElement('div');
  header.className = 'p-8 pb-4';
  header.innerHTML = `<div class="text-xs ${subText} uppercase tracking-wider">${escapeHtml(hadith.collection || '')}</div>`;

  const body = document.createElement('div');
  body.className = 'px-8 flex-1 flex flex-col gap-5';

  const arabic = document.createElement('div');
  arabic.className = `arabic-text ${fgText} leading-relaxed fit-text text-4xl`;
  arabic.style.lineHeight = '1.8';
  arabic.style.wordBreak = 'break-word';
  arabic.dir = 'rtl';
  arabic.textContent = hadith.arabic || '';
  autoFitText(arabic, 24, 64);

  const dividerEl = document.createElement('div');
  dividerEl.className = `border-t ${divider}`;

  const english = document.createElement('div');
  english.className = `english-text ${fgText} leading-relaxed fit-text text-xl`;
  english.style.lineHeight = '1.7';
  english.style.wordBreak = 'break-word';
  english.textContent = hadith.english || '';
  autoFitText(english, 14, 28);

  const meta = document.createElement('div');
  meta.className = `mt-2 grid grid-cols-1 gap-1 text-sm ${subText}`;
  meta.innerHTML = `
    <div><span class="font-medium ${fgText}">Reference:</span> ${escapeHtml(hadith.reference || '')}</div>
    <div><span class="font-medium ${fgText}">Grading:</span> ${escapeHtml(hadith.gradings || '—')}</div>
    <div><span class="font-medium ${fgText}">Translator:</span> ${escapeHtml(hadith.translator || '—')}</div>
  `;

  const footer = document.createElement('div');
  footer.className = `mt-auto p-8 pt-4 text-xs ${subText} flex items-center justify-between`;
  footer.innerHTML = `
    <span>Source: Sunnah.com API</span>
    <span>${escapeHtml(hadith.reference || '')}</span>
  `;

  body.appendChild(arabic);
  body.appendChild(dividerEl);
  body.appendChild(english);
  body.appendChild(meta);

  card.appendChild(header);
  card.appendChild(body);
  card.appendChild(footer);

  wrapper.appendChild(card);
  cardRoot.appendChild(wrapper);
}

function escapeHtml(str) {
  return String(str || '').replace(/[&<>"]/g, s => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[s]));
}

function autoFitText(el, minPx, maxPx) {
  let low = minPx;
  let high = maxPx;
  const parentHeight = () => el.parentElement.clientHeight * 0.6; // allocate 60% for each block average
  const fits = size => {
    el.style.fontSize = `${size}px`;
    return el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth;
  };
  // Give the element some height to compute
  el.style.maxHeight = `${parentHeight()}px`;
  el.style.overflow = 'hidden';
  // Binary search font size
  for (let i = 0; i < 10; i++) {
    const mid = Math.round((low + high) / 2);
    if (mid === low || mid === high) break;
    el.style.fontSize = `${mid}px`;
    if (el.scrollHeight <= el.clientHeight) {
      low = mid;
    } else {
      high = mid;
    }
  }
  el.style.fontSize = `${low}px`;
}

// Download

downloadBtn.addEventListener('click', async () => {
  const node = cardRoot.firstElementChild;
  if (!node) return;
  try {
    const dataUrl = await window.htmlToImage.toPng(node, {
      pixelRatio: 1,
      skipFonts: false,
      backgroundColor: 'transparent'
    });
    const a = document.createElement('a');
    a.href = dataUrl; a.download = 'hadith-card.png'; a.click();
  } catch (e) {
    console.error(e);
  }
});