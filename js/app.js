import { db, uid, getProfile, saveProfile } from './db.js';
import { NUTRIENTS, CATEGORIES, FOODS } from './foods.js';
import {
  today, daysBetween, addDays, fmtDate,
  pregDaysAt, sswLabel, dueDate, trimester,
  searchFoods, riskHints, levelFor, LEVEL, foodByName,
  needs, nutrientsOf, sumMeals, addSupplements, FOCUS, coverage, bestFoodsFor, mealIdeasFor,
  gainRange, bmiOf, corridorAt, supplementsOf, SUPPLEMENT_NUTRIENTS,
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

async function sortedWeights() {
  return (await db.all('weights')).sort((a, b) => a.date.localeCompare(b.date));
}

// ---------- Router ----------
const ROUTES = {
  essen: { title: 'Was kann ich essen?', render: renderCheck },
  naehrstoffe: { title: 'Nährstoffe heute', render: renderMeals },
  gewicht: { title: 'Gewicht', render: renderWeight },
  kotz: { title: 'Kotz-Counter', render: renderKotz },
  einstellungen: { title: 'Einstellungen', render: renderProfil },
};

async function route() {
  profile = await getProfile();
  const tabs = $('#tabs');
  if (!profile) {
    $('#pageTitle').textContent = 'Willkommen';
    tabs.hidden = true; $('#settingsBtn').hidden = true;
    return renderOnboarding();
  }
  tabs.hidden = false; $('#settingsBtn').hidden = false;
  const name = (location.hash.replace(/^#\/?/, '') || 'essen').split('?')[0];
  const key = ROUTES[name] ? name : 'essen';
  const r = ROUTES[key];
  $('#pageTitle').textContent = r.title;
  $$('#tabs a').forEach(a => {
    const on = a.dataset.route === key;
    a.classList.toggle('active', on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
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
      <label>Größe (cm)<input type="number" name="height" min="120" max="220" required inputmode="numeric"></label>
      <p class="hint-text">Aus Größe und Gewicht vor der Schwangerschaft berechnet die App, wie viel Zunahme gesund ist.</p>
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
      supplements: [{ key: 'jod', amount: 0 }, { key: 'dha', amount: 0 }],
      created: today(),
    };
    await saveProfile(p);
    await db.put('weights', { id: uid(), date: today(), kg });
    location.hash = '#/essen';
    route();
  });
}

function relDays(iso) {
  const d = daysBetween(today(), iso);
  if (d === 0) return 'heute';
  if (d === 1) return 'morgen';
  if (d > 1) return `in ${d} Tagen`;
  if (d === -1) return 'gestern';
  return `vor ${-d} Tagen`;
}

// ---------- 1. Was kann ich essen? ----------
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
  let status = '';
  if (last && range) {
    const wk = pDays(last.date) / 7;
    const [lo, hi] = corridorAt(range, wk);
    const loKg = (profile.weightBefore || weights[0].kg) + lo;
    const hiKg = (profile.weightBefore || weights[0].kg) + hi;
    const tol = 0.3;
    let cls, head, text;
    if (last.kg < loKg - tol) {
      cls = 'warn'; head = 'Etwas weniger als empfohlen';
      text = `Für SSW ${sswLabel(pDays(last.date))} wären ${num(loKg, 1)} bis ${num(hiKg, 1)} kg zu erwarten. Gerade im ersten Drittel ist das oft normal, zum Beispiel bei Übelkeit. Sprich es bei der nächsten Vorsorge an, wenn es so bleibt.`;
    } else if (last.kg > hiKg + tol) {
      cls = 'warn'; head = 'Etwas mehr als empfohlen';
      text = `Für SSW ${sswLabel(pDays(last.date))} wären ${num(loKg, 1)} bis ${num(hiKg, 1)} kg zu erwarten. Einzelne Werte schwanken, zum Beispiel durch Wasser. Wenn es über mehrere Wochen so bleibt, sprich es bei der Vorsorge an.`;
    } else {
      cls = 'ok'; head = 'Im gesunden Bereich';
      text = `Für SSW ${sswLabel(pDays(last.date))} sind ${num(loKg, 1)} bis ${num(hiKg, 1)} kg zu erwarten. Weiter so!`;
    }
    status = `<div class="food ${cls}"><div class="food-head"><span class="dot">${cls === 'ok' ? '✓' : '!'}</span><div><strong>${head}</strong></div></div><p>${text}</p></div>`;
  }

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
      <h2>Gewichtszunahme</h2>
      ${status}
      ${weights.length ? weightChart(weights) : '<p class="muted">Noch keine Werte.</p>'}
      ${last ? `<p>Aktuell <strong>${num(last.kg, 1)} kg</strong> · ${gain >= 0 ? '+' : ''}${num(gain, 1)} kg seit vor der Schwangerschaft.</p>` : ''}
      ${range ? `<p class="muted">Der grüne Bereich zeigt die empfohlene Zunahme für deinen BMI vor der Schwangerschaft (${num(bmi, 1)}): insgesamt ${num(range[0], 1)} bis ${num(range[1], 0)} kg bis zur Geburt. Jede Schwangerschaft ist anders. Sprich Abweichungen mit deiner Ärztin oder Hebamme ab.</p>`
        : `<p class="muted">Trag unter <a href="#/einstellungen">Einstellungen</a> deine Größe ein, dann zeigt die Kurve den empfohlenen Bereich.</p>`}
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
      <h2 class="mt">Was brauchst du, was hast du gegessen?</h2>
      <p class="muted">SSW ${sswLabel(days)} · ${tri}. Drittel${supplementsOf(profile).some(x => +x.amount > 0) ? ' · Supplements sind eingerechnet' : ''}</p>
      ${bars(tot, need)}
    </section>

    <section class="card">
      <h2>Gegessen</h2>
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
      <h2>Diese Woche und Ideen</h2>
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

// ---------- 4. Kotz-Counter ----------
const KOTZ = {
  wuergen: { label: 'Würgen', icon: '😖' },
  kotzen: { label: 'Gekotzt', icon: '🤮' },
};

async function renderKotz() {
  const all = (await db.all('kotz')).sort((a, b) => a.ts - b.ts);
  const dayOf = e => toISODate(new Date(e.ts));
  const t = today();
  const todayEv = all.filter(e => dayOf(e) === t);
  const cnt = (list, k) => list.filter(e => e.kind === k).length;
  const days = [];
  for (let i = 0; i < 14; i++) days.push(addDays(t, -i));
  const max = Math.max(1, ...days.map(d => all.filter(e => dayOf(e) === d).length));
  const last = all[all.length - 1];
  const kotzToday = cnt(todayEv, 'kotzen');

  view.innerHTML = `
    <section class="card">
      <h2>Heute</h2>
      <div class="kotz-btns">
        ${Object.entries(KOTZ).map(([k, v]) => `<button class="kotz-btn ${k}" data-k="${k}">
          <span class="kb-icon" aria-hidden="true">${v.icon}</span>
          <span class="kb-count">${cnt(todayEv, k)}</span>
          <span class="kb-label">${v.label} +1</span></button>`).join('')}
      </div>
      ${last ? `<p class="muted">Zuletzt: ${KOTZ[last.kind].label}, ${new Date(last.ts).toLocaleString('de-DE', { weekday: 'short', hour: '2-digit', minute: '2-digit' })} Uhr
        <button class="btn small" id="undo">Rückgängig</button></p>` : ''}
      ${kotzToday >= 3 ? `<div class="hint warn">Heute schon ${kotzToday} Mal erbrochen. Viel in kleinen Schlucken trinken. Wenn kaum etwas drin bleibt, dir schwindelig ist oder du kaum Wasser lassen musst: bitte bei der Ärztin oder Hebamme melden.</div>` : ''}
    </section>
    <section class="card">
      <h2>Letzte 14 Tage</h2>
      <div class="kotz-legend"><span class="sw wuergen"></span> Würgen <span class="sw kotzen"></span> Gekotzt</div>
      <ul class="kotz-days">${days.map(d => {
        const ev = all.filter(e => dayOf(e) === d);
        const w = cnt(ev, 'wuergen'), k = cnt(ev, 'kotzen');
        return `<li><span class="kd-date">${d === t ? 'Heute' : fmtDate(d, { weekday: 'short', day: 'numeric', month: 'numeric' })}</span>
          <span class="kd-bar"><span class="seg-w" style="width:${w / max * 100}%"></span><span class="seg-k" style="width:${k / max * 100}%"></span></span>
          <span class="kd-num">${w ? w + '× 😖' : ''} ${k ? k + '× 🤮' : ''}</span></li>`;
      }).join('')}</ul>
    </section>`;

  $$('.kotz-btn').forEach(b => b.addEventListener('click', async () => {
    await db.put('kotz', { id: uid(), ts: Date.now(), kind: b.dataset.k });
    if (navigator.vibrate) navigator.vibrate(30);
    renderKotz();
  }));
  const undo = $('#undo');
  if (undo) undo.addEventListener('click', async () => { await db.del('kotz', last.id); toast('Letzter Eintrag gelöscht'); renderKotz(); });
}

function toISODate(d) {
  const z = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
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
        <fieldset><legend>Supplements pro Tag</legend>
          <p class="hint-text">Trag ein, was Oli täglich nimmt. Die Mengen stehen auf der Packung und werden im Nährstoff-Tracking mitgezählt. Folio enthält zum Beispiel Folsäure und Jod, dafür also zwei Zeilen anlegen.</p>
          <div id="suppRows" class="supp-rows"></div>
          <button type="button" class="btn small" id="addSupp">+ Supplement hinzufügen</button>
        </fieldset>
        <button class="btn primary">Speichern</button>
      </form>
    </section>
    <section class="card">
      <h2>Daten sichern</h2>
      <p>Alle Einträge liegen nur auf diesem Gerät. Wenn der Browser-Speicher gelöscht wird oder das Handy kaputtgeht, sind sie weg. Mach deshalb ab und zu eine Sicherung.</p>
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
  const rows = $('#suppRows');
  const suppRow = sp => {
    const div = document.createElement('div');
    div.className = 'supp-row';
    const unit = k => SUPPLEMENT_NUTRIENTS.find(n => n.key === k).unit;
    div.innerHTML = `<select aria-label="Nährstoff">${SUPPLEMENT_NUTRIENTS.map(n => `<option value="${n.key}" ${n.key === sp.key ? 'selected' : ''}>${n.name}</option>`).join('')}</select>
      <input type="number" min="0" max="5000" step="any" value="${+sp.amount || ''}" placeholder="0" inputmode="decimal" aria-label="Menge pro Tag">
      <span class="unit">${unit(sp.key)}</span>
      <button type="button" class="icon-del" aria-label="Supplement entfernen">🗑</button>`;
    div.querySelector('select').addEventListener('change', e => { div.querySelector('.unit').textContent = unit(e.target.value); });
    div.querySelector('.icon-del').addEventListener('click', () => div.remove());
    rows.appendChild(div);
  };
  supplementsOf(profile).forEach(suppRow);
  $('#addSupp').addEventListener('click', () => {
    const used = $$('select', rows).map(x => x.value);
    const next = SUPPLEMENT_NUTRIENTS.find(n => !used.includes(n.key)) || SUPPLEMENT_NUTRIENTS[0];
    suppRow({ key: next.key, amount: 0 });
  });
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
    profile.supplements = $$('.supp-row', form).map(r => ({
      key: r.querySelector('select').value,
      amount: parseFloat(r.querySelector('input').value) || 0,
    }));
    delete profile.jodTab; delete profile.dhaTab;
    await saveProfile(profile);
    toast('Gespeichert');
    route();
  });

  $('#exportBtn').addEventListener('click', exportData);
  $('#importFile').addEventListener('change', e => importData(e.target.files[0]));
  $('#wipeBtn').addEventListener('click', async () => {
    if (!confirm('Wirklich ALLE Daten löschen? Das lässt sich nicht rückgängig machen.')) return;
    for (const s of db.STORES) await db.clear(s);
    location.hash = '#/essen';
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
