// HomeLedger charts: small SVG builders, no library. Every chart is drawn
// from the same numbers the tables show, so the picture and the figures agree.

import { money0 } from './store.js';

function polar(cx, cy, r, angleDeg) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

// A donut of spending by category. segments: [{label, value, color}].
export function donut(segments, size = 220) {
  const total = segments.reduce((s, x) => s + x.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const stroke = 26;
  let angle = 0;
  let arcs = '';
  for (const seg of segments) {
    if (seg.value <= 0 || total <= 0) continue;
    const frac = seg.value / total;
    const sweep = frac * 360;
    const [x1, y1] = polar(cx, cy, r, angle);
    const [x2, y2] = polar(cx, cy, r, angle + sweep);
    const large = sweep > 180 ? 1 : 0;
    // Leave a 1.5-degree gap between slices so each category reads apart.
    const gap = 1.5;
    const [gx1, gy1] = polar(cx, cy, r, angle + gap / 2);
    const [gx2, gy2] = polar(cx, cy, r, angle + sweep - gap / 2);
    arcs += `<path d="M ${gx1.toFixed(1)} ${gy1.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${gx2.toFixed(1)} ${gy2.toFixed(1)}" fill="none" stroke="${seg.color}" stroke-width="${stroke}" />`;
    angle += sweep;
  }
  const top = segments.slice().sort((a, b) => b.value - a.value)[0];
  return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category, ${money0(total)} in total" class="donut">
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#eee7d8" stroke-width="${stroke}" />
    ${arcs}
    <text x="${cx}" y="${cy - 6}" text-anchor="middle" class="donut-total">${money0(total)}</text>
    <text x="${cx}" y="${cy + 16}" text-anchor="middle" class="donut-label">spent in November</text>
    <text x="${cx}" y="${cy + 34}" text-anchor="middle" class="donut-label">top: ${top ? top.label : ''}</text>
  </svg>`;
}

// Vertical bars. bars: [{label, value, color?}], with a money scale.
export function bars(bars, height = 180) {
  const max = Math.max(...bars.map((b) => b.value), 1);
  const w = 560;
  const h = height;
  const padBottom = 26;
  const padTop = 26;
  const inner = h - padBottom - padTop;
  const gap = 10;
  const bw = (w - gap * (bars.length - 1)) / bars.length;
  let rects = '';
  let labels = '';
  bars.forEach((b, i) => {
    const bh = Math.max(2, (b.value / max) * inner);
    const x = i * (bw + gap);
    const y = padTop + inner - bh;
    rects += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="4" fill="${b.color || '#2e6b4f'}"><title>${b.label}: ${money0(b.value)}</title></rect>`;
    rects += `<text x="${(x + bw / 2).toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" class="bar-value">${money0(b.value)}</text>`;
    labels += `<text x="${(x + bw / 2).toFixed(1)}" y="${(h - 8).toFixed(1)}" text-anchor="middle" class="bar-label">${b.label}</text>`;
  });
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Bar chart" class="barchart" preserveAspectRatio="xMidYMid meet">${rects}${labels}</svg>`;
}

// A thin horizontal progress bar, 0-100+ percent. Over 100% turns red.
export function progressBar(percent, color = '#2e6b4f') {
  const clamped = Math.min(percent, 100);
  const over = percent > 100;
  return `<div class="bar" role="img" aria-label="${percent}% of budget used"><span style="width:${clamped}%;background:${over ? '#c0392b' : color}"></span></div>`;
}
