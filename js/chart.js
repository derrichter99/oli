// Einfaches SVG-Liniendiagramm ohne Bibliothek
export function lineChart({ points, band, height = 240, compact = false, xLabel = '', yUnit = '', ariaLabel = '' }) {
  const W = 640, H = height * 2;
  const pad = { l: compact ? 56 : 72, r: 20, t: 20, b: compact ? 44 : 64 };
  const xs = points.map(p => p.x).concat(band ? band.map(b => b.x) : []);
  const ys = points.map(p => p.y).concat(band ? band.flatMap(b => [b.lo, b.hi]) : []);
  let x0 = Math.floor(Math.min(...xs)), x1 = Math.ceil(Math.max(...xs));
  if (x1 - x0 < 4) { x1 = x0 + 4; }
  let y0 = Math.floor(Math.min(...ys) - 1), y1 = Math.ceil(Math.max(...ys) + 1);
  if (y1 - y0 < 4) { y1 = y0 + 4; }
  const sx = x => pad.l + (x - x0) / (x1 - x0) * (W - pad.l - pad.r);
  const sy = y => H - pad.b - (y - y0) / (y1 - y0) * (H - pad.t - pad.b);
  const fs = compact ? 22 : 22;

  const ystep = niceStep((y1 - y0) / (compact ? 3 : 5));
  const xstep = niceStep((x1 - x0) / (compact ? 4 : 7));
  let grid = '';
  for (let y = Math.ceil(y0 / ystep) * ystep; y <= y1; y += ystep) {
    grid += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${sy(y)}" y2="${sy(y)}" class="grid"/>
      <text x="${pad.l - 10}" y="${sy(y) + 7}" text-anchor="end" font-size="${fs}" class="axis">${fmt(y)}</text>`;
  }
  for (let x = Math.ceil(x0 / xstep) * xstep; x <= x1; x += xstep) {
    grid += `<text x="${sx(x)}" y="${H - pad.b + 30}" text-anchor="middle" font-size="${fs}" class="axis">${fmt(x)}</text>`;
  }
  const labels = compact ? '' : `<text x="${W - pad.r}" y="${H - 8}" text-anchor="end" font-size="${fs}" class="axis">${xLabel}</text>
    <text x="14" y="${pad.t + 10}" font-size="${fs}" class="axis">${yUnit}</text>`;

  let bandSvg = '';
  if (band && band.length > 1) {
    const top = band.map(b => `${sx(b.x)},${sy(b.hi)}`).join(' ');
    const bot = band.slice().reverse().map(b => `${sx(b.x)},${sy(b.lo)}`).join(' ');
    bandSvg = `<polygon points="${top} ${bot}" class="band"/>`;
  }
  const line = points.length > 1 ? `<polyline points="${points.map(p => `${sx(p.x)},${sy(p.y)}`).join(' ')}" class="line"/>` : '';
  const dots = points.map((p, i) => `<circle cx="${sx(p.x)}" cy="${sy(p.y)}" r="${i === points.length - 1 ? 9 : 6}" class="pt"><title>SSW ${fmt(p.x, 1)}: ${fmt(p.y, 1)} ${yUnit}</title></circle>`).join('');
  const last = points[points.length - 1];
  const lastLbl = last ? `<text x="${Math.min(sx(last.x), W - pad.r - 60)}" y="${sy(last.y) - 18}" font-size="${fs + 2}" class="lbl">${fmt(last.y, 1)} ${yUnit}</text>` : '';

  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${ariaLabel}">
    ${grid}${bandSvg}${line}${dots}${lastLbl}${labels}
  </svg>`;
}

function niceStep(raw) {
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const m = raw / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
}
function fmt(v, d = 0) {
  return Number(v).toLocaleString('de-DE', { maximumFractionDigits: d });
}
