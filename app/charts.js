// HomeLedger charts: small SVG builders, no library. Every chart is drawn
// from the same numbers the tables show, so the picture and the figures agree.

import { money0 } from './store.js';

function pointOnCircle(cx, cy, r, angleDeg) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

// One donut slice as an SVG arc path, from `fromDeg` to `toDeg` around the
// circle. A small gap is left at each end so neighbouring slices read apart.
function slicePath(cx, cy, r, fromDeg, toDeg, gapDeg = 1.5) {
  const [gx1, gy1] = pointOnCircle(cx, cy, r, fromDeg + gapDeg / 2);
  const [gx2, gy2] = pointOnCircle(cx, cy, r, toDeg - gapDeg / 2);
  const large = toDeg - fromDeg > 180 ? 1 : 0;
  return `M ${gx1.toFixed(1)} ${gy1.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${gx2.toFixed(1)} ${gy2.toFixed(1)}`;
}

function fmt1(n) {
  return n.toFixed(1);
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
    const sweep = (seg.value / total) * 360;
    arcs += `<path d="${slicePath(cx, cy, r, angle, angle + sweep)}" fill="none" stroke="${seg.color}" stroke-width="${stroke}" />`;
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

// The geometry of one vertical bar chart: every bar gets the same width,
// the tallest value fills the inner height, and each bar keeps a minimum
// height of 2 so a tiny value still shows.
function barLayout(values, width, height, padTop, padBottom, gap) {
  const max = Math.max(...values, 1);
  const inner = height - padBottom - padTop;
  const bw = (width - gap * (values.length - 1)) / values.length;
  return values.map((v, i) => {
    const bh = Math.max(2, (v / max) * inner);
    const x = i * (bw + gap);
    return { x, y: padTop + inner - bh, w: bw, h: bh };
  });
}

// Vertical bars. bars: [{label, value, color?}], with a money scale.
export function bars(bars, height = 180) {
  const w = 560;
  const h = height;
  const padBottom = 26;
  const padTop = 26;
  const gap = 10;
  const layout = barLayout(bars.map((b) => b.value), w, h, padTop, padBottom, gap);
  let rects = '';
  let labels = '';
  bars.forEach((b, i) => {
    const g = layout[i];
    rects += `<rect x="${fmt1(g.x)}" y="${fmt1(g.y)}" width="${fmt1(g.w)}" height="${fmt1(g.h)}" rx="4" fill="${b.color || '#2e6b4f'}"><title>${b.label}: ${money0(b.value)}</title></rect>`;
    rects += `<text x="${fmt1(g.x + g.w / 2)}" y="${fmt1(g.y - 6)}" text-anchor="middle" class="bar-value">${money0(b.value)}</text>`;
    labels += `<text x="${fmt1(g.x + g.w / 2)}" y="${fmt1(h - 8)}" text-anchor="middle" class="bar-label">${b.label}</text>`;
  });
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Bar chart" class="barchart" preserveAspectRatio="xMidYMid meet">${rects}${labels}</svg>`;
}

// A thin horizontal progress bar, 0-100+ percent. Over 100% turns red.
export function progressBar(percent, color = '#2e6b4f') {
  const clamped = Math.min(percent, 100);
  const over = percent > 100;
  return `<div class="bar" role="img" aria-label="${percent}% of budget used"><span style="width:${clamped}%;background:${over ? '#c0392b' : color}"></span></div>`;
}
