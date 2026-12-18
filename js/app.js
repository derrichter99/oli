import { db, uid, getProfile, saveProfile } from './db.js';
import { NUTRIENTS, CATEGORIES, FOODS } from './foods.js';
import {
  today, daysBetween, addDays, fmtDate,
  pregDaysAt, sswLabel, dueDate, trimester,
  searchFoods, riskHints, levelFor, LEVEL, foodByName,
  needs, nutrientsOf, sumMeals, addSupplements, FOCUS, coverage, bestFoodsFor, mealIdeasFor,
  gainRange, bmiOf, corridorAt,
} from './logic.js';
import { lineChart } from './chart.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (v, d = 0) => Number(v).toLocaleString('de-DE', { maximumFractionDigits: d, minimumFractionDigits: d });
const view = $('#view');

let profile = null;

// ---------- Hilfen ----------
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove('show'), 2200);
}

function pDays(iso) { return pregDaysAt(profile, iso); }
function curDays() { return pDays(today()); }
function curTri() { return trimester(Math.max(0, curDays())); }

const objectUrls = [];
function blobUrl(blob) {
  const u = URL.createObjectURL(blob);
  objectUrls.push(u);
  return u;
}
function freeUrls() { while (objectUrls.length) URL.revokeObjectURL(objectUrls.pop()); }

async function sortedWeights() {
  return (await db.all('weights')).sort((a, b) => a.date.localeCompare(b.date));
}
async function sortedAppointments() {
  return (await db.all('appointments')).sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
}

// ---------- Menü ----------
const drawer = $('#drawer');
const scrim = $('#scrim');
const menuBtn = $('#menuBtn');
function setMenu(open) {
  drawer.classList.toggle('open', open);
  scrim.hidden = !open;
  menuBtn.setAttribute('aria-expanded', open);
  drawer.setAttribute('aria-hidden', !open);
}
menuBtn.addEventListener('click', () => setMenu(!drawer.classList.contains('open')));
scrim.addEventListener('click', () => setMenu(false));
drawer.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { setMenu(false); closeLightbox(); } });

// ---------- Router ----------
const ROUTES = {
  start: { title: 'Olis App', render: renderStart },
  check: { title: 'Kann ich das essen?', render: renderCheck },
  mahlzeiten: { title: 'Mahlzeiten', render: renderMeals },
  termine: { title: 'Termine & Untersuchungen', render: renderTermine },
  gewicht: { title: 'Gewicht', render: renderWeight },
  fotos: { title: 'Fotos', render: renderPhotos },
  verlauf: { title: 'Verlauf', render: renderVerlauf },
  profil: { title: 'Profil & Daten', render: renderProfil },
};

async function route() {
  setMenu(false);
  closeLightbox();
  freeUrls();
  profile = await getProfile();
  if (!profile) { $('#pageTitle').textContent = 'Willkommen'; return renderOnboarding(); }
  const name = (location.hash.replace(/^#\/?/, '') || 'start').split('?')[0];
  const r = ROUTES[name] || ROUTES.start;
  $('#pageTitle').textContent = r.title;
  $$('#drawer a').forEach(a => a.classList.toggle('active', a.dataset.route === name));
  const badge = $('#sswBadge');
  badge.hidden = false;
  badge.textContent = 'SSW ' + sswLabel(curDays());
  await r.render();
  view.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);

// ---------- Ampel-Anzeige ----------
function foodCard(f, tri, { compact = false } = {}) {
  const lv = levelFor(f, tri);
  const L = LEVEL[lv];
  return `<article class="food ${L.cls}">
    <div class="food-head">
      <span class="dot" aria-hidden="true">${L.icon}</span>
      <div><strong>${esc(f.n)}</strong><div class="food-level">${L.label}</div></div>
    </div>
    ${compact ? '' : `<p>${esc(f.why)}</p>${f.tip ? `<p class="tip">💡 ${esc(f.tip)}</p>` : ''}
    <p class="src">${esc(f.cat)} · Quelle: ${esc(f.src)}</p>`}
  </article>`;
}

function renderCheckResults(box, q) {
  const tri = curTri();
  if (!q.trim()) { box.innerHTML = ''; return; }
  const hits = searchFoods(q, { limit: 4 });
  const hints = riskHints(q);
  let html = hints.map(h => `<div class="hint no">⚠️ ${esc(h)}</div>`).join('');
  if (!hits.length) {
    html += `<div class="food unknown"><div class="food-head"><span class="dot">?</span><div><strong>Nicht in der Liste</strong></div></div>
      <p>Zu „${esc(q)}“ habe ich keine Angabe. Ich rate hier lieber nicht. Bitte bei der Ärztin oder Hebamme nachfragen.</p>
      <p class="tip">💡 Versuch es mit einem einfacheren Wort, z. B. „Käse“, „Lachs“ oder „Ei“.</p></div>`;
  } else {
    html += foodCard(hits[0], tri);
    if (hits.length > 1) {
      html += `<p class="more-label">Meintest du vielleicht:</p><div class="chips">` +
        hits.slice(1).map(f => `<button class="chip ${LEVEL[levelFor(f, tri)].cls}" data-q="${esc(f.n)}">${esc(f.n)}</button>`).join('') + '</div>';
    }
  }
  box.innerHTML = html;
  $$('.chip[data-q]', box).forEach(b => b.addEventListener('click', () => {
    const input = box.closest('section').querySelector('input[type=search]');
    input.value = b.dataset.q;
    renderCheckResults(box, b.dataset.q);
  }));
}

function checkWidget(id) {
  return `<form class="search" role="search" onsubmit="return false">
      <input type="search" id="${id}" placeholder="z. B. Mozzarella, Sushi, Tiramisu …" autocomplete="off" enterkeyhint="search" aria-label="Lebensmittel eingeben">
    </form>
    <div class="check-results" id="${id}-res" aria-live="polite"></div>`;
}
function bindCheck(id) {
  const input = $('#' + id);
  const box = $('#' + id + '-res');
  input.addEventListener('input', () => renderCheckResults(box, input.value));
}

// ---------- Onboarding ----------
function renderOnboarding() {
  $('#sswBadge').hidden = true;
  view.innerHTML = `<section class="card intro">
    <h2>Hallo Oli 👋</h2>
    <p>Damit die App passende Empfehlungen geben kann, brauche ich kurz ein paar Angaben. Alles bleibt nur auf diesem Handy.</p>
    <form id="onb" class="form">
      <fieldset><legend>In welcher Schwangerschaftswoche bist du heute?</legend>
        <div class="row">
          <label>Wochen<input type="number" name="w" min="0" max="42" required inputmode="numeric"></label>
          <label>Tage<input type="number" name="d" min="0" max="6" value="0" required inputmode="numeric"></label>
        </div>
        <p class="hint-text">Beispiel: SSW 12+3 heißt 12 Wochen und 3 Tage.</p>
      </fieldset>
      <label>Dein Gewicht heute (kg)<input type="number" name="kg" step="0.1" min="30" max="200" required inputmode="decimal"></label>
      <label>Gewicht vor der Schwangerschaft (kg, optional)<input type="number" name="before" step="0.1" min="30" max="200" inputmode="decimal"></label>
      <label>Größe (cm, optional)<input type="number" name="height" min="120" max="220" inputmode="numeric"></label>
      <p class="hint-text">Mit Größe und Gewicht vor der Schwangerschaft zeigt die App den empfohlenen Bereich für die Gewichtszunahme.</p>
      <button class="btn primary" type="submit">Los geht's</button>
    </form>
    <p class="disclaimer">Diese App gibt Orientierung, ersetzt aber nicht die Beratung durch Ärztin oder Hebamme.</p>
  </section>`;
  $('#onb').addEventListener('submit', async e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const kg = parseFloat(fd.get('kg'));
    const p = {
      ssw: { date: today(), w: +fd.get('w'), d: +fd.get('d') },
      weightStart: kg,
      weightBefore: parseFloat(fd.get('before')) || kg,
      height: parseFloat(fd.get('height')) || null,
      jodTab: 0, dhaTab: 0,
      created: today(),
    };
    await saveProfile(p);
    await db.put('weights', { id: uid(), date: today(), kg });
    location.hash = '#/start';
    route();
  });
}

// ---------- Start ----------
async function renderStart() {
  const days = curDays();
  const due = dueDate(profile);
  const left = daysBetween(today(), due);
  const weights = await sortedWeights();
  const last = weights[weights.length - 1];
  const weighDue = !last || daysBetween(last.date, today()) >= 7;
  const appts = (await sortedAppointments()).filter(a => a.date >= today());
  const next = appts[0];

  view.innerHTML = `
    <p class="greeting">SSW <strong>${sswLabel(days)}</strong> · ${left >= 0 ? `noch ${left} Tage bis zum ${fmtDate(due, { day: 'numeric', month: 'long' })}` : 'Entbindungstermin erreicht'}</p>
    ${weighDue ? `<section class="card banner">
      <h2>⚖️ Zeit für das Wochengewicht</h2>
      <form id="quickWeight" class="inline-form">
        <input type="number" name="kg" step="0.1" min="30" max="200" placeholder="kg" required inputmode="decimal" aria-label="Gewicht in kg">
        <button class="btn primary">Speichern</button>
      </form>
    </section>` : ''}

    <section class="card area" id="area-check">
      <h2>🍽️ Kann ich das essen?</h2>
      ${checkWidget('q')}
    </section>

    <section class="card area">
      <h2>📅 Termine</h2>
      ${next ? `<div class="next-appt">
        <div class="date-block"><span>${fmtDate(next.date, { day: 'numeric' })}</span><small>${fmtDate(next.date, { month: 'short' })}</small></div>
        <div><strong>${esc(next.title)}</strong><br><small>${fmtDate(next.date, { weekday: 'long' })}${next.time ? ', ' + esc(next.time) + ' Uhr' : ''}${next.place ? ' · ' + esc(next.place) : ''}</small>
        <br><small class="muted">${relDays(next.date)}</small></div>
      </div>` : '<p class="muted">Kein Termin geplant.</p>'}
      <details class="add">
        <summary>+ Neuen Termin eintragen</summary>
        ${apptForm('startAppt')}
      </details>
      <a class="link" href="#/termine">Alle Termine und Untersuchungen →</a>
    </section>

    <section class="card area">
      <h2>📈 Verlauf</h2>
      <div id="miniChart"></div>
      <div id="miniPhotos" class="mini-photos"></div>
      <a class="link" href="#/verlauf">Ganzen Verlauf ansehen →</a>
    </section>`;

  bindCheck('q');
  bindApptForm('startAppt', renderStart);
  const qw = $('#quickWeight');
  if (qw) qw.addEventListener('submit', async e => {
    e.preventDefault();
    const kg = parseFloat(new FormData(qw).get('kg'));
    await db.put('weights', { id: uid(), date: today(), kg });
    toast('Gewicht gespeichert');
    renderStart();
  });
  $('#miniChart').innerHTML = weights.length >= 1 ? weightChart(weights, { height: 160, compact: true }) : '<p class="muted">Noch keine Gewichtswerte.</p>';
  const photos = (await db.all('photos')).sort((a, b) => b.date.localeCompare(a.date));
  const us = photos.find(p => p.kind === 'ultraschall');
  const be = photos.find(p => p.kind === 'bauch');
  const mp = $('#miniPhotos');
  if (us || be) {
    mp.innerHTML = [us, be].filter(Boolean).map(p => `<figure><img src="${blobUrl(p.blob)}" alt="${p.kind === 'bauch' ? 'Bauchfoto' : 'Ultraschallbild'}"><figcaption>${p.kind === 'bauch' ? 'Bauch' : 'Ultraschall'} · SSW ${sswLabel(pDays(p.date))}</figcaption></figure>`).join('');
  } else {
    mp.innerHTML = '<p class="muted">Noch keine Fotos. <a href="#/fotos">Foto hinzufügen</a></p>';
  }
}

function relDays(iso) {
  const d = daysBetween(today(), iso);
  if (d === 0) return 'heute';
  if (d === 1) return 'morgen';
  if (d > 1) return `in ${d} Tagen`;
  if (d === -1) return 'gestern';
  return `vor ${-d} Tagen`;
}

// ---------- Lebensmittel-Check (eigene Seite) ----------
function renderCheck() {
  const tri = curTri();
  view.innerHTML = `<section class="card">
      ${checkWidget('q2')}
    </section>
    <section class="card">
      <h2>Alle Lebensmittel nach Gruppe</h2>
      <div class="legend">
        <span class="chip ok">✓ empfehlenswert</span><span class="chip warn">! weniger empfehlenswert</span><span class="chip no">✕ nicht empfehlenswert</span>
      </div>
      ${CATEGORIES.map((c, i) => {
        const list = FOODS.filter(f => f.c === i);
        const order = { r: 0, y: 1, g: 2 };
        list.sort((a, b) => order[levelFor(a, tri)] - order[levelFor(b, tri)] || a.n.localeCompare(b.n));
        return `<details class="cat"><summary>${esc(c)} <small>(${list.length})</small></summary>
          <div class="cat-list">${list.map(f => `<button class="chip ${LEVEL[levelFor(f, tri)].cls}" data-q="${esc(f.n)}">${esc(f.n)}</button>`).join('')}</div>
        </details>`;
      }).join('')}
      <p class="src">Grundlage: Flyer „Gesunde Ernährung in der Schwangerschaft“ (rund-ums-baby.de). Ergänzungen, wo der Flyer nichts sagt oder die aktuelle Empfehlung strenger ist: gesund.bund.de. Im Zweifel gilt die strengere Angabe.</p>
    </section>`;
  bindCheck('q2');
  $$('.cat .chip[data-q]').forEach(b => b.addEventListener('click', () => {
    const input = $('#q2');
    input.value = b.dataset.q;
    renderCheckResults($('#q2-res'), b.dataset.q);
    input.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));
}

// ---------- Termine & Untersuchungen ----------
function apptForm(id) {
  return `<form id="${id}" class="form">
    <label>Was?<input name="title" required placeholder="z. B. Vorsorge bei Dr. Müller" list="apptTypes"></label>
    <datalist id="apptTypes">
      <option value="Vorsorgeuntersuchung"><option value="Ultraschall"><option value="Blutabnahme">
      <option value="Zuckertest (oGTT)"><option value="Hebamme"><option value="Geburtsvorbereitungskurs"><option value="CTG">
    </datalist>
    <div class="row">
      <label>Datum<input type="date" name="date" required value="${today()}"></label>
      <label>Uhrzeit<input type="time" name="time"></label>
    </div>
    <label>Ort / Praxis (optional)<input name="place"></label>
    <button class="btn primary">Termin speichern</button>
  </form>`;
}
function bindApptForm(id, after) {
  $('#' + id).addEventListener('submit', async e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await db.put('appointments', { id: uid(), title: fd.get('title').trim(), date: fd.get('date'), time: fd.get('time'), place: fd.get('place').trim() });
    toast('Termin gespeichert');
    after();
  });
}

async function renderTermine() {
  const appts = await sortedAppointments();
  const upcoming = appts.filter(a => a.date >= today());
  const past = appts.filter(a => a.date < today()).reverse();
  const results = (await db.all('results')).sort((a, b) => b.date.localeCompare(a.date));

  const apptItem = a => `<li class="item">
      <div class="date-block small"><span>${fmtDate(a.date, { day: 'numeric' })}</span><small>${fmtDate(a.date, { month: 'short' })}</small></div>
      <div class="grow"><strong>${esc(a.title)}</strong><br><small>${fmtDate(a.date, { weekday: 'short' })}${a.time ? ', ' + esc(a.time) + ' Uhr' : ''}${a.place ? ' · ' + esc(a.place) : ''} · SSW ${sswLabel(pDays(a.date))}</small></div>
      <button class="icon-del" data-del-appt="${a.id}" aria-label="Termin löschen">🗑</button>
    </li>`;

  view.innerHTML = `
    <section class="card">
      <h2>📅 Nächste Termine</h2>
      ${upcoming.length ? `<ul class="list">${upcoming.map(apptItem).join('')}</ul>` : '<p class="muted">Keine anstehenden Termine.</p>'}
      <details class="add"><summary>+ Neuen Termin eintragen</summary>${apptForm('apptF')}</details>
      ${past.length ? `<details class="past"><summary>Vergangene Termine (${past.length})</summary><ul class="list">${past.map(apptItem).join('')}</ul></details>` : ''}
    </section>

    <section class="card">
      <h2>🩺 Untersuchungen &amp; Ergebnisse</h2>
      <details class="add" ${results.length ? '' : 'open'}><summary>+ Ergebnis eintragen</summary>
        <form id="resF" class="form">
          <label>Untersuchung<input name="test" required list="testTypes" placeholder="z. B. Blutbild"></label>
          <datalist id="testTypes">
            <option value="Blutbild (Hb / Eisen)"><option value="Blutdruck"><option value="Urin"><option value="Zuckertest (oGTT)">
            <option value="Toxoplasmose"><option value="Ultraschall"><option value="Ersttrimesterscreening"><option value="NIPT">
            <option value="Feindiagnostik"><option value="CTG"><option value="Gruppe-B-Streptokokken">
          </datalist>
          <label>Datum<input type="date" name="date" required value="${today()}"></label>
          <label>Ergebnis / Werte<textarea name="result" rows="2" placeholder="z. B. Hb 11,8 g/dl, alles in Ordnung"></textarea></label>
          <label>Notiz (optional)<textarea name="note" rows="2"></textarea></label>
          <button class="btn primary">Ergebnis speichern</button>
        </form>
      </details>
      ${results.length ? `<ul class="list">${results.map(r => `<li class="item result">
          <div class="grow"><strong>${esc(r.test)}</strong> <small class="muted">${fmtDate(r.date, { day: 'numeric', month: 'short', year: 'numeric' })} · SSW ${sswLabel(pDays(r.date))}</small>
          ${r.result ? `<p>${esc(r.result)}</p>` : ''}${r.note ? `<p class="muted">${esc(r.note)}</p>` : ''}</div>
          <button class="icon-del" data-del-res="${r.id}" aria-label="Ergebnis löschen">🗑</button>
        </li>`).join('')}</ul>` : '<p class="muted">Noch keine Ergebnisse eingetragen.</p>'}
    </section>`;

  bindApptForm('apptF', renderTermine);
  $('#resF').addEventListener('submit', async e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await db.put('results', { id: uid(), test: fd.get('test').trim(), date: fd.get('date'), result: fd.get('result').trim(), note: fd.get('note').trim() });
    toast('Ergebnis gespeichert');
    renderTermine();
  });
  $$('[data-del-appt]').forEach(b => b.addEventListener('click', async () => {
    if (!confirm('Diesen Termin löschen?')) return;
    await db.del('appointments', b.dataset.delAppt); renderTermine();
  }));
  $$('[data-del-res]').forEach(b => b.addEventListener('click', async () => {
    if (!confirm('Dieses Ergebnis löschen?')) return;
    await db.del('results', b.dataset.delRes); renderTermine();
  }));
}

// ---------- Gewicht ----------
function weightChart(weights, { height = 240, compact = false } = {}) {
  const bmi = bmiOf(profile);
  const base = profile.weightBefore || weights[0]?.kg;
  const pts = weights.map(w => ({ x: pDays(w.date) / 7, y: w.kg }));
  let band = null;
  if (bmi) {
    const range = gainRange(bmi);
    const xs = pts.map(p => p.x);
    const from = Math.max(0, Math.floor(Math.min(...xs, curDays() / 7)) - 1);
    const to = Math.min(41, Math.ceil(Math.max(...xs, curDays() / 7)) + 3);
    band = [];
    for (let w = from; w <= to; w += 0.5) {
      const [lo, hi] = corridorAt(range, w);
      band.push({ x: w, lo: base + lo, hi: base + hi });
    }
  }
  return lineChart({ points: pts, band, height, compact, xLabel: 'SSW', yUnit: 'kg', ariaLabel: 'Gewichtsverlauf nach Schwangerschaftswoche' });
}

async function renderWeight() {
  const weights = await sortedWeights();
  const last = weights[weights.length - 1];
  const bmi = bmiOf(profile);
  const range = bmi ? gainRange(bmi) : null;
  const gain = last ? last.kg - (profile.weightBefore || weights[0].kg) : 0;
  const due = !last || daysBetween(last.date, today()) >= 7;

  view.innerHTML = `
    <section class="card ${due ? 'banner' : ''}">
      <h2>${due ? '⚖️ Zeit für das Wochengewicht' : 'Gewicht eintragen'}</h2>
      <form id="wF" class="inline-form">
        <input type="number" name="kg" step="0.1" min="30" max="200" placeholder="kg" required inputmode="decimal" aria-label="Gewicht in kg">
        <input type="date" name="date" value="${today()}" required aria-label="Datum">
        <button class="btn primary">Speichern</button>
      </form>
      ${!due ? `<p class="muted">Nächste Abfrage ${relDays(addDays(last.date, 7))}.</p>` : ''}
    </section>
    <section class="card">
      <h2>Verlauf</h2>
      ${weights.length ? weightChart(weights) : '<p class="muted">Noch keine Werte.</p>'}
      ${last ? `<p>Aktuell <strong>${num(last.kg, 1)} kg</strong> · ${gain >= 0 ? '+' : ''}${num(gain, 1)} kg seit vor der Schwangerschaft.</p>` : ''}
      ${range ? `<p class="muted">Der grüne Bereich zeigt die empfohlene Zunahme für deinen BMI vor der Schwangerschaft (${num(bmi, 1)}): insgesamt ${num(range[0], 1)} bis ${num(range[1], 0)} kg bis zur Geburt. Jede Schwangerschaft ist anders. Sprich Abweichungen mit deiner Ärztin oder Hebamme ab.</p>`
        : `<p class="muted">Trag unter <a href="#/profil">Profil</a> deine Größe ein, dann zeigt die Kurve den empfohlenen Bereich.</p>`}
    </section>
    <section class="card">
      <h2>Alle Werte</h2>
      <ul class="list">${weights.slice().reverse().map(w => `<li class="item">
        <div class="grow"><strong>${num(w.kg, 1)} kg</strong> <small class="muted">${fmtDate(w.date, { day: 'numeric', month: 'short', year: 'numeric' })} · SSW ${sswLabel(pDays(w.date))}</small></div>
        <button class="icon-del" data-del="${w.id}" aria-label="Wert löschen">🗑</button></li>`).join('')}</ul>
    </section>`;
  $('#wF').addEventListener('submit', async e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await db.put('weights', { id: uid(), date: fd.get('date'), kg: parseFloat(fd.get('kg')) });
    toast('Gewicht gespeichert');
    renderWeight();
  });
  $$('[data-del]').forEach(b => b.addEventListener('click', async () => {
    if (!confirm('Diesen Wert löschen?')) return;
    await db.del('weights', b.dataset.del); renderWeight();
  }));
}

// ---------- Fotos ----------
async function compress(file) {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const max = 1400;
  const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * s);
  c.height = Math.round(bmp.height * s);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise(r => c.toBlob(r, 'image/jpeg', 0.85));
}

function photoGrid(photos) {
  const byWeek = new Map();
  for (const p of photos) {
    const w = Math.floor(pDays(p.date) / 7);
    if (!byWeek.has(w)) byWeek.set(w, { ultraschall: [], bauch: [] });
    byWeek.get(w)[p.kind].push(p);
  }
  const weeks = [...byWeek.keys()].sort((a, b) => b - a);
  if (!weeks.length) return '<p class="muted">Noch keine Fotos.</p>';
  const cell = list => list.length
    ? list.map(p => `<button class="thumb" data-photo="${p.id}"><img src="${blobUrl(p.blob)}" alt="${p.kind === 'bauch' ? 'Bauchfoto' : 'Ultraschallbild'} vom ${fmtDate(p.date, { day: 'numeric', month: 'long' })}" loading="lazy"></button>`).join('')
    : '<div class="thumb empty">–</div>';
  return `<div class="compare">
    <div class="compare-head"><span>Woche</span><span>Ultraschall</span><span>Bauch</span></div>
    ${weeks.map(w => `<div class="compare-row">
      <span class="wk">SSW<br><strong>${w}</strong></span>
      <div class="cell">${cell(byWeek.get(w).ultraschall)}</div>
      <div class="cell">${cell(byWeek.get(w).bauch)}</div>
    </div>`).join('')}
  </div>`;
}

function bindPhotoGrid(photos, after) {
  $$('[data-photo]').forEach(b => b.addEventListener('click', () => {
    const p = photos.find(x => x.id === b.dataset.photo);
    openLightbox(p, after);
  }));
}

function openLightbox(p, after) {
  const lb = $('#lightbox');
  lb.hidden = false;
  lb.innerHTML = `<div class="lb-inner" role="dialog" aria-modal="true" aria-label="Foto">
    <img src="${blobUrl(p.blob)}" alt="">
    <div class="lb-bar">
      <span>${p.kind === 'bauch' ? 'Bauch' : 'Ultraschall'} · ${fmtDate(p.date, { day: 'numeric', month: 'long', year: 'numeric' })} · SSW ${sswLabel(pDays(p.date))}${p.note ? ' · ' + esc(p.note) : ''}</span>
      <button class="btn small danger" id="lbDel">Löschen</button>
      <button class="btn small" id="lbClose">Schließen</button>
    </div></div>`;
  $('#lbClose').addEventListener('click', closeLightbox);
  lb.addEventListener('click', e => { if (e.target === lb) closeLightbox(); }, { once: true });
  $('#lbDel').addEventListener('click', async () => {
    if (!confirm('Dieses Foto löschen?')) return;
    await db.del('photos', p.id);
    closeLightbox();
    after();
  });
}
function closeLightbox() {
  const lb = $('#lightbox');
  lb.hidden = true;
  lb.innerHTML = '';
}

async function renderPhotos() {
  const photos = (await db.all('photos')).sort((a, b) => a.date.localeCompare(b.date));
  view.innerHTML = `
    <section class="card">
      <h2>📷 Foto hinzufügen</h2>
      <form id="pF" class="form">
        <div class="seg" role="radiogroup" aria-label="Art des Fotos">
          <label><input type="radio" name="kind" value="ultraschall" checked><span>Ultraschall</span></label>
          <label><input type="radio" name="kind" value="bauch"><span>Bauch</span></label>
        </div>
        <label>Foto<input type="file" name="file" accept="image/*" required></label>
        <div class="row">
          <label>Datum<input type="date" name="date" value="${today()}" required></label>
          <label>Notiz (optional)<input name="note"></label>
        </div>
        <button class="btn primary">Foto speichern</button>
      </form>
      <p class="hint-text">Tipp für die Bauchfotos: immer am gleichen Ort, im gleichen Licht und von der Seite. Dann sieht man die Entwicklung am besten.</p>
    </section>
    <section class="card">
      <h2>Gegenüberstellung</h2>
      ${photoGrid(photos)}
    </section>`;
  $('#pF').addEventListener('submit', async e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const file = fd.get('file');
    if (!file || !file.size) return;
    const btn = e.target.querySelector('button');
    btn.disabled = true; btn.textContent = 'Speichere …';
    try {
      const blob = await compress(file);
      await db.put('photos', { id: uid(), kind: fd.get('kind'), date: fd.get('date'), note: fd.get('note').trim(), blob });
      toast('Foto gespeichert');
    } catch (err) {
      alert('Das Foto konnte nicht gespeichert werden: ' + err.message);
    }
    renderPhotos();
  });
  bindPhotoGrid(photos, renderPhotos);
}

// ---------- Mahlzeiten ----------
const MEAL_TYPES = ['Frühstück', 'Mittag', 'Abend', 'Snack'];
let mealDate = today();

function bars(tot, need, keys = NUTRIENTS.map(n => n.key)) {
  return `<div class="bars">${keys.map(k => {
    const n = NUTRIENTS.find(x => x.key === k);
    const pct = need[k] ? tot[k] / need[k] : 0;
    const cls = k === 'kcal' ? (pct > 1.15 ? 'warn' : 'ok') : pct >= 0.9 ? 'ok' : pct >= 0.6 ? 'warn' : 'no';
    return `<div class="bar ${cls}">
      <div class="bar-label"><span>${n.name}</span><span>${num(tot[k], tot[k] < 10 ? 1 : 0)} / ${num(need[k], need[k] < 10 ? 1 : 0)} ${n.unit}</span></div>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, pct * 100)}%"></div></div>
    </div>`;
  }).join('')}</div>`;
}

async function renderMeals() {
  const tri = curTri();
  const days = pDays(mealDate);
  const need = needs(profile, days);
  const all = await db.all('meals');
  const dayMeals = all.filter(m => m.date === mealDate);
  const tot = addSupplements(sumMeals(dayMeals), profile);

  // Letzte 7 Tage (nur Tage mit Einträgen)
  const from = addDays(today(), -6);
  const week = all.filter(m => m.date >= from && m.date <= today());
  const nDays = new Set(week.map(m => m.date)).size;
  let weekHtml;
  const keysNoKcal = NUTRIENTS.map(n => n.key).filter(k => k !== 'kcal');
  let gapKeys = FOCUS[tri].keys;
  if (nDays) {
    const sum = addSupplements(sumMeals(week), profile, nDays);
    const avg = Object.fromEntries(Object.entries(sum).map(([k, v]) => [k, v / nDays]));
    const needNow = needs(profile, curDays());
    const cov = coverage(avg, needNow);
    const gaps = keysNoKcal.filter(k => cov[k] < 0.8).sort((a, b) => cov[a] - cov[b]);
    if (gaps.length) gapKeys = gaps.slice(0, 3);
    weekHtml = `<p class="muted">Durchschnitt pro Tag aus ${nDays} Tag${nDays > 1 ? 'en' : ''} mit Einträgen.</p>${bars(avg, needNow)}
      ${gaps.length ? `<p>Im Schnitt zu wenig: <strong>${gaps.map(k => NUTRIENTS.find(n => n.key === k).name).join(', ')}</strong>.</p>` : '<p>Super, alles im grünen Bereich! 🎉</p>'}`;
  } else {
    weekHtml = '<p class="muted">Trag ein paar Mahlzeiten ein, dann siehst du hier deinen Wochenschnitt.</p>';
  }

  const foods = bestFoodsFor(gapKeys, tri, 6);
  const ideas = mealIdeasFor(gapKeys, tri, 4);
  const gapNames = gapKeys.map(k => NUTRIENTS.find(n => n.key === k).name).join(', ');

  view.innerHTML = `
    <section class="card">
      <div class="day-nav">
        <button class="btn small" id="prevDay" aria-label="Vorheriger Tag">‹</button>
        <strong>${mealDate === today() ? 'Heute' : fmtDate(mealDate, { weekday: 'long', day: 'numeric', month: 'long' })}</strong>
        <button class="btn small" id="nextDay" aria-label="Nächster Tag" ${mealDate >= today() ? 'disabled' : ''}>›</button>
      </div>
      <form id="mF" class="form">
        <div class="row">
          <label>Mahlzeit<select name="type">${MEAL_TYPES.map(t => `<option>${t}</option>`).join('')}</select></label>
          <label>Menge (g)<input type="number" name="g" min="1" max="2000" required inputmode="numeric"></label>
        </div>
        <label>Lebensmittel<input name="food" id="mealFood" autocomplete="off" placeholder="z. B. Haferflocken" required></label>
        <div id="mealSug" class="chips"></div>
        <div id="mealWarn"></div>
        <button class="btn primary">Hinzufügen</button>
      </form>
      ${MEAL_TYPES.map(t => {
        const items = dayMeals.filter(m => m.type === t);
        if (!items.length) return '';
        return `<h3>${t}</h3><ul class="list">${items.map(m => m.items.map(it => {
          const f = foodByName(it.name);
          const lv = f ? levelFor(f, trimester(Math.max(0, days))) : 'g';
          return `<li class="item"><span class="dot-s ${LEVEL[lv].cls}"></span><div class="grow">${esc(it.name)} <small class="muted">${num(it.g)} g${f ? ' · ' + num(nutrientsOf(f, it.g).kcal) + ' kcal' : ''}</small></div>
            <button class="icon-del" data-del="${m.id}" aria-label="Eintrag löschen">🗑</button></li>`;
        }).join('')).join('')}</ul>`;
      }).join('') || '<p class="muted">Noch nichts eingetragen.</p>'}
    </section>

    <section class="card">
      <h2>Tagesbedarf ${mealDate === today() ? 'heute' : ''}</h2>
      <p class="muted">SSW ${sswLabel(days)} · ${tri}. Drittel${profile.jodTab || profile.dhaTab ? ' · Tabletten aus dem Profil sind eingerechnet' : ''}</p>
      ${bars(tot, need)}
    </section>

    <section class="card">
      <h2>Diese Woche</h2>
      ${weekHtml}
      <div class="focus"><strong>Schwerpunkt SSW ${sswLabel(curDays())}:</strong> ${FOCUS[tri].text}</div>
      <h3>Empfohlene Lebensmittel für ${esc(gapNames)}</h3>
      <div class="chips">${foods.map(f => `<button class="chip ok" data-add="${esc(f.n)}">${esc(f.n)}</button>`).join('')}</div>
      <h3>Mahlzeiten-Ideen für diese Woche</h3>
      <ul class="ideas">${ideas.map((m, i) => `<li>
        <div><strong>${esc(m.n)}</strong> <small class="muted">${esc(m.t)}</small><br>
        <small>${m.items.map(([n, g]) => `${esc(n)} ${g} g`).join(' · ')}</small><br>
        <small class="muted">≈ ${num(m.tot.kcal)} kcal · Eisen ${num(m.tot.fe, 1)} mg · Folat ${num(m.tot.fol)} µg · Jod ${num(m.tot.jod)} µg${m.tot.dha > 50 ? ` · DHA ${num(m.tot.dha)} mg` : ''}</small></div>
        <button class="btn small" data-idea="${i}">Gegessen</button>
      </li>`).join('')}</ul>
      <p class="src">Bedarf: DGE-Referenzwerte für Schwangere. Nährwerte sind gerundete Richtwerte. Energie ist ein Richtwert für wenig Bewegung.</p>
    </section>`;

  $('#prevDay').addEventListener('click', () => { mealDate = addDays(mealDate, -1); renderMeals(); });
  $('#nextDay').addEventListener('click', () => { if (mealDate < today()) { mealDate = addDays(mealDate, 1); renderMeals(); } });

  const form = $('#mF');
  const input = $('#mealFood');
  const sug = $('#mealSug');
  const warn = $('#mealWarn');
  const pick = f => {
    input.value = f.n;
    form.g.value = f.p || 100;
    sug.innerHTML = '';
    const lv = levelFor(f, tri);
    warn.innerHTML = lv === 'g' ? '' : `<div class="hint ${LEVEL[lv].cls}">${LEVEL[lv].icon} ${LEVEL[lv].label}: ${esc(f.why)}</div>`;
  };
  input.addEventListener('input', () => {
    const hits = searchFoods(input.value, { onlyNutrients: true, limit: 6 });
    sug.innerHTML = hits.map(f => `<button type="button" class="chip ${LEVEL[levelFor(f, tri)].cls}" data-n="${esc(f.n)}">${esc(f.n)}</button>`).join('');
    $$('[data-n]', sug).forEach(b => b.addEventListener('click', () => pick(foodByName(b.dataset.n))));
    warn.innerHTML = '';
  });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    let f = foodByName(input.value) || searchFoods(input.value, { onlyNutrients: true, limit: 1 })[0];
    if (!f) { warn.innerHTML = '<div class="hint warn">Dieses Lebensmittel kenne ich nicht. Wähle einen Vorschlag aus der Liste.</div>'; return; }
    await db.put('meals', { id: uid(), date: mealDate, type: form.type.value, items: [{ name: f.n, g: parseFloat(form.g.value) }] });
    toast(`${f.n} eingetragen`);
    renderMeals();
  });
  // Typ nach Uhrzeit vorbelegen
  const h = new Date().getHours();
  form.type.value = h < 10 ? 'Frühstück' : h < 15 ? 'Mittag' : h < 21 ? 'Abend' : 'Snack';

  $$('[data-del]').forEach(b => b.addEventListener('click', async () => { await db.del('meals', b.dataset.del); renderMeals(); }));
  $$('[data-add]').forEach(b => b.addEventListener('click', () => { pick(foodByName(b.dataset.add)); input.scrollIntoView({ behavior: 'smooth', block: 'center' }); }));
  $$('[data-idea]').forEach(b => b.addEventListener('click', async () => {
    const m = ideas[+b.dataset.idea];
    const type = m.t === 'Frühstück' ? 'Frühstück' : m.t === 'Snack' ? 'Snack' : form.type.value;
    for (const [name, g] of m.items) await db.put('meals', { id: uid(), date: mealDate, type, items: [{ name, g }] });
    toast('Mahlzeit eingetragen');
    renderMeals();
  }));
}

// ---------- Verlauf ----------
async function renderVerlauf() {
  const weights = await sortedWeights();
  const photos = (await db.all('photos')).sort((a, b) => a.date.localeCompare(b.date));
  const meals = await db.all('meals');

  // Nährstoffe pro Woche (letzte 6 Wochen)
  const rows = [];
  for (let i = 0; i < 6; i++) {
    const end = addDays(today(), -7 * i);
    const start = addDays(end, -6);
    const wk = meals.filter(m => m.date >= start && m.date <= end);
    const n = new Set(wk.map(m => m.date)).size;
    if (!n) continue;
    const sum = addSupplements(sumMeals(wk), profile, n);
    const need = needs(profile, pDays(end));
    rows.push({ label: 'SSW ' + Math.floor(pDays(end) / 7), cov: coverage(Object.fromEntries(Object.entries(sum).map(([k, v]) => [k, v / n])), need) });
  }
  const keys = ['prot', 'fol', 'fe', 'jod', 'ca', 'dha'];

  view.innerHTML = `
    <section class="card">
      <h2>⚖️ Gewicht</h2>
      ${weights.length ? weightChart(weights) : '<p class="muted">Noch keine Werte.</p>'}
      <a class="link" href="#/gewicht">Gewicht eintragen →</a>
    </section>
    <section class="card">
      <h2>🥗 Nährstoffe pro Woche</h2>
      ${rows.length ? `<div class="heat" style="--cols:${keys.length}">
        <span></span>${keys.map(k => `<span class="hh">${NUTRIENTS.find(n => n.key === k).name}</span>`).join('')}
        ${rows.map(r => `<span class="hl">${r.label}</span>${keys.map(k => {
          const p = r.cov[k];
          const cls = p >= 0.9 ? 'ok' : p >= 0.6 ? 'warn' : 'no';
          return `<span class="hc ${cls}">${Math.round(p * 100)} %</span>`;
        }).join('')}`).join('')}
      </div><p class="muted">Anteil des Tagesbedarfs, im Schnitt über die Tage mit Einträgen.</p>` : '<p class="muted">Noch keine Mahlzeiten eingetragen.</p>'}
      <a class="link" href="#/mahlzeiten">Zu den Mahlzeiten →</a>
    </section>
    <section class="card">
      <h2>📷 Fotos</h2>
      ${photoGrid(photos)}
      <a class="link" href="#/fotos">Foto hinzufügen →</a>
    </section>`;
  bindPhotoGrid(photos, renderVerlauf);
}

// ---------- Profil ----------
async function renderProfil() {
  const days = curDays();
  view.innerHTML = `
    <section class="card">
      <h2>Schwangerschaft</h2>
      <form id="prF" class="form">
        <fieldset><legend>Schwangerschaftswoche heute</legend>
          <div class="row">
            <label>Wochen<input type="number" name="w" min="0" max="42" value="${Math.floor(days / 7)}" inputmode="numeric"></label>
            <label>Tage<input type="number" name="d" min="0" max="6" value="${days % 7}" inputmode="numeric"></label>
          </div>
        </fieldset>
        <label>oder Entbindungstermin<input type="date" name="et" value="${dueDate(profile)}"></label>
        <div class="row">
          <label>Gewicht vor der Schwangerschaft (kg)<input type="number" step="0.1" name="before" value="${profile.weightBefore || ''}" inputmode="decimal"></label>
          <label>Größe (cm)<input type="number" name="height" value="${profile.height || ''}" inputmode="numeric"></label>
        </div>
        <fieldset><legend>Tabletten pro Tag (werden im Nährstoff-Tracking mitgezählt)</legend>
          <div class="row">
            <label>Jod (µg)<input type="number" name="jod" min="0" max="500" value="${profile.jodTab || 0}" inputmode="numeric"></label>
            <label>DHA (mg)<input type="number" name="dha" min="0" max="2000" value="${profile.dhaTab || 0}" inputmode="numeric"></label>
          </div>
          <p class="hint-text">Folsäure-Tabletten (400 µg) kommen zusätzlich zum Folat aus dem Essen und werden deshalb nicht eingerechnet.</p>
        </fieldset>
        <button class="btn primary">Speichern</button>
      </form>
    </section>
    <section class="card">
      <h2>Daten sichern</h2>
      <p>Alle Einträge und Fotos liegen nur auf diesem Gerät. Wenn der Browser-Speicher gelöscht wird oder das Handy kaputtgeht, sind sie weg. Mach deshalb ab und zu eine Sicherung.</p>
      <div class="btn-row">
        <button class="btn" id="exportBtn">Sicherung herunterladen</button>
        <label class="btn">Sicherung laden<input type="file" id="importFile" accept="application/json,.json" hidden></label>
      </div>
      <p id="storageInfo" class="muted"></p>
    </section>
    <section class="card">
      <h2>Über die App</h2>
      <p class="disclaimer">Diese App gibt Orientierung, ersetzt aber nicht die Beratung durch Ärztin oder Hebamme.</p>
      <p class="src">Lebensmittel: Flyer „Gesunde Ernährung in der Schwangerschaft“ (rund-ums-baby.de), ergänzt durch gesund.bund.de. Nährstoffbedarf: DGE-Referenzwerte für Schwangere. Gewichtszunahme: Empfehlung nach BMI (gesund.bund.de, IOM).</p>
      <button class="btn danger" id="wipeBtn">Alle Daten löschen</button>
    </section>`;

  const form = $('#prF');
  let etChanged = false;
  form.et.addEventListener('change', () => { etChanged = true; });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    let w = +form.w.value, d = +form.d.value;
    if (etChanged && form.et.value) {
      const pd = 280 - daysBetween(today(), form.et.value);
      w = Math.floor(pd / 7); d = pd % 7;
    }
    profile.ssw = { date: today(), w, d };
    profile.weightBefore = parseFloat(form.before.value) || profile.weightBefore;
    profile.height = parseFloat(form.height.value) || null;
    profile.jodTab = +form.jod.value || 0;
    profile.dhaTab = +form.dha.value || 0;
    await saveProfile(profile);
    toast('Gespeichert');
    route();
  });

  $('#exportBtn').addEventListener('click', exportData);
  $('#importFile').addEventListener('change', e => importData(e.target.files[0]));
  $('#wipeBtn').addEventListener('click', async () => {
    if (!confirm('Wirklich ALLE Daten und Fotos löschen? Das lässt sich nicht rückgängig machen.')) return;
    for (const s of db.STORES) await db.clear(s);
    location.hash = '#/start';
    route();
  });
  if (navigator.storage?.estimate) {
    const est = await navigator.storage.estimate();
    $('#storageInfo').textContent = `Belegter Speicher: ca. ${num((est.usage || 0) / 1048576, 1)} MB`;
  }
  if (navigator.storage?.persist) navigator.storage.persist();
}

const blobToDataUrl = b => new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });

async function exportData() {
  const out = { app: 'olis-app', version: 1, exported: new Date().toISOString(), profile: await getProfile() };
  for (const s of db.STORES.filter(s => s !== 'kv')) out[s] = await db.all(s);
  out.photos = await Promise.all(out.photos.map(async p => ({ ...p, blob: await blobToDataUrl(p.blob) })));
  const blob = new Blob([JSON.stringify(out)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `olis-app-sicherung-${today()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

async function importData(file) {
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (data.app !== 'olis-app') throw new Error('Das ist keine Sicherung dieser App.');
    if (!confirm('Die Sicherung ersetzt alle aktuellen Daten. Fortfahren?')) return;
    for (const s of db.STORES) await db.clear(s);
    if (data.profile) await saveProfile(data.profile);
    for (const s of db.STORES.filter(s => s !== 'kv')) {
      for (const item of data[s] || []) {
        if (s === 'photos') item.blob = await (await fetch(item.blob)).blob();
        await db.put(s, item);
      }
    }
    toast('Sicherung geladen');
    route();
  } catch (err) {
    alert('Sicherung konnte nicht geladen werden: ' + err.message);
  }
}

// ---------- Start ----------
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js');
}
route();
