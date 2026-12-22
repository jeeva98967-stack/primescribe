// PrimeScribe — Global, 100% client-side creator studio

const toastEl = document.getElementById('toast');
let toastTimer;

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
}

async function copyText(text, label = 'Copied!') {
  try {
    await navigator.clipboard.writeText(text);
    showToast(label);
  } catch {
    showToast('Copy failed — select manually');
  }
}

// Tabs (with keyboard navigation)
const tabButtons = Array.from(document.querySelectorAll('.tab'));

function activateTab(btn) {
  tabButtons.forEach((b) => {
    const isTarget = b === btn;
    b.classList.toggle('active', isTarget);
    b.setAttribute('aria-selected', isTarget ? 'true' : 'false');
    b.setAttribute('tabindex', isTarget ? '0' : '-1');
  });
  document.querySelectorAll('.panel').forEach((p) => p.classList.remove('active'));
  document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
  if (btn.dataset.tab === 'card') renderCoverCard();
}

tabButtons.forEach((btn, idx) => {
  btn.setAttribute('tabindex', btn.classList.contains('active') ? '0' : '-1');
  btn.addEventListener('click', () => activateTab(btn));
  btn.addEventListener('keydown', (e) => {
    let next = -1;
    if (e.key === 'ArrowRight') next = (idx + 1) % tabButtons.length;
    else if (e.key === 'ArrowLeft') next = (idx - 1 + tabButtons.length) % tabButtons.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabButtons.length - 1;
    if (next >= 0) {
      e.preventDefault();
      activateTab(tabButtons[next]);
      tabButtons[next].focus();
    }
  });
});

// ========================
// 1. Hook & Caption Engine
// ========================
const hookTemplates = {
  english: {
    punchy: [
      (t) => `Stop wasting time — start using ${t} the smart way!`,
      (t) => `90% of people overlook this ${t} shortcut.`,
      (t) => `This ${t} shift will change how you work in 24 hours.`,
      (t) => `Learn the core of ${t} in 30 seconds flat.`,
    ],
    curious: [
      (t) => `The ${t} secret nobody talks about...`,
      (t) => `I tested ${t} for 7 days — here is what actually happened.`,
      (t) => `Does ${t} really work? Watch this before you try.`,
      (t) => `Once you see this ${t} trick, you can't unsee it.`,
    ],
    list: [
      (t) => `3 ${t} tips you will wish you knew earlier.`,
      (t) => `Top 3 free ${t} tricks for beginners.`,
      (t) => `The simple 3-step ${t} checklist.`,
      (t) => `3 fast ${t} habits to save hours every week.`,
    ],
  },
  spanish: {
    punchy: [
      (t) => `¡Deja de perder tiempo! Usa ${t} de forma inteligente.`,
      (t) => `El 90% de las personas ignora este truco de ${t}.`,
      (t) => `Este cambio con ${t} transforma tus resultados hoy.`,
      (t) => `Domina lo esencial de ${t} en solo 30 segundos.`,
    ],
    curious: [
      (t) => `El secreto de ${t} del que casi nadie habla...`,
      (t) => `Probé ${t} durante 7 días y esto fue lo que pasó.`,
      (t) => `¿De verdad funciona ${t}? Mira esto antes de empezar.`,
      (t) => `Cuando veas este truco de ${t}, no volverás atrás.`,
    ],
    list: [
      (t) => `3 consejos de ${t} que ojalá hubiera sabido antes.`,
      (t) => `Top 3 trucos gratuitos de ${t} para principiantes.`,
      (t) => `Tu lista rápida de 3 pasos para ${t}.`,
      (t) => `3 hábitos de ${t} para ahorrar horas cada semana.`,
    ],
  },
  french: {
    punchy: [
      (t) => `Arrêtez de perdre du temps avec ${t} — faites plus simple.`,
      (t) => `90 % des gens passent à côté de cette astuce ${t}.`,
      (t) => `Cette méthode ${t} change la donne dès aujourd'hui.`,
      (t) => `Comprendre l'essentiel de ${t} en 30 secondes chrono.`,
    ],
    curious: [
      (t) => `Le secret sur ${t} dont personne ne parle...`,
      (t) => `J'ai testé ${t} pendant 7 jours — voici le résultat.`,
      (t) => `${t} fonctionne-t-il vraiment ? Regardez avant d'essayer.`,
      (t) => `Une fois cette astuce ${t} vue, tout devient évident.`,
    ],
    list: [
      (t) => `3 conseils ${t} que vous auriez aimé connaître plus tôt.`,
      (t) => `Top 3 astuces gratuites sur ${t} pour débutants.`,
      (t) => `La checklist simple en 3 étapes pour ${t}.`,
      (t) => `3 habitudes ${t} pour gagner des heures chaque semaine.`,
    ],
  },
  hindi: {
    punchy: [
      (t) => `${t} के बिना अब समय बर्बाद मत कीजिए!`,
      (t) => `90% लोग ${t} के इस शॉर्टकट को मिस कर देते हैं।`,
      (t) => `सिर्फ 30 सेकंड में ${t} का असली तरीका सीखिए!`,
      (t) => `यह ${t} ट्रिक आपका काम दोगुना आसान बना देगी।`,
    ],
    curious: [
      (t) => `${t} का वह राज़ जो कोई नहीं बताता...`,
      (t) => `मैंने 7 दिन ${t} आज़माया — नतीजा चौंकाने वाला था!`,
      (t) => `क्या सच में ${t} काम करता है? पहले यह देखें।`,
      (t) => `यह ${t} ट्रिक जानने के बाद नज़रिया बदल जाएगा।`,
    ],
    list: [
      (t) => `${t} के 3 दमदार टिप्स — आखिरी वाला मिस मत करना!`,
      (t) => `शुरुआत करने वालों के लिए 3 फ्री ${t} ट्रिक्स।`,
      (t) => `${t} की आसान 3-स्टेप चेकलिस्ट।`,
      (t) => `हर हफ्ते घंटे बचाने वाली 3 ${t} आदतें।`,
    ],
  },
  tamil: {
    punchy: [
      (t) => `${t} தெரியாமல் இனி நேரத்தை வீணாக்காதீர்கள்!`,
      (t) => `90% பேருக்குத் தெரியாத ${t} ரகசியம் இதோ!`,
      (t) => `நில்லுங்கள்! ${t} உங்களுக்கு பெரிய உதவியாக இருக்கும்!`,
      (t) => `வெறும் 30 விநாடிகளில் ${t} பற்றி தெரிந்துகொள்ளுங்கள்!`,
    ],
    curious: [
      (t) => `யாரும் சொல்லாத ${t} உண்மை இதுதான்...`,
      (t) => `${t} முயற்சி செய்து பார்த்தேன் — முடிவு ஆச்சரியம்!`,
      (t) => `உண்மையிலேயே ${t} வேலை செய்யுமா? பாக்கலாம்!`,
      (t) => `இதைத் தெரிந்த பிறகு ${t} பயன்பாடு மாறிவிடும்.`,
    ],
    list: [
      (t) => `${t}-க்கான 3 முக்கிய டிப்ஸ் — கடைசி ஒன்று மிஸ் பண்ணாதீங்க!`,
      (t) => `இலவசமாக பயன்படுத்த 3 சிறந்த ${t} வழிகள்!`,
      (t) => `புதியவர்களுக்கான ${t} எளிய வழிகாட்டி.`,
      (t) => `தினமும் பயன்படும் 3 ${t} ஹேக்ஸ்!`,
    ],
  },
  tanglish: {
    punchy: [
      (t) => `${t} use pannama inime time waste pannathinga!`,
      (t) => `90% peru ${t} pathi theriyama irukanga — ithu ungalukkaaga!`,
      (t) => `STOP scrolling! ${t} unga life-a change pannum!`,
      (t) => `Ore 30 seconds la ${t} secret therinjukonga!`,
    ],
    curious: [
      (t) => `Yaaru sollaadha ${t} secret ithuthaan...`,
      (t) => `${t} try panni paathaen — result paathu shock aagiten!`,
      (t) => `Unmaiyilaye ${t} work aaguma? Check pannalam!`,
      (t) => `Itha therinja appuram ${t} vera maathiri use pannuveenga.`,
    ],
    list: [
      (t) => `${t} la top 3 tips — number 3 miss pannathinga!`,
      (t) => `Free ah use panna 3 best ${t} tricks!`,
      (t) => `Beginners kaga ${t} step-by-step guide.`,
      (t) => `Daily use panna vendiya 3 ${t} hacks!`,
    ],
  },
};

const nicheTags = {
  tech: '#Tech #AITools #Productivity #DigitalTools #Shorts #Reels',
  business: '#Business #Entrepreneur #SideHustle #CreatorEconomy #Growth',
  motivation: '#Mindset #Habits #Focus #SelfImprovement #DailyInspiration',
  gaming: '#Gaming #ProTips #GamerCommunity #Gameplay #Shorts',
  food: '#Foodie #QuickRecipe #Lifestyle #FoodLovers #Reels',
  education: '#LearnEveryday #Tips #SkillUp #Knowledge #StudyTips',
};

const ctas = {
  english: 'Save this for later and follow for more!',
  spanish: '¡Guárdalo para después y sígueme para más!',
  french: 'Enregistrez pour plus tard et abonnez-vous !',
  hindi: 'इसे सेव कर लें और और टिप्स के लिए फॉलो करें!',
  tamil: 'இதை சேவ் செய்து வைத்துக்கொள்ளுங்கள் & தொடர்ந்து ஃபாலோ செய்யுங்கள்!',
  tanglish: 'Save panni vachukonga & next video kaga follow pannunga!',
};

let latestPackText = '';

function generateHooks() {
  const topic = document.getElementById('hook-topic').value.trim() || 'AI Productivity';
  const niche = document.getElementById('hook-niche').value;
  const lang = document.getElementById('hook-lang').value;
  const tone = document.getElementById('hook-tone').value;

  const list = hookTemplates[lang][tone].map((fn) => fn(topic));
  const cleanTopicTag = topic.replace(/[^a-zA-Z0-9\u0900-\u097F\u0B80-\u0BFF]+/g, '');
  const tags = `${cleanTopicTag ? '#' + cleanTopicTag + ' ' : ''}${nicheTags[niche]}`.trim();
  const output = document.getElementById('hooks-output');
  output.innerHTML = '';

  list.forEach((line, idx) => {
    const item = document.createElement('div');
    item.className = 'hook-item';
    const textWrap = document.createElement('div');
    const p = document.createElement('p');
    p.className = 'hook-text';
    p.textContent = line;
    const meta = document.createElement('span');
    meta.className = 'hook-meta';
    meta.textContent = `Hook #${idx + 1} · CTA: ${ctas[lang]}`;
    textWrap.appendChild(p);
    textWrap.appendChild(meta);

    const btn = document.createElement('button');
    btn.className = 'btn small';
    btn.textContent = 'Copy';
    btn.addEventListener('click', () => copyText(`${line}\n\n${ctas[lang]}\n\n${tags}`, 'Hook copied!'));

    item.appendChild(textWrap);
    item.appendChild(btn);
    output.appendChild(item);
  });

  document.getElementById('hashtags-box').value = tags;
  document.getElementById('hook-status').textContent = `${list.length} hooks`;
  latestPackText = `${list.map((h, i) => `${i + 1}. ${h}`).join('\n')}\n\nCTA: ${ctas[lang]}\n\n${tags}`;
}

document.getElementById('btn-generate-hooks').addEventListener('click', () => {
  generateHooks();
  showToast('Hooks generated!');
});
document.getElementById('btn-copy-all').addEventListener('click', () => copyText(latestPackText, 'Caption pack copied!'));
document.getElementById('btn-copy-tags').addEventListener('click', () =>
  copyText(document.getElementById('hashtags-box').value, 'Hashtags copied!')
);

// ========================
// 2. SRT Subtitle Builder
// ========================
function formatSrtTime(totalSeconds) {
  const totalMs = Math.max(0, Math.round(totalSeconds * 1000));
  const ms = totalMs % 1000;
  const whole = Math.floor(totalMs / 1000);
  const s = whole % 60;
  const m = Math.floor(whole / 60) % 60;
  const h = Math.floor(whole / 3600);
  const pad = (n, z = 2) => String(n).padStart(z, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)},${pad(ms, 3)}`;
}

function buildSrt() {
  const raw = document.getElementById('srt-script').value.trim();
  const wordsPerLine = Math.max(2, Math.min(12, parseInt(document.getElementById('srt-words').value, 10) || 5));
  const secPerCaption = Math.max(1, Math.min(10, parseFloat(document.getElementById('srt-seconds').value) || 2.5));

  if (!raw) {
    document.getElementById('srt-output').value = '';
    document.getElementById('srt-meta').textContent = '0 captions';
    return;
  }

  const words = raw.replace(/\s+/g, ' ').split(' ');
  const chunks = [];
  for (let i = 0; i < words.length; i += wordsPerLine) {
    chunks.push(words.slice(i, i + wordsPerLine).join(' '));
  }

  const srt = chunks
    .map((line, idx) => {
      const start = idx * secPerCaption;
      const end = start + secPerCaption;
      return `${idx + 1}\n${formatSrtTime(start)} --> ${formatSrtTime(end)}\n${line}`;
    })
    .join('\n\n');

  document.getElementById('srt-output').value = srt;
  document.getElementById('srt-meta').textContent = `${chunks.length} captions`;
}

document.getElementById('btn-build-srt').addEventListener('click', () => {
  buildSrt();
  showToast('SRT generated!');
});

document.getElementById('btn-copy-srt').addEventListener('click', () => {
  const val = document.getElementById('srt-output').value.trim();
  if (!val) {
    showToast('Nothing to copy yet');
    return;
  }
  copyText(val, 'SRT copied!');
});

document.getElementById('btn-download-srt').addEventListener('click', () => {
  buildSrt();
  const content = document.getElementById('srt-output').value;
  if (!content) return;
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'primescribe-subtitles.srt';
  a.click();
  URL.revokeObjectURL(a.href);
  showToast('Downloaded .srt');
});

// ========================
// 3. 9:16 Cover Card Studio
// ========================
const themes = {
  midnight: { bg1: '#0f172a', bg2: '#312e81', accent: '#22d3ee', text: '#ffffff', sub: '#cbd5e1', badgeBg: 'rgba(34,211,238,0.18)' },
  sunset:   { bg1: '#2d0a1a', bg2: '#b45309', accent: '#fde047', text: '#ffffff', sub: '#fef3c7', badgeBg: 'rgba(253,224,71,0.2)' },
  emerald:  { bg1: '#052e2b', bg2: '#065f46', accent: '#5eead4', text: '#ffffff', sub: '#d1fae5', badgeBg: 'rgba(94,234,212,0.18)' },
  violet:   { bg1: '#1e1033', bg2: '#6d28d9', accent: '#f472b6', text: '#ffffff', sub: '#ede9fe', badgeBg: 'rgba(244,114,182,0.2)' },
  paper:    { bg1: '#f8fafc', bg2: '#e2e8f0', accent: '#4f46e5', text: '#0f172a', sub: '#475569', badgeBg: 'rgba(79,70,229,0.12)' },
};

function wrapText(ctx, text, maxWidth) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function renderCoverCard() {
  const canvas = document.getElementById('cover-canvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  const badge = document.getElementById('card-badge').value.trim();
  const title = document.getElementById('card-title').value.trim() || 'Your Headline Here';
  const sub = document.getElementById('card-sub').value.trim();
  const handle = document.getElementById('card-handle').value.trim();
  const t = themes[document.getElementById('card-theme').value] || themes.midnight;

  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, t.bg1);
  grad.addColorStop(1, t.bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(W * 0.85, H * 0.15, 20, W * 0.85, H * 0.15, 520);
  glow.addColorStop(0, `${t.accent}33`);
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = t.accent;
  ctx.fillRect(96, 260, 120, 14);

  if (badge) {
    ctx.font = '700 38px Inter, "Noto Sans Tamil", "Noto Sans Devanagari", sans-serif';
    const bw = ctx.measureText(badge).width + 64;
    ctx.fillStyle = t.badgeBg;
    ctx.beginPath();
    ctx.roundRect(96, 320, bw, 76, 38);
    ctx.fill();
    ctx.fillStyle = t.accent;
    ctx.textBaseline = 'middle';
    ctx.fillText(badge, 128, 358);
  }

  ctx.fillStyle = t.text;
  ctx.font = '800 92px Inter, "Noto Sans Tamil", "Noto Sans Devanagari", sans-serif';
  ctx.textBaseline = 'top';
  const lines = wrapText(ctx, title, W - 192);
  const visibleLines = lines.slice(0, 6);
  if (lines.length > 6) {
    visibleLines[5] = `${visibleLines[5].replace(/[…\s]+$/, '')}…`;
  }
  let y = 520;
  for (const line of visibleLines) {
    ctx.fillText(line, 96, y);
    y += 126;
  }

  if (sub) {
    ctx.fillStyle = t.sub;
    ctx.font = '600 46px Inter, "Noto Sans Tamil", "Noto Sans Devanagari", sans-serif';
    const subLines = wrapText(ctx, sub, W - 192);
    const visibleSub = subLines.slice(0, 3);
    if (subLines.length > 3) {
      visibleSub[2] = `${visibleSub[2].replace(/[…\s]+$/, '')}…`;
    }
    y += 40;
    for (const sl of visibleSub) {
      ctx.fillText(sl, 96, y);
      y += 66;
    }
  }

  if (handle) {
    ctx.fillStyle = t.accent;
    ctx.fillRect(96, H - 220, W - 192, 3);
    ctx.fillStyle = t.text;
    ctx.font = '700 44px Inter, "Noto Sans Tamil", "Noto Sans Devanagari", sans-serif';
    ctx.fillText(handle, 96, H - 170);
  }
}

['card-badge', 'card-title', 'card-sub', 'card-handle', 'card-theme'].forEach((id) => {
  document.getElementById(id).addEventListener('input', renderCoverCard);
  document.getElementById(id).addEventListener('change', renderCoverCard);
});

document.getElementById('btn-download-card').addEventListener('click', () => {
  renderCoverCard();
  const canvas = document.getElementById('cover-canvas');
  const a = document.createElement('a');
  a.href = canvas.toDataURL('image/png');
  a.download = 'primescribe-cover-1080x1920.png';
  a.click();
  showToast('Downloaded PNG!');
});

// Initial render
generateHooks();
buildSrt();
renderCoverCard();
