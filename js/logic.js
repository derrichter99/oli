import { FOODS, NUTRIENTS, MEAL_IDEAS, CATEGORIES } from './foods.js';

// ---------- Datum ----------
export const DAY = 86400000;
export function today() {
  const d = new Date();
  return toISO(d);
}
export function toISO(d) {
  const z = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}
export function parseISO(s) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}
export function daysBetween(a, b) {
  return Math.round((parseISO(b) - parseISO(a)) / DAY);
}
export function addDays(iso, n) {
  const d = parseISO(iso);
  d.setDate(d.getDate() + n);
  return toISO(d);
}
export function fmtDate(iso, opts = { weekday: 'short', day: 'numeric', month: 'short' }) {
  return parseISO(iso).toLocaleDateString('de-DE', opts);
}

// ---------- Schwangerschaftswoche ----------
// profile.ssw = { date, w, d }: an "date" war sie in SSW w+d
export function pregDaysAt(profile, iso = today()) {
  if (!profile || !profile.ssw) return null;
  const { date, w, d } = profile.ssw;
  return w * 7 + d + daysBetween(date, iso);
}
export function sswLabel(days) {
  if (days == null) return '–';
  return `${Math.floor(days / 7)}+${days % 7}`;
}
export function dueDate(profile) {
  const p = pregDaysAt(profile, profile.ssw.date);
  return addDays(profile.ssw.date, 280 - p);
}
export function trimester(days) {
  const w = Math.floor(days / 7);
  if (w < 13) return 1;
  if (w < 27) return 2;
  return 3;
}

// ---------- Lebensmittel-Check ----------
const norm = s => s.toLowerCase()
  .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
  .replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

FOODS.forEach((f, i) => {
  f.id = i;
  f.cat = CATEGORIES[f.c];
  f.keys = [f.n, ...(f.a || [])].map(norm);
});

export function levelFor(food, tri) {
  if (typeof food.l === 'string') return food.l;
  return food.l['t' + tri] || 'y';
}

export const LEVEL = {
  g: { label: 'Empfehlenswert', short: 'Ja', cls: 'ok', icon: '✓' },
  y: { label: 'Weniger empfehlenswert', short: 'In Maßen', cls: 'warn', icon: '!' },
  r: { label: 'Nicht empfehlenswert', short: 'Lieber nicht', cls: 'no', icon: '✕' },
};

// Wörter in der Eingabe, die auf ein Risiko hinweisen
const RISK_WORDS = [
  { re: /\broh(e|er|es|en|em)?\b|\bungegart|\bnicht durch/, text: 'Du hast „roh“ oder „nicht durchgegart“ geschrieben. Rohes Fleisch, roher Fisch und rohe Eier sind nicht empfehlenswert.' },
  { re: /rohmilch|vorzugsmilch/, text: 'Produkte aus Rohmilch oder Vorzugsmilch sind nicht empfehlenswert (Ausnahme: Hartkäse ohne Rinde).' },
  { re: /geraeuchert|raeucher/, text: 'Geräucherter Fisch ist nicht empfehlenswert.' },
];

function score(key, q) {
  if (key === q) return 100;
  if (key.startsWith(q)) return 80;
  if (key.split(' ').some(w => w.startsWith(q))) return 70;
  if (q.length >= 5 && key.includes(q)) return 55;
  if (q.includes(key) && key.length >= 4) return 50;
  return 0;
}

export function searchFoods(query, { onlyNutrients = false, limit = 6 } = {}) {
  const q = norm(query);
  if (!q) return [];
  const words = q.split(' ').filter(w => w.length >= 3);
  const res = [];
  for (const f of FOODS) {
    if (onlyNutrients && !f.nut) continue;
    let best = 0;
    for (const k of f.keys) {
      best = Math.max(best, score(k, q));
      for (const w of words) best = Math.max(best, score(k, w) - 15);
    }
    if (best > 0) res.push({ f, s: best });
  }
  res.sort((a, b) => b.s - a.s || a.f.n.length - b.f.n.length);
  return res.slice(0, limit).map(r => r.f);
}

export function riskHints(query) {
  const q = norm(query);
  return RISK_WORDS.filter(r => r.re.test(q)).map(r => r.text);
}

export function foodByName(name) {
  return FOODS.find(f => f.n === name);
}

// ---------- Nährstoffbedarf ----------
// DGE-Referenzwerte für Schwangere, Stand laut Verbraucherzentrale/DGE.
// Energie: Richtwert 1900 kcal (Frau, wenig Bewegung) plus Zuschlag ab dem 2. Drittel.
export function needs(profile, days) {
  const tri = trimester(days ?? 0);
  const w = profile.weightBefore || profile.weightStart || 65;
  return {
    kcal: 1900 + (tri === 2 ? 250 : tri === 3 ? 500 : 0),
    prot: Math.round(w * (tri === 1 ? 0.8 : tri === 2 ? 0.9 : 1.0)),
    fol: 550, fe: 27, jod: 230, ca: 1000, mg: 310, dha: 200, b12: 4.5, fib: 30,
    zn: tri === 1 ? 8.9 : 10.7, vc: tri === 1 ? 95 : 105, vd: 20,
  };
}

export function nutrientsOf(food, grams) {
  const out = {};
  NUTRIENTS.forEach((n, i) => { out[n.key] = food.nut ? food.nut[i] * grams / 100 : 0; });
  return out;
}

export function sumMeals(meals) {
  const tot = Object.fromEntries(NUTRIENTS.map(n => [n.key, 0]));
  for (const m of meals) {
    for (const it of m.items) {
      const f = foodByName(it.name);
      if (!f) continue;
      const v = nutrientsOf(f, it.g);
      for (const k in v) tot[k] += v[k];
    }
  }
  return tot;
}

export function addSupplements(tot, profile, nDays = 1) {
  const t = { ...tot };
  for (const sp of supplementsOf(profile)) {
    if (sp.key in t) t[sp.key] += (+sp.amount || 0) * nDays;
  }
  return t;
}

// Supplements: Liste aus den Einstellungen. Alte Felder jodTab/dhaTab werden übernommen.
export const SUPPLEMENT_NUTRIENTS = [
  { key: 'fol', name: 'Folsäure', unit: 'µg' },
  { key: 'jod', name: 'Jod', unit: 'µg' },
  { key: 'dha', name: 'Omega-3', unit: 'mg' },
  { key: 'zn', name: 'Zink', unit: 'mg' },
  { key: 'vc', name: 'Vitamin C', unit: 'mg' },
  { key: 'b12', name: 'Vitamin B12', unit: 'µg' },
  { key: 'vd', name: 'Vitamin D', unit: 'µg' },
  { key: 'mg', name: 'Magnesium', unit: 'mg' },
];
export function supplementsOf(profile) {
  if (Array.isArray(profile.supplements)) return profile.supplements;
  return [
    { key: 'jod', amount: profile.jodTab || 0 },
    { key: 'dha', amount: profile.dhaTab || 0 },
  ];
}

// Schwerpunkte je Drittel
export const FOCUS = {
  1: { keys: ['fol', 'jod', 'b12'], text: 'Im ersten Drittel entwickeln sich Nervensystem und Organe. Folat und Jod sind jetzt besonders wichtig. Folsäure-Tabletten (400 µg) bis mindestens Ende der 12. Woche.' },
  2: { keys: ['fe', 'jod', 'dha', 'ca'], text: 'Im zweiten Drittel wächst das Baby schnell. Eisen, Jod, Omega-3 und Calcium rücken in den Vordergrund. Der Energiebedarf steigt nur um etwa 250 kcal.' },
  3: { keys: ['fe', 'prot', 'dha', 'ca', 'mg'], text: 'Im letzten Drittel braucht das Baby viel Eiweiß, Eisen und Omega-3 für das Gehirn. Der Energiebedarf steigt um etwa 500 kcal.' },
};

// Lücken: Anteil des Bedarfs, der im Schnitt gedeckt ist
export function coverage(avg, need) {
  const c = {};
  for (const k in need) c[k] = need[k] ? avg[k] / need[k] : 1;
  return c;
}

// Gute Lebensmittel für bestimmte Nährstoffe (nur grün, im aktuellen Drittel)
export function bestFoodsFor(keys, tri, n = 6) {
  const idx = keys.map(k => NUTRIENTS.findIndex(x => x.key === k));
  const cands = FOODS.filter(f => f.nut && levelFor(f, tri) === 'g' && f.p >= 20);
  const ref = { kcal: 2000, prot: 60, fol: 550, fe: 27, jod: 230, ca: 1000, mg: 310, dha: 200, b12: 4.5, fib: 30, zn: 10.7, vc: 105, vd: 20 };
  const scored = cands.map(f => {
    let s = 0;
    idx.forEach((i, j) => { s += Math.min(1, f.nut[i] * f.p / 100 / ref[keys[j]]); });
    return { f, s };
  });
  scored.sort((a, b) => b.s - a.s);
  return scored.slice(0, n).map(x => x.f);
}

export function mealIdeasFor(keys, tri, n = 5) {
  const ref = { kcal: 2000, prot: 60, fol: 550, fe: 27, jod: 230, ca: 1000, mg: 310, dha: 200, b12: 4.5, fib: 30, zn: 10.7, vc: 105, vd: 20 };
  const list = MEAL_IDEAS.filter(m => m.items.every(([name]) => {
    const f = foodByName(name);
    return f && levelFor(f, tri) !== 'r';
  })).map(m => {
    const tot = sumMeals([{ items: m.items.map(([name, g]) => ({ name, g })) }]);
    let s = 0;
    keys.forEach(k => { s += Math.min(1, tot[k] / ref[k]); });
    return { ...m, tot, s };
  });
  list.sort((a, b) => b.s - a.s);
  return list.slice(0, n);
}

// ---------- Gewicht ----------
// Empfohlene Gesamtzunahme nach BMI vor der Schwangerschaft
export function gainRange(bmi) {
  if (bmi < 18.5) return [12.5, 18];
  if (bmi < 25) return [11.5, 16];
  if (bmi < 30) return [7, 11.5];
  return [5, 9];
}
export function bmiOf(profile) {
  if (!profile.height || !profile.weightBefore) return null;
  const m = profile.height / 100;
  return profile.weightBefore / (m * m);
}
// Korridor (min, max) Zunahme in kg bei Schwangerschaftswoche w
export function corridorAt(range, w) {
  const t1 = [0.5, 2];
  if (w <= 13) return [t1[0] * w / 13, t1[1] * w / 13];
  const f = Math.min(1, (w - 13) / 27);
  return [t1[0] + (range[0] - t1[0]) * f, t1[1] + (range[1] - t1[1]) * f];
}
