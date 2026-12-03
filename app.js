(() => {
'use strict';
const $ = (s, el = document) => el.querySelector(s);
const R = window.RECORDS, N = R.length, DIM = window.DIM || {};
const app = $('#app'), stage = $('#stage'), crate = $('#crate');
const A = p => /^https?:/.test(p) ? p : 'a/' + p;
/* Vimeo is blocked in some countries (Indonesia): probe once, and show those films as stills when it can't be reached */
let vimeoOK = null;
fetch('https://player.vimeo.com/api/player.js', { mode: 'no-cors', cache: 'no-store' }).then(() => { vimeoOK = true; }, () => { vimeoOK = false; document.querySelectorAll('[data-live^="v:"]').forEach(stillFilm); });
function stillFilm(el) {
  const f = el.querySelector('iframe'); if (f) f.remove(); el.classList.remove('live');
  if (!el.querySelector(':scope > img')) { const g = el.closest('.grid, .track'); el.remove(); if (g) tidy(g.closest('.zine') || document); return; }
  el.classList.add('still'); el.querySelectorAll('.snd, .fc').forEach(b => b.remove());
}
/* grids: a half-width tile left alone on its row becomes full width; empty chapters drop their media column */
function tidy(root) {
  root.querySelectorAll('.grid').forEach(g => {
    const kids = [...g.children]; let col = 0, prev = null;
    kids.forEach(k => { k.classList.remove('solo-h'); });
    kids.forEach(k => {
      const half = k.classList.contains('h');
      if (!half) { if (col === 1 && prev) prev.classList.add('solo-h'); col = 0; }
      else col = col === 0 ? 1 : 0;
      prev = k;
    });
    if (col === 1 && prev) prev.classList.add('solo-h');
    if (!g.children.length) { const ch = g.closest('.chap'); const m = g.closest('.chap-m'); if (m) m.remove(); if (ch) ch.classList.add('solo'); }
  });
  root.querySelectorAll('.slider').forEach(sl => {
    const n = sl.querySelectorAll('.track > *').length;
    if (!n) { const ch = sl.closest('.chap'); const m = sl.closest('.chap-m'); if (m) m.remove(); if (ch) ch.classList.add('solo'); }
    else { sl.classList.toggle('one', n === 1); const c = sl.querySelector('.sc'); if (c) c.textContent = '1 / ' + n; }
  });
}
const dim = p => DIM[p] || (p.endsWith('.jpg') && DIM[p.replace('.jpg', '.mp4')]) || null;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
/* =============================================================== OBI (Japanese LP strip) */
const obiHTML = (r, i) => { const o = r.obi; if (!o) return '';
  const tl = [...o.t].length, al = [...o.a].length, H = o.st === 'sticker' ? 58 : 64, cap = o.lat ? 10.5 : 9.6;
  const pos = `--ox:${o.x || 0}cqw;--or:${o.r || 0}deg`, lg = `<div class="ob-lg"><i style="--m:url(a/ob/lg-${o.lg}.png)"></i></div>`;
  const top = `<div class="ob-top"><span>GWR-${String(i + 1).padStart(3, '0')}</span><span>¥${o.y}</span></div>`;
  const ft = `<div class="ob-ft"><b class="ob-gw">GW RECORDS</b><span class="ob-g">${o.g}</span></div>`;
  if (o.fill) { // poster belt: worn type stretched down the whole strip
    const ts = o.st === 'panel' ? 10.6 : 12.2;
    return `<div class="obi fill st-${o.st}" data-r="${i}" style="--oc:${o.c};--ok:${o.k};--ts:${ts}cqw;${pos}" aria-hidden="true">${top}
    <div class="ob-main"><p class="ob-d${o.jp ? ' jp' : ''}"><span class="ob-a">${o.a}</span><span class="ob-dt">${esc(o.d)}</span></p>
      <div class="ob-pn"><b class="ob-t${o.lat ? ' lat' : ''}">${o.t}</b></div></div>${lg}${ft}</div>`; }
  const W = (o.st === 'film' ? 7.4 : 10.6) - (o.st === 'panel' ? 1.8 : 0);
  let as = Math.min(3.3, 20 / al), ts = Math.min(cap, W, (H - 9 - al * as) / tl), two = ts < 6.4;
  if (two) { as = Math.min(2.6, (H - 6) / al); ts = Math.min(cap, (H - 6) / tl, W + 2.4 - (o.st === 'panel' ? .9 : 1) - as); }
  const A_ = `<span class="ob-a">${o.a}</span>`, out = two && o.st === 'panel';
  return `<div class="obi st-${o.st}" style="--oc:${o.c};--ok:${o.k};--ts:${ts.toFixed(2)}cqw;--as:${as.toFixed(2)}cqw;${pos}" aria-hidden="true">${top}${lg}
    <div class="ob-main">
      ${two ? (out ? `<div class="ob-ax">${A_}</div>` : '') : `<ul class="ob-tr">${o.tr.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`}
      <div class="ob-pn${two ? ' two' : ''}"><b class="ob-t${o.lat ? ' lat' : ''}">${o.t}</b>${out ? '' : '<i class="ob-sl"></i>' + A_}</div>
      <p class="ob-d${o.jp ? ' jp' : ''}">${esc(o.d)}</p>
    </div>${ft}
  </div>`; };
/* stretch a poster belt's title to the full length of the strip; one ratio per record, shared by all its copies */
const fitObis = () => { const K = {};
  document.querySelectorAll('.obi.fill').forEach(ob => { if (K[ob.dataset.r] || !ob.offsetHeight) return;
    const pn = ob.querySelector('.ob-pn'), t = ob.querySelector('.ob-t'), cs = getComputedStyle(pn);
    const room = pn.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom), nat = t.offsetHeight;
    if (room > 0 && nat > 0) K[ob.dataset.r] = Math.max(.6, Math.min(2.4, room / nat)); });
  document.querySelectorAll('.obi.fill').forEach(ob => { const k = K[ob.dataset.r]; if (k) ob.querySelector('.ob-t').style.setProperty('--sy', k.toFixed(3)); }); };
setTimeout(() => { if (document.fonts) document.fonts.ready.then(() => { fitObis(); setTimeout(fitObis, 1200); }); else fitObis(); }, 0);
addEventListener('resize', () => { clearTimeout(fitObis._t); fitObis._t = setTimeout(fitObis, 300); });
const artOf = r => r.obi ? r.obi.art : r.cover;

// flat list of every case, for prev / next
const FLAT = []; R.forEach((r, ri) => r.cases.forEach((c, ci) => FLAT.push({ ri, ci })));
const lum = hex => { const n = parseInt(hex.slice(1), 16); return (.299 * (n >> 16) + .587 * (n >> 8 & 255) + .114 * (n & 255)) / 255; };
const onCol = hex => lum(hex) > .55 ? '#141413' : '#F4F0E7';
let store = {}; try { store = JSON.parse(localStorage.getItem('gw') || '{}'); } catch (_) {}
const save = () => { try { localStorage.setItem('gw', JSON.stringify(store)); } catch (_) {} };

/* =============================================================== CRATE */
const sleeves = R.map((r, i) => {
  const el = document.createElement('div');
  el.className = 'sl'; el.dataset.i = i;
  el.style.cssText = `--c:${r.color};--sp:${r.spine};--on:${r.on}`;
  const tracks = r.cases.map((c, j) => `<li><button data-case="${i}.${j}"><i>${c.vol || 'A' + (j + 1)}</i><b>${esc(c.title)}</b></button></li>`).join('');
  el.innerHTML = `<div class="flip">
    <div class="face front"><img src="${artOf(r)}" alt="" draggable="false" ${i > 2 ? 'loading="lazy"' : ''}>${obiHTML(r, i)}<div class="spine"><b>${esc(r.brand)}</b></div><i class="shade"></i></div><i class="edge l${r.obi ? ' ob' : ''}" ${r.obi ? `style="--oc:${r.obi.c};--ok:${r.obi.k}"` : ''}><b>${r.obi ? r.obi.t : esc(r.brand)}</b></i><i class="edge r"><b>${esc(r.brand)}</b></i><i class="edge t"><b>${esc(r.brand)}</b></i>
    <div class="face back"><div class="bh"><span>Side A</span><span>${r.cases.length > 1 ? r.cases.length + ' volumes' : ''}</span></div>
      <h4>${esc(r.brand)}</h4><ol>${tracks}</ol>
      <div class="bf"><span>${esc(r.role)}<br>${esc(r.sub)}</span><button data-case="${i}.0">Open →</button></div></div>
  </div>`;
  stage.appendChild(el);
  return el;
});
stage.insertAdjacentHTML('beforeend', '<i class="floor"></i>');

/* =============================================================== WALL (desktop) */
const wallMQ = matchMedia('(min-width: 900px) and (min-height: 600px)');
const recs = [];
(() => {
  const rows = N > 4 ? [R.slice(0, Math.ceil(N / 2)), R.slice(Math.ceil(N / 2))] : [R];
  let i = 0;
  $('#shelves').innerHTML = rows.map(row => `<div class="shelf">${row.map(r => { const k = i++; const c = r.cases[0];
    return `<button class="rec" data-i="${k}" style="--c:${r.color}" aria-label="Open ${esc(r.brand)}: ${esc(c.title)}"><span class="cov"><img src="${artOf(r)}" alt="" loading="${k < 4 ? 'eager' : 'lazy'}" decoding="async">${obiHTML(r, k)}</span><span class="tag"><span>${esc(r.brand)}</span><span>${r.cases.length > 1 ? r.cases.length + ' vols' : ''}</span></span></button>`; }).join('')}</div>`).join('');
  document.querySelectorAll('.rec').forEach(b => recs[+b.dataset.i] = b);
  const np = $('#npT');
  $('#shelves').addEventListener('pointerover', e => { const b = e.target.closest('.rec'); if (!b) return; const r = R[+b.dataset.i]; app.style.setProperty('--acc', r.color); np.textContent = `${r.brand} · ${r.cases.map(c => c.title).join(' / ')}`; });
  $('#shelves').addEventListener('click', e => { const b = e.target.closest('.rec'); if (!b) return; openCase(+b.dataset.i, 0, b); });
})();

let pos = 0, target = 0, raf = 0, cur = -1, flipped = -1;
const wrap = d => ((d + N / 2) % N + N) % N - N / 2;
const S = () => stage.offsetWidth || 300;
const tabMQ = matchMedia('(min-width: 600px)');
const isTab = () => tabMQ.matches && !wallMQ.matches;
const syncMode = () => app.classList.toggle('fan', isTab());
syncMode(); tabMQ.addEventListener('change', () => { syncMode(); render(); }); wallMQ.addEventListener('change', () => { syncMode(); render(); });
/* tilt: the phone's gyroscope (or the pointer) leans the whole rack */
let tilt = { x: 0, y: 0, tx: 0, ty: 0, base: null, on: false };
function tiltTick() {
  tilt.x += (tilt.tx - tilt.x) * .08; tilt.y += (tilt.ty - tilt.y) * .08;
  if (app.classList.contains('fan')) stage.style.setProperty('--tilt', `rotateX(${(-8 + tilt.y).toFixed(2)}deg) rotateY(${tilt.x.toFixed(2)}deg)`);
  else if (!wallMQ.matches) stage.style.setProperty('--tilt', `rotateX(${(11 + tilt.y * .9).toFixed(2)}deg) rotateY(${(tilt.x * .8).toFixed(2)}deg)`);
  requestAnimationFrame(tiltTick);
}
requestAnimationFrame(tiltTick);
function onOrient(e) {
  if (e.beta == null) return; tilt.on = true;
  const ang = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
  let lr = e.gamma, fb = e.beta;                              // portrait
  if (ang === 90) { lr = e.beta; fb = -e.gamma; } else if (ang === -90 || ang === 270) { lr = -e.beta; fb = e.gamma; }
  if (!tilt.base) tilt.base = { lr, fb };
  tilt.base.lr += (lr - tilt.base.lr) * .004; tilt.base.fb += (fb - tilt.base.fb) * .004;   // slowly re-centre on how it's held
  tilt.tx = Math.max(-16, Math.min(16, (lr - tilt.base.lr) * .9));
  tilt.ty = Math.max(-10, Math.min(10, -(fb - tilt.base.fb) * .5));
}
const tiltBtn = $('#tiltBtn'), D = window.DeviceOrientationEvent, needsAsk = !!(D && typeof D.requestPermission === 'function');
const touchy = matchMedia('(pointer: coarse)').matches;
function gyroOn() { addEventListener('deviceorientation', onOrient); }
if (D && touchy) {
  if (needsAsk) { tiltBtn.hidden = false; }                       // iPhone / iPad: needs a tap and a yes
  else gyroOn();                                                   // Android: just works
}
tiltBtn.addEventListener('click', () => {
  if (tilt.on) { removeEventListener('deviceorientation', onOrient); tilt.on = false; tilt.tx = tilt.ty = 0; tilt.base = null; tiltBtn.classList.remove('on'); tiltBtn.querySelector('span').textContent = 'Tilt'; return; }
  D.requestPermission().then(r => {
    if (r === 'granted') { gyroOn(); tiltBtn.classList.add('on'); tiltBtn.querySelector('span').textContent = 'Tilt on'; }
    else { tiltBtn.querySelector('span').textContent = 'Motion blocked'; tiltBtn.title = 'Allow Motion & Orientation Access in your browser settings'; }
  }).catch(() => { tiltBtn.querySelector('span').textContent = 'Motion blocked'; });
});
addEventListener('pointermove', e => { if (tilt.on || !isTab() || e.pointerType === 'touch') return; tilt.tx = (e.clientX / innerWidth - .5) * 14; tilt.ty = -(e.clientY / innerHeight - .5) * 10; });
function render() {
  const s = S(), gap = s * .085, depth = s * .2;
  if (isTab()) {
    // records stand on edge in a curved rack. Passing the middle, each one turns to face you;
    // either side they fan open towards the centre, closer to you at the ends.
    const ease = t => t * t * (3 - 2 * t);
    for (let i = 0; i < N; i++) {
      const el = sleeves[i], d = wrap(i - pos), ad = Math.abs(d), sg = Math.sign(d) || 1, near = Math.min(1, ad / .6);
      const ang = ad < .6 ? 78 * ease(near) : Math.max(56, 78 - (ad - .6) * 6.5);
      const x = ad < .6 ? near * s * .64 : s * .64 + (ad - .6) * s * .17;
      const z = ad < .6 ? s * .24 * (1 - ease(near)) : (ad - .6) * (ad - .6) * s * .06;
      el.style.transform = `translate3d(${sg * x}px,0,${z}px) rotateY(${-sg * ang}deg)`;
      el.style.zIndex = 200 - Math.round(ad * 20);
      const op = ad > 3.7 ? Math.max(0, 1 - (ad - 3.7) * 3) : 1;
      el.style.opacity = op; el.style.visibility = op <= .01 ? 'hidden' : 'visible';
      el.style.setProperty('--sh', (ad < .6 ? .5 * near : .22 + (ad - .6) * .04).toFixed(3)); el.style.setProperty('--spo', '0');
    }
    const c = ((Math.round(pos) % N) + N) % N;
    if (c !== cur) { cur = c; onCurrent(c); }
    return;
  }
  for (let i = 0; i < N; i++) {
    const el = sleeves[i], d = wrap(i - pos);
    let tf, z = 100 - Math.round(d * 10), op = 1, sh = 0, spo = 0;
    if (d >= 0) {                       // standing in the crate, leaning back a touch
      const dd = Math.min(d, 5), e = Math.min(d, 1);
      tf = `translate3d(0,${-dd * s * .075}px,${-dd * s * .08}px) rotateX(${3 + e * 2}deg)`;
      sh = Math.min(.62, d * .15);
      if (d > 3.6) op = Math.max(0, 1 - (d - 3.6) * 1.6);
    } else {                            // pulled forward: tips towards you on its bottom edge
      const t = Math.min(1, -d), e = t * t * (3 - 2 * t);
      tf = `translate3d(0,${e * s * .1}px,${e * s * .34}px) rotateX(${4 - e * 78}deg)`;
      op = t < .55 ? 1 : Math.max(0, 1 - (t - .55) * 2.4);
    }
    el.style.transform = tf; el.style.zIndex = z; el.style.opacity = op;
    el.style.setProperty('--sh', sh.toFixed(3)); el.style.setProperty('--spo', spo.toFixed(2));
    el.style.visibility = op <= 0.01 ? 'hidden' : 'visible';
  }
  const c = ((Math.round(pos) % N) + N) % N;
  if (c !== cur) { cur = c; onCurrent(c); }
}
function tick() {
  raf = 0; pos += (target - pos) * .2;
  if (Math.abs(target - pos) < .002) { pos = target; render(); const m = Math.round(pos / N) * N; pos -= m; target -= m; return; }
  render(); raf = requestAnimationFrame(tick);
}
const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
function goTo(i) { unflip(); const c = Math.round(pos); target = c + wrap(i - c); kick(); }
function step(n) { unflip(); target = Math.round(target) + n; kick(); }
function onCurrent(i) {
  const r = R[i]; if (window.__radio && cs.hidden) window.__radio.tune(i); if (window.__setAmb && !wallMQ.matches) window.__setAmb(i);
  $('#nowK').textContent = r.role;
  $('#nowName').textContent = r.brand; $('#nowSub').textContent = r.sub;
  const now = $('#now'); now.classList.remove('sw'); void now.offsetWidth; now.classList.add('sw');
  $('#cntA').textContent = r.no; $('#cntB').textContent = String(N).padStart(2, '0');
  if (window.__neon) window.__neon();
  app.style.setProperty('--acc', r.color);
}

/* flip (back cover) */
function setFlip(i, on) {
  sleeves.forEach((el, k) => el.classList.toggle('flipped', on && k === i));
  flipped = on ? i : -1;
  $('#hintT').textContent = isTab() ? (on ? 'Swipe up again for the cover' : 'Swipe up for the back cover') : on ? 'Swipe again for the cover' : 'Swipe the record for the back cover';
  if (on && !store.flipped) { store.flipped = 1; save(); }
}
const unflip = () => { if (flipped >= 0) setFlip(flipped, false); };

/* gestures: vertical = dig, horizontal on the front record = turn it over, tap = open */
let g = null;
crate.addEventListener('pointerdown', e => {
  if (e.button) return;
  g = { id: e.pointerId, x: e.clientX, y: e.clientY, pos, axis: null, t: performance.now() };
  try { crate.setPointerCapture(e.pointerId); } catch (_) {}
});
crate.addEventListener('pointermove', e => {
  if (!g || e.pointerId !== g.id) return;
  const dx = e.clientX - g.x, dy = e.clientY - g.y;
  if (!g.axis) { if (Math.hypot(dx, dy) < 8) return; g.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; if (isTab()) g.axis = g.axis === 'x' ? 'tx' : 'ty'; if (g.axis === 'y' || g.axis === 'tx') unflip(); }
  if (g.axis === 'tx') { pos = g.pos - dx / (S() * .42); target = pos; render(); return; }
  if (g.axis === 'ty') return;
  if (g.axis === 'y') { pos = g.pos + dy / (S() * .9); target = pos; render(); }
  else {
    const el = sleeves[cur]; el.classList.add('dragging');
    const base = flipped === cur ? 180 : 0, a = Math.max(-180, Math.min(180, dx / S() * 200));
    $('.flip', el).style.transform = `rotateY(${base + a}deg)`; g.a = a;
  }
});
function end(e) {
  if (!g || e.pointerId !== g.id) return;
  const p = g; g = null;
  if (p.axis === 'tx') {
    const v = -(e.clientX - p.x) / Math.max(1, performance.now() - p.t);
    target = Math.round(pos + (Math.abs(v) > .5 ? Math.sign(v) * .5 : 0)); kick(); return;
  }
  if (p.axis === 'ty') { if (Math.abs(e.clientY - p.y) > 50) setFlip(cur, flipped !== cur); return; }
  if (p.axis === 'y') {
    target = Math.round(pos + (Math.abs(v) > .5 ? Math.sign(v) * .5 : 0)); kick(); return;
  }
  if (p.axis === 'x') {
    const el = sleeves[cur]; el.classList.remove('dragging'); $('.flip', el).style.transform = '';
    const turn = Math.abs(p.a || 0) > 50;
    setFlip(cur, turn ? flipped !== cur : flipped === cur); return;
  }
  // tap
  const hit = document.elementFromPoint(e.clientX, e.clientY);
  const cb = hit && hit.closest('[data-case]');
  if (cb) { const [ri, ci] = cb.dataset.case.split('.').map(Number); return openCase(ri, ci, sleeves[ri]); }
  const sl = hit && hit.closest('.sl');
  if (!sl) return;
  const i = +sl.dataset.i;
  if (i !== cur) return goTo(i);
  if (flipped === cur) return setFlip(cur, false);
  openCase(i, 0, sl);
}
crate.addEventListener('pointerup', end);
crate.addEventListener('pointercancel', e => { if (g) { g = null; target = Math.round(pos); kick(); } });
let wAcc = 0, wT = 0;
crate.addEventListener('wheel', e => { e.preventDefault(); wAcc += isTab() ? (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) : e.deltaY; const t = performance.now();
  if (Math.abs(wAcc) > 50 && t - wT > 160) { step(wAcc > 0 ? 1 : -1); wAcc = 0; wT = t; } }, { passive: false });

$('#hint').onclick = () => setFlip(cur, flipped !== cur);

/* =============================================================== CASE */
const cs = $('#case'), zine = $('#zine'), scroller = $('#cscroll');
let open = null; // {ri, ci}

function media(m, k) {
  const span = m.span === 'h' ? 'h' : 'f';
  if (m.t === 'img') {
    const d = dim(m.s) || [4, 3];
    return `<figure class="m img ${span}" data-zoom="${A(m.s)}"><img src="${A(m.s)}" width="${d[0]}" height="${d[1]}" alt="" loading="lazy" decoding="async">${m.cap ? `<figcaption class="m-cap">${esc(m.cap)}</figcaption>` : ''}</figure>`;
  }
  if (m.t === 'loop') {
    const d = (m.w ? [m.w, m.h] : dim(m.s)) || [16, 9], remote = /^https?:/.test(m.s), poster = remote ? '' : `poster="${A(m.s.replace('.mp4', '.jpg'))}"`;
    return `<figure class="m loop ${span}"><video muted loop playsinline preload="none" ${poster} data-src="${A(m.s)}" width="${d[0]}" height="${d[1]}" style="aspect-ratio:${d[0]}/${d[1]}"></video>${m.cap ? `<figcaption class="m-cap">${esc(m.cap)}</figcaption>` : ''}</figure>`;
  }
  if (m.t === 'film') return filmTile(m, span);
  if (m.t === 'member') return `<div class="member"><div class="mh"><div><div>Panté Member</div><div class="nm">Komang Mariani</div></div><svg viewBox="0 0 182 62"><use href="#pante-logo"/></svg></div>
    <div class="st"><i class="y">03</i><i class="y">10</i><i class="y">17</i><i class="y">21</i><i>90′</i></div>
    <div class="mh"><div class="tiers"><span>Routine · 4</span><span>Ritual · 6</span><span>Royale · 10</span></div><span>No. PT-0021 · VIP</span></div></div>`;
  return '';
}
function filmKey(m) { return m.y ? 'y:' + m.y + (m.start ? ':' + m.start : '') : 'v:' + m.v; }
const SPK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path class="w1" d="M16 9.5a3.5 3.5 0 0 1 0 5"/><path class="w2" d="M18.5 7a7 7 0 0 1 0 10"/><path class="x" d="M16 9l5 6M21 9l-5 6"/></svg>';
const PP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="pa" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/><path class="pl" d="M8 5.5v13l11-6.5z"/></svg>';
const FS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="in" d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/><path class="out" d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
function filmTile(m, span, cine) {
  const src = m.poster ? A(m.poster) : m.y ? `https://i.ytimg.com/vi/${m.y}/maxresdefault.jpg` : '';
  const poster = src ? `<img src="${src}" alt="" loading="lazy" decoding="async"${m.y && !m.poster ? ` onerror="this.onerror=null;this.src='https://i.ytimg.com/vi/${m.y}/hqdefault.jpg'"` : ''}>` : '';
  return `<div class="m film ${span || 'f'}${cine ? ' cine' : ''}" data-live="${filmKey(m)}">${poster}${m.cap ? `<span class="m-cap">${esc(m.cap)}</span>` : ''}<div class="fc"><i class="fc-tap"></i><i class="fc-fl" aria-hidden="true"></i>
    <div class="fc-row"><button class="fc-pp" type="button" aria-label="Pause">${PP}</button><div class="fc-bar" role="slider" aria-label="Seek" aria-valuemin="0" aria-valuemax="100" tabindex="0"><i class="fc-buf"></i><i class="fc-now"></i></div><span class="fc-t">0:00</span>
    <button class="snd" type="button" aria-pressed="false" aria-label="Turn sound on for ${esc(m.cap || 'this film')}">${SPK}<span>Sound on</span></button><button class="fc-fs" type="button" aria-label="Full screen">${FS}</button></div></div></div>`;
}
const embedURL = (key, sound) => {
  const [k, id, st] = key.split(':');
  if (k === 'y') return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=${sound ? 0 : 1}&loop=1&playlist=${id}&controls=0&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3&cc_load_policy=0&disablekb=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}${st ? '&start=' + st : ''}`;
  return `https://player.vimeo.com/video/${id}?autoplay=1&loop=1&muted=${sound ? 0 : 1}&controls=0&title=0&byline=0&portrait=0&dnt=1&playsinline=1`;
};
function caseHTML(ri, ci) {
  const r = R[ri], c = r.cases[ci]; let n = 0; const N_ = () => `style="--n:${n++}"`;
  const vols = r.cases.length > 1 ? `<div class="vols" ${N_()}>${r.cases.map((x, j) => `<button data-case="${ri}.${j}" class="${j === ci ? 'on' : ''}">${x.key && x.key.t === 'img' ? `<img src="${A(x.key.s)}" alt="">` : ''}${esc(x.title)}</button>`).join('')}</div>` : '';
  const filmbar = c.film ? `<div ${N_()}>${filmTile(c.film, 'f', true)}</div>` : '';
  const meta = `<dl class="meta ${c.meta.length === 3 ? 'n3' : ''}" ${N_()}>${c.meta.map(([k, v], j) => `<div class="${j === 0 && c.meta.length === 3 ? 'w' : ''}"><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
  const brief = `<div class="brief ${c.insight ? 'n3' : ''}" ${N_()}>
      <div class="card"><span class="ch-k">Challenge</span><p class="big">${esc(c.challenge)}</p></div>
      ${c.insight ? `<div class="card"><span class="ch-k">Insight</span><p class="big">${esc(c.insight)}</p></div>` : ''}
      <div class="card idea"><span class="ch-k">The idea</span><p class="big">${esc(c.idea)}</p></div></div>`;
  const chaps = c.chapters.map(ch => {
    if (ch.quote) return `<section class="chap solo" ${N_()}><div class="chap-t quote" style="grid-column:1/-1"><p>“${esc(ch.quote[0])}”</p><cite>${esc(ch.quote[1])}</cite></div></section>`;
    if (ch.credits) return `<section class="chap" ${N_()}><div class="chap-t"><span class="ch-k">${ch.k}</span></div><div class="chap-m"><dl class="credits">${ch.credits.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></div></section>`;
    const txt = `<div class="chap-t"><span class="ch-k">${esc(ch.k)}</span>${ch.h ? `<h3>${esc(ch.h)}</h3>` : ''}${ch.p ? `<p>${esc(ch.p)}</p>` : ''}${ch.chips ? `<ul class="chips">${ch.chips.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${ch.link ? `<a class="lk" href="${ch.link[1]}" target="_blank" rel="noopener">${ch.link[0]} ↗</a>` : ''}</div>`;
    const stats = ch.stats ? `<div class="stats n${ch.stats.length}">${ch.stats.map(([b, s]) => `<div><b>${b}</b><span>${esc(s)}</span></div>`).join('')}</div>` : '';
    if (ch.slide && ch.m) {
      const n = ch.m.length;
      return `<section class="chap" ${N_()}>${txt}<div class="chap-m"><div class="slider"><div class="track">${ch.m.map(m => media({ ...m, span: 'f' })).join('')}</div>
        <div class="snav"><button class="sp" type="button" aria-label="Previous">←</button><span class="sc">1 / ${n}</span><button class="sn" type="button" aria-label="Next">→</button></div></div></div></section>`;
    }
    const ms = (ch.m || []).map(media).join('');
    if (!ms && !stats) return `<section class="chap solo" ${N_()}>${txt}</section>`;
    return `<section class="chap" ${N_()}>${txt}<div class="chap-m">${stats}${ms ? `<div class="grid">${ms}</div>` : ''}</div></section>`;
  }).join('');
  const fi = FLAT.findIndex(f => f.ri === ri && f.ci === ci), nx = FLAT[(fi + 1) % FLAT.length], nr = R[nx.ri], nc = nr.cases[nx.ci];
  const order = []; for (let k = 1; k < FLAT.length; k++) order.push(FLAT[(fi + k) % FLAT.length]);
  const art = f => { const rr = R[f.ri], cc = rr.cases[f.ci]; return f.ci > 0 && cc.key && cc.key.t === 'img' ? A(cc.key.s) : rr.cover; };
  const next = `<section class="upnext" style="--ncol:${nr.color};--non:${onCol(nr.color)}" ${N_()}>
    <div class="un-in"><span class="un-k">End of ${esc(c.title)} · Up next</span>
    <button class="un-lead" data-case="${nx.ri}.${nx.ci}"><img src="${art(nx)}" alt=""><span><small>${esc(nr.brand)}</small><b>${esc(nc.title)}</b><em>Play next →</em></span></button>
    <div class="un-crate" role="list">${order.slice(1).map(f => { const rr = R[f.ri], cc = rr.cases[f.ci]; return `<button role="listitem" data-case="${f.ri}.${f.ci}" style="--c:${rr.color}"><img src="${art(f)}" alt="" loading="lazy"><span>${esc(rr.brand)}<br><i>${esc(cc.title)}</i></span></button>`; }).join('')}</div></div></section>`;
  return `${vols}<header class="head"><div class="hd-logo" ${N_()}>${c.logo}</div><h1 class="hd-title" ${N_()}>${esc(c.title)}</h1><p class="hd-sub" ${N_()}>${esc(c.sub)}</p></header>
    ${c.key ? `<div class="key" ${N_()}>${media(c.key)}</div>` : ''}${filmbar}${meta}${brief}${chaps}${next}`;
}
function paint(ri, ci) {
  const r = R[ri], c = r.cases[ci], t = c.theme;
  open = { ri, ci };
  cs.style.setProperty('--cbg', t.bg); cs.style.setProperty('--cfg', t.fg); cs.style.setProperty('--ccard', t.card);
  cs.style.setProperty('--cacc', t.acc); cs.style.setProperty('--cacc-on', onCol(t.acc));
  document.querySelector('meta[name=theme-color]').content = t.bg;
  const strip = $('#cthumbs');
  strip.innerHTML = R.map((x, k) => `<button data-case="${k}.0" class="${k === ri ? 'on' : ''}" aria-label="${esc(x.brand)}" ${k === ri ? 'aria-current="page"' : ''}><img src="${x.cover}" alt=""><span>${esc(x.brand)}</span></button>`).join('');
  requestAnimationFrame(() => { const on = $('button.on', strip); if (on) strip.scrollTo({ left: on.offsetLeft - strip.clientWidth / 2 + on.offsetWidth / 2, behavior: 'smooth' }); });
  zine.innerHTML = caseHTML(ri, ci);
  tidy(zine);
  if (window.__neon) window.__neon();
  radio.tune(ri);
  scroller.scrollTop = 0;
  watchLoops();
  location.hash = c.id;
}
function clipTo(rect, rad) {
  const W = innerWidth, H = innerHeight;
  cs.style.setProperty('--ct', Math.max(0, rect.top) + 'px'); cs.style.setProperty('--cr', Math.max(0, W - rect.right) + 'px');
  cs.style.setProperty('--cb', Math.max(0, H - rect.bottom) + 'px'); cs.style.setProperty('--cl', Math.max(0, rect.left) + 'px');
  cs.style.setProperty('--crad', rad + 'px');
}
function openCase(ri, ci, fromEl) {
  closeOverlays();
  if (!cs.hidden && open) { // already open: swap content with a quick fade
    cs.classList.add('out'); zine.style.opacity = 0;
    setTimeout(() => { paint(ri, ci); zine.style.opacity = ''; cs.classList.remove('out'); }, 180);
    syncCrate(ri); return;
  }
  paint(ri, ci); syncCrate(ri);
  const fe = fromEl && (fromEl.querySelector('.front, .cov') || fromEl); const from = fe ? fe.getBoundingClientRect() : { top: innerHeight * .4, bottom: innerHeight * .6, left: innerWidth * .3, right: innerWidth * .7 };
  cs.classList.add('instant'); clipTo(from, 4); cs.hidden = false;
  void cs.offsetWidth; cs.classList.remove('instant');
  clipTo({ top: 0, left: 0, right: innerWidth, bottom: innerHeight }, 0);
  setPill('crate', true); app.dataset.view = 'case';
}
function closeCase() {
  if (cs.hidden) return;
  const ri = open ? open.ri : cur; const tgt = wallMQ.matches ? $('.cov', recs[ri]) : $('.front', sleeves[ri]);
  clipTo(tgt.getBoundingClientRect(), 4);
  pauseLoops(); app.dataset.view = 'crate'; radio.duck(false); radio.tune(cur);
  setTimeout(() => { cs.hidden = true; zine.innerHTML = ''; open = null; history.replaceState(null, '', location.pathname); document.querySelector('meta[name=theme-color]').content = '#0F0E0D'; }, 640);
}
function syncCrate(ri) { unflip(); if (cur !== ri) { pos = target = ri; render(); } }
function stepCase(n) {
  if (!open) return;
  const fi = FLAT.findIndex(f => f.ri === open.ri && f.ci === open.ci), f = FLAT[(fi + n + FLAT.length) % FLAT.length];
  openCase(f.ri, f.ci);
}


/* sliders: keep the counter in step */
zine.addEventListener('scroll', e => { const tr = e.target; if (!tr.classList || !tr.classList.contains('track')) return; const n = tr.children.length, k = Math.round(tr.scrollLeft / tr.clientWidth) + 1; const c = tr.parentNode.querySelector('.sc'); if (c) c.textContent = `${Math.min(n, k)} / ${n}`; }, true);
/* loops play only while on screen */
let io, fio;
function watchLoops() {
  io && io.disconnect();
  io = new IntersectionObserver(es => es.forEach(en => {
    const v = en.target;
    if (en.isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause();
  }), { root: scroller, rootMargin: '200px 0px' });
  zine.querySelectorAll('video[data-src]').forEach(v => io.observe(v));
  fio && fio.disconnect();
  fio = new IntersectionObserver(es => es.forEach(en => {
    const el = en.target; let f = el.querySelector('iframe');
    if (en.isIntersecting) { if (blocked || f || el.classList.contains('still')) return; if (vimeoOK === false && el.dataset.live[0] === 'v') return stillFilm(el); mountFilm(el, false); }
    else if (f) { const had = el.classList.contains('sound'); f.remove(); el.classList.remove('live', 'sound'); soundUI(el, false); if (had) radio.duck(!!zine.querySelector('.m.film.sound')); }
  }), { root: scroller, rootMargin: '150px 0px' });
  zine.querySelectorAll('[data-live]').forEach(el => { if (vimeoOK === false && el.dataset.live[0] === 'v') stillFilm(el); fio.observe(el); });
}
const pauseLoops = () => zine.querySelectorAll('video').forEach(v => v.pause());
function mountFilm(el, sound) {
  let f = el.querySelector('iframe'); if (f) f.remove();
  f = document.createElement('iframe'); f.src = embedURL(el.dataset.live, sound); f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.title = 'Film'; f.tabIndex = -1;
  f.onload = () => { listen(f); setTimeout(() => { el.classList.add('live'); if (el.classList.contains('sound')) ytCmd(f, true); if (el.classList.contains('paused')) cmd(el, 'pause'); }, 600); };
  el.appendChild(f); return f;
}
const ytPost = (f, func, args = []) => { try { f.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args }), '*'); } catch (_) {} };
function ytCmd(f, on) { if (on) { ytPost(f, 'unMute'); ytPost(f, 'setVolume', [100]); ytPost(f, 'playVideo'); } else ytPost(f, 'mute'); ytPost(f, 'unloadModule', ['captions']); ytPost(f, 'unloadModule', ['cc']); }
function soundUI(el, on) { const b = el.querySelector('.snd'); if (!b) return; b.setAttribute('aria-pressed', on); b.querySelector('span').textContent = on ? 'Sound off' : 'Sound on'; }
function setSound(el, on) {
  el.classList.toggle('sound', on); soundUI(el, on);
  const key = el.dataset.live, f = el.querySelector('iframe');
  if (key[0] === 'v') { mountFilm(el, on); return; }
  if (!f) { mountFilm(el, on); return; }
  ytCmd(f, on);
}
/* ---- player controls: tap to pause/play, double-tap the sides to skip 10s, a thin progress bar
   you can scrub, and full screen (a fixed overlay where the browser can't do it, like iPhone). */
const PS = new WeakMap(); // iframe window -> state
function st(el) { const f = el && el.querySelector('iframe'); return f && PS.get(f.contentWindow); }
function listen(f) {
  const s = { el: f.parentNode, t: 0, d: 0, at: performance.now(), on: true, v: f.src.includes('vimeo') }; PS.set(f.contentWindow, s);
  const post = o => { try { f.contentWindow.postMessage(JSON.stringify(o), '*'); } catch (_) {} };
  if (s.v) ['timeupdate', 'play', 'pause'].forEach(e => post({ method: 'addEventListener', value: e }));
  else { post({ event: 'listening', id: 1, channel: 'widget' }); setTimeout(() => post({ event: 'listening', id: 1, channel: 'widget' }), 900); }
}
addEventListener('message', e => {
  if (!/youtube|vimeo/.test(e.origin)) return; const s = PS.get(e.source); if (!s) return;
  let d; try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch (_) { return; }
  if (s.v) { if (d.event === 'timeupdate' && d.data) { s.t = d.data.seconds; s.d = d.data.duration; s.at = performance.now(); } if (d.event === 'play') s.on = true; if (d.event === 'pause') s.on = false; }
  else if (d.info) { const i = d.info; if (typeof i.currentTime === 'number') { s.t = i.currentTime; s.at = performance.now(); } if (i.duration) s.d = i.duration; if (typeof i.playerState === 'number') s.on = i.playerState === 1 || i.playerState === 3; }
  paintFilm(s.el);
});
const now = s => s.t + (s.on ? (performance.now() - s.at) / 1000 : 0);
const mmss = x => { x = Math.max(0, Math.floor(x || 0)); return Math.floor(x / 60) + ':' + String(x % 60).padStart(2, '0'); };
function paintFilm(el) {
  const s = st(el); if (!s) return; const p = s.d ? Math.min(1, now(s) / s.d) : 0;
  el.style.setProperty('--fp', p.toFixed(4)); el.classList.toggle('paused', !s.on);
  const pp = el.querySelector('.fc-pp'); if (pp) pp.setAttribute('aria-label', s.on ? 'Pause' : 'Play');
  const t = el.querySelector('.fc-t'); if (t) t.textContent = s.d ? `${mmss(now(s))} / ${mmss(s.d)}` : '';
}
(function tick() { document.querySelectorAll('.m.film.live').forEach(paintFilm); requestAnimationFrame(tick); })();
function cmd(el, what, x) {
  const f = el.querySelector('iframe'), s = st(el); if (!f) return;
  const post = o => { try { f.contentWindow.postMessage(JSON.stringify(o), '*'); } catch (_) {} };
  if (what === 'seek') { const to = Math.max(0, s && s.d ? Math.min(s.d - .5, x) : x); if (s) { s.t = to; s.at = performance.now(); }
    return s && s.v ? post({ method: 'setCurrentTime', value: to }) : ytPost(f, 'seekTo', [to, true]); }
  const on = what === 'play'; if (s) { s.t = now(s); s.at = performance.now(); s.on = on; }
  el.classList.toggle('paused', !on);
  if (s && s.v) post({ method: on ? 'play' : 'pause' }); else ytPost(f, on ? 'playVideo' : 'pauseVideo');
}
function flash(el, txt, side) { const fl = el.querySelector('.fc-fl'); if (!fl) return; fl.textContent = txt; fl.dataset.side = side || 'c'; fl.classList.remove('go'); void fl.offsetWidth; fl.classList.add('go'); }
function wake(el) { el.classList.add('awake'); clearTimeout(el._wk); el._wk = setTimeout(() => el.classList.remove('awake'), 2600); }
function togglePlay(el) { if (!el.querySelector('iframe')) { el.classList.remove('paused'); mountFilm(el, el.classList.contains('sound')); return; }
  const s = st(el), on = s ? !s.on : el.classList.contains('paused'); cmd(el, on ? 'play' : 'pause'); flash(el, on ? '▶' : '❚❚'); }
function skip(el, dir) { const s = st(el); if (!s) return; cmd(el, 'seek', now(s) + dir * 10); flash(el, (dir > 0 ? '+' : '−') + '10s', dir > 0 ? 'r' : 'l'); }
function fullFilm(el) {
  const d = document, isFs = d.fullscreenElement === el || d.webkitFullscreenElement === el || el.classList.contains('fs');
  if (isFs) { if (el.classList.contains('fs')) fakeFs(el, false); else (d.exitFullscreen || d.webkitExitFullscreen).call(d); return; }
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  if (req) { const p = req.call(el); if (p && p.catch) p.catch(() => fakeFs(el, true)); try { screen.orientation.lock('landscape').catch(() => {}); } catch (_) {} }
  else fakeFs(el, true);
}
/* iPhone has no element full screen: pin the tile over everything, lifting any transformed ancestor
   that would trap a fixed element */
function fakeFs(el, on) {
  el.classList.toggle('fs', on); document.documentElement.classList.toggle('film-fs', on);
  if (on) { el._lift = []; for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) { const c = getComputedStyle(a);
      if (c.transform !== 'none' || c.filter !== 'none' || c.contain !== 'none' || c.willChange !== 'auto' || c.perspective !== 'none' || c.containerType !== 'normal') {
        el._lift.push([a, a.getAttribute('style')]); [['transform', 'none'], ['filter', 'none'], ['contain', 'none'], ['will-change', 'auto'], ['perspective', 'none'], ['container-type', 'normal'], ['animation', 'none']].forEach(([k, v]) => a.style.setProperty(k, v, 'important')); } } }
  else (el._lift || []).forEach(([a, st]) => st == null ? a.removeAttribute('style') : a.setAttribute('style', st));
}
addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelectorAll('.m.film.fs').forEach(el => fakeFs(el, false)); });
/* taps on the picture: one tap plays/pauses, two quick taps on a side skip */
let lastTap = { t: 0, el: null, x: 0 };
function filmTap(el, e) {
  wake(el); const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, t = performance.now();
  if (lastTap.el === el && t - lastTap.t < 300) { clearTimeout(lastTap.tm); lastTap = { t: 0, el: null };
    if (x > .62) skip(el, 1); else if (x < .38) skip(el, -1); else fullFilm(el); return; }
  lastTap = { t, el, x, tm: setTimeout(() => { lastTap = { t: 0, el: null }; togglePlay(el); }, 260) };
}
let scrub = null;
function seekAt(el, e) { const b = el.querySelector('.fc-bar').getBoundingClientRect(), s = st(el); if (!s || !s.d) return;
  const p = Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)); el.style.setProperty('--fp', p); cmd(el, 'seek', p * s.d); }
document.addEventListener('pointerdown', e => { const bar = e.target.closest('.m.film .fc-bar'); if (!bar) return; const el = bar.closest('.m.film'); scrub = el; wake(el); seekAt(el, e); e.preventDefault(); });
document.addEventListener('pointermove', e => { if (scrub) { wake(scrub); seekAt(scrub, e); } });
document.addEventListener('pointerup', () => { scrub = null; });
document.addEventListener('click', e => { const el = e.target.closest('.m.film'); if (!el || el.classList.contains('still') || e.target.closest('.snd')) return;
  if (e.target.closest('.fc-pp')) { wake(el); return togglePlay(el); }
  if (e.target.closest('.fc-fs')) { wake(el); return fullFilm(el); }
  if (e.target.closest('.fc-bar')) return;
  if (e.target.closest('.fc-tap, .fc')) filmTap(el, e); });
document.addEventListener('mousemove', e => { const el = e.target.closest && e.target.closest('.m.film'); if (el) wake(el); }, { passive: true });

function toggleSound(el) { const on = !el.classList.contains('sound'); zine.querySelectorAll('.m.film.sound').forEach(x => { if (x !== el) setSound(x, false); }); setSound(el, on); radio.duck(!!zine.querySelector('.m.film.sound')); }

/* clicks inside the case */
cs.addEventListener('click', e => {
  const snd = e.target.closest('.snd'); if (snd) return toggleSound(snd.closest('.m.film'));
  const sb = e.target.closest('.sp, .sn'); if (sb) { const tr = sb.closest('.slider').querySelector('.track'); tr.scrollBy({ left: (sb.classList.contains('sn') ? 1 : -1) * tr.clientWidth, behavior: 'smooth' }); return; }
  const b = e.target.closest('[data-case],[data-film],[data-zoom],[data-go]'); if (!b) return;
  if (b.dataset.go === 'crate') return closeCase();
  if (b.dataset.case) { const [ri, ci] = b.dataset.case.split('.').map(Number); return openCase(ri, ci); }
  if (b.dataset.film) { const [k, id, st] = b.dataset.film.split(':'); return film({ [k]: id, start: st }); }
  if (b.dataset.zoom) { $('#vImg').src = b.dataset.zoom; $('#viewer').hidden = false; }
});

/* =============================================================== FILMS
   Plays inline on the live site. If the page's security policy blocks
   the player (the claude.ai preview does), it falls back to a link out. */
let blocked = false;
document.addEventListener('securitypolicyviolation', e => { if (/youtube|vimeo/.test(e.blockedURI || '')) { blocked = true; document.querySelectorAll('[data-live] iframe').forEach(f => { f.parentNode.classList.remove('live'); f.remove(); }); fallback(); } });
let lastFilm = null;
function film(f) {
  if (!f) return; lastFilm = f;
  const st = $('#thStage'), url = f.y ? `https://www.youtube.com/watch?v=${f.y}${f.start ? '&t=' + f.start + 's' : ''}` : `https://vimeo.com/${f.v}`;
  const emb = embedURL(f.y ? 'y:' + f.y + (f.start ? ':' + f.start : '') : 'v:' + f.v, true);
  st.innerHTML = ''; $('#theater').hidden = false; f.url = url;
  if (blocked) return fallback();
  st.innerHTML = `<iframe src="${emb}" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen title="Film"></iframe>`;
  $('#thOut').href = url; $('#thOut').textContent = (f.y ? 'YouTube' : 'Vimeo') + ' ↗';
}
function fallback() {
  if ($('#theater').hidden || !lastFilm) return;
  const f = lastFilm;
  $('#thStage').innerHTML = `<a class="th-go" href="${f.url}" target="_blank" rel="noopener"><span class="play"></span>Watch on ${f.y ? 'YouTube' : 'Vimeo'} ↗<small>This preview can’t play outside players. On the live site the film plays right here.</small></a>`;
}
$('#thClose').onclick = () => { $('#theater').hidden = true; $('#thStage').innerHTML = ''; };
$('#vClose').onclick = $('#viewer').onclick = () => { $('#viewer').hidden = true; };

/* =============================================================== INDEX */
$('#ixN').textContent = `${N} records · ${FLAT.length} cases`;
$('#ixList').innerHTML = R.map((r, i) => `<li class="ix-rec"><button class="ix-row" data-case="${i}.0"><img src="${r.cover}" alt="" loading="lazy"><span><b>${esc(r.brand)}</b><small>${esc(r.sub)} · ${esc(r.role)}</small></span><span class="ix-k">${r.cases.length > 1 ? r.cases.length + ' vols' : ''}</span></button>
  ${r.cases.length > 1 ? `<div class="ix-vols">${r.cases.map((c, j) => `<button data-case="${i}.${j}">${c.vol} · ${esc(c.title)}</button>`).join('')}</div>` : ''}</li>`).join('');
$('#index').addEventListener('click', e => { const b = e.target.closest('[data-case]'); if (!b) return;
  const [ri, ci] = b.dataset.case.split('.').map(Number); $('#index').hidden = true; openCase(ri, ci, cs.hidden ? (syncCrate(ri), sleeves[ri]) : null); });

/* =============================================================== ABOUT (copy from georgewidodo.com/Info) */
const CV = [['FA2024 to now', 'Independent', 'Creative Director · Bali & Singapore'], ['2026 to now', 'Panté', 'Founder & Creative Director · Bali'],
  ['SP2023–FA2024', 'YouTube Creative Studio', 'Creative Lead · Singapore'], ['FA2021–SP2023', 'GOODSTUPH', 'Associate Content Director · Singapore'],
  ['SP2019–SU2021', 'Instrument', 'Associate Design Director · Portland, OR'], ['SP2018–SP2019', 'ROSEWOOD Creative', 'Associate Content Director · Venice, CA'],
  ['FA2017', 'Elephant', 'Visual Designer · Brooklyn, NY'], ['SU2017', 'Laundry Service', 'Art Director · Brooklyn, NY'], ['FA2016–SU2017', 'Annex88', 'Social Media Creative · New York, NY'],
  ['FA2015–FA2016', 'The Martin Agency', 'Creative · New York, NY'], ['SU2015', 'Mother', 'Art Director · New York, NY'], ['FA2014', 'MullenLowe US', 'Junior Art Director · El Segundo, CA'], ['SU2014', 'David&Goliath', 'Art Director Intern · El Segundo, CA']];
const ACC = [['SP2020', 'Webby Awards · 2 Honorees', 'Instagram Website Redesign, for Best Homepage & Use of Photography'], ['SP2015', 'D&AD New Blood · Yellow Pencil', 'Airbnb “Be Someone Else”'], ['FA2014', 'One Club Young Ones · Merit', 'Artbox.org'], ['SU2013', 'Addys Awards · Silver Medal', 'Nikon “Honeymoon”']];
const FACTS = [['about/space.webp', 'I once aspired to be a spacesuit designer.', 'I was first on a path to be a space engineer. I aced physics in high school. Until I discovered an old NASA archive book and became obsessed with spacesuit design. And then, advertising happened. (I know, it’s anti-climactic.)'],
  ['about/chef.webp', 'I occasionally host personal, private dinners.', 'It started with my obsession with handcrafted pastas and cutting fish with Yanagibas. Then friends started inviting me to their kitchens to host private dinners.'],
  ['about/scent.webp', 'I am hyperosmic and collect fragrances.', 'Out of all five (six) senses, I connect most deeply with smell. I collect essences, candles, perfumes, incenses from all my travels around the world as sensory, sentimental artifacts.']];
let aboutBuilt = false;
function openAbout() {
  closeOverlays(true);
  const ab = $('#about');
  if (!aboutBuilt) { aboutBuilt = true; ab.innerHTML = `<figure class="ab-hero" style="margin:0"><img src="a/about/portrait.webp" alt="George Widodo"></figure>
    <div class="ab-in"><h2>George<br>Widodo</h2>
    <p class="ab-lede">Creative Director, Designer &amp; Filmmaker born in Jakarta, Indonesia. Now based in Bali &amp; Singapore.</p>
    <p class="ab-body">After working coast to coast across the USA (LA, NYC, TX, PDX), George is a cultural provocateur focused on breaking the traditions of advertising. He has a proven track record of winning new businesses, managing teams of creative pioneers, and creating for multiple media &amp; platforms. His work across entertainment, music, tech, fashion and autos, combined with agency &amp; client-side experience, has sparked multiple industry firsts. *Down to fly, or work remotely.</p>
    <div class="ab-hi"><a href="mailto:hello@georgewidodo.com">hello@georgewidodo.com</a><a href="https://www.linkedin.com/in/georgewidodo/" target="_blank" rel="noopener">LinkedIn ↗</a></div>
    <section class="ab-sec"><h3>Random facts (in his own words)</h3><div class="facts">${FACTS.map(([s, b, p]) => `<article class="fact"><img src="a/${s}" alt="" loading="lazy"><div><b>${b}</b><p>${p}</p></div></article>`).join('')}</div></section>
    <section class="ab-sec"><h3>Experience</h3><ol class="cv">${CV.map(([y, b, e]) => `<li><span>${y}</span><b>${b}</b><em>${e}</em></li>`).join('')}</ol></section>
    <section class="ab-sec"><h3>Accolades</h3><ol class="cv">${ACC.map(([y, b, e]) => `<li><span>${y}</span><b>${b}</b><em>${e}</em></li>`).join('')}</ol></section>
    <section class="ab-sec"><h3>Education</h3><ol class="cv"><li><span>FA2012–SP2015</span><b>ArtCenter College of Design</b><em>BFA Advertising, with honors · Pasadena, CA</em></li><li><span>FA2010–SU2012</span><b>Otis College of Art &amp; Design</b><em>Communication Arts · Los Angeles, CA</em></li></ol></section>
    <section class="ab-sec"><h3>GW Radio credits</h3><ol class="cv">${RADIO.map((t, k) => `<li><span>${esc(R[k] ? R[k].brand : '')}</span><b>${esc(t[0])}</b><em>${esc(t[1])} · ${t[2]} · Free Music Archive</em></li>`).join('')}</ol></section></div>`; }
  ab.hidden = false; ab.scrollTop = 0; setPill('about');
}

/* =============================================================== PILL */
function setPill(k, keep) { document.querySelectorAll('#pill button[data-go]').forEach(b => b.classList.toggle('on', b.dataset.go === k)); if (!keep) app.dataset.view = cs.hidden ? k : 'case'; }
function closeOverlays(keepCase) { $('#index').hidden = true; $('#about').hidden = true; if (!keepCase) {} }
$('#pill').addEventListener('click', e => {
  const b = e.target.closest('button[data-go]'); if (!b) return; const k = b.dataset.go;
  if (k === 'crate') { $('#index').hidden = true; $('#about').hidden = true; closeCase(); setPill('crate'); }
  if (k === 'index') { const on = $('#index').hidden; $('#about').hidden = true; $('#index').hidden = !on; setPill(on ? 'index' : 'crate'); }
  if (k === 'about') { if ($('#about').hidden) openAbout(); else { $('#about').hidden = true; setPill('crate'); } }
});

/* keys */
zine.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset && e.target.dataset.film) e.target.click(); });
addEventListener('keydown', e => {
  if (!$('#viewer').hidden || !$('#theater').hidden) { if (e.key === 'Escape') { $('#viewer').hidden = true; $('#thClose').click(); } return; }
  if (!cs.hidden) { if (e.key === 'Escape') closeCase(); return; }
  if (!$('#index').hidden || !$('#about').hidden) { if (e.key === 'Escape') { $('#index').hidden = $('#about').hidden = true; setPill('crate'); } return; }
  if (isTab() && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { step(e.key === 'ArrowRight' ? 1 : -1); return; }
  if (e.key === 'ArrowDown') step(1); else if (e.key === 'ArrowUp') step(-1);
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') setFlip(cur, flipped !== cur);
  else if (e.key === 'Enter') openCase(cur, 0, sleeves[cur]);
});

/* theme + clock (Bali time) */
const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Makassar', hour: '2-digit', minute: '2-digit', hour12: false });
let manual = false;
function clock() { const t = fmt.format(new Date()); $('#clock').textContent = 'Bali ' + t; if (!manual) { const h = +t.slice(0, 2); app.dataset.theme = h >= 6 && h < 18 ? 'day' : 'night'; } }
$('#theme').onclick = () => { manual = true; app.dataset.theme = app.dataset.theme === 'night' ? 'day' : 'night'; };
clock(); setInterval(clock, 30000);

/* boot */
addEventListener('resize', () => { render(); if (!cs.hidden && open) { cs.classList.add('instant'); clipTo({ top: 0, left: 0, right: innerWidth, bottom: innerHeight }, 0); void cs.offsetWidth; cs.classList.remove('instant'); } });
pos = -1.4; target = 0; render();
(() => {
  const boot = $('#boot'), pct = $('#bootP'), bar = $('#bootB');
  const jobs = [...new Set(R.map(artOf))].map(src => new Promise(res => { const im = new Image(); im.onload = im.onerror = res; im.src = src; }));
  jobs.push(document.fonts ? document.fonts.ready : Promise.resolve());
  let done = 0; const tick = () => { done++; const p = Math.round(done / jobs.length * 100); pct.textContent = p + '%'; bar.style.transform = `scaleX(${p / 100})`; };
  jobs.forEach(j => j.then(tick));
  const finish = () => { if (boot.classList.contains('done')) return; boot.classList.add('done'); pos = -1.4; target = 0; render(); setTimeout(kick, 250); setTimeout(() => boot.remove(), 900); };
  Promise.all(jobs).then(() => setTimeout(finish, 350)); setTimeout(finish, 15000);
})();
if (isTab()) $('#hintT').textContent = 'Swipe up for the back cover';
// teach the swipe once: nudge the record and show the hint
setTimeout(() => { $('#hint').classList.add('on'); if (!store.flipped) { sleeves[cur].classList.add('nudge'); setTimeout(() => sleeves[cur].classList.remove('nudge'), 1700); } }, 1300);
// deep link: #ichigo etc.
const h = location.hash.slice(1); if (h) { const f = FLAT.find(f => R[f.ri].cases[f.ci].id === h); if (f) setTimeout(() => openCase(f.ri, f.ci, sleeves[f.ri]), 300); }
window.__gw = { R, openCase, closeCase, goTo, setFlip, film, stepCase, openAbout, state: () => ({ pos, cur, flipped, open }) };
/* ambient background: colours drawn from each record's artwork */
const PAL = [['#0446AE', '#FF7A2F', '#1B4A86'], ['#FD929F', '#4AE6C1', '#D83B46'], ['#E57B98', '#BD5673', '#F0A96B'], ['#6A3BD1', '#D23A7A', '#40282E'],
  ['#D3B39C', '#825A41', '#C96A3A'], ['#C02057', '#1ADED2', '#F2B5B2'], ['#A12843', '#6C8CBF', '#E0A15A'], ['#8A5CF6', '#FF6A3D', '#34283E']];
const AMB0 = ['#0446AE', '#FD929F', '#C02057'];
const home = $('#home');
const setAmb = p => p.forEach((c, k) => home.style.setProperty('--a' + (k + 1), c));
window.__setAmb = i => setAmb(i == null ? AMB0 : PAL[i % PAL.length]);
setAmb(wallMQ.matches || cur < 0 ? AMB0 : PAL[cur % PAL.length]);
wallMQ.addEventListener('change', () => setAmb(wallMQ.matches || cur < 0 ? AMB0 : PAL[cur % PAL.length]));
$('#shelves').addEventListener('pointerover', e => { const b = e.target.closest('.rec'); if (b) setAmb(PAL[+b.dataset.i % PAL.length]); });
$('#shelves').addEventListener('pointerleave', () => setAmb(AMB0));

/* ======================================================= GW RADIO
   A quiet station per record, each in the genre of its project: singing bowls for Panté, city pop
   for Ichigo, hip hop for TLKS, and so on. CC0 and CC BY tracks streamed from the Free Music
   Archive, credited in the control's tooltip and on the About page. Starts on the first tap
   (browsers block sound before that), crossfades as you move between projects, ducks when a
   film's sound is on, and remembers if you muted it. [title, artist, licence, file, level] */
const FMA = 'https://files.freemusicarchive.org/storage-freemusicarchive-org/tracks/';
const RADIO = [
  ['Tibetan Bowl Breathing Meditation Mix', 'Alex Morgan', 'CC BY 4.0', '1eIhsMFpI17JLqaOlu9A0BPJaxadsSW1dkbu0Sy9', .9],
  ['Tokyo Night Walk', 'Alex Morgan', 'CC BY 4.0', 'Anz40vwOd61fHag3truFLPIPU3a559uYQ3MsfBf0', .8],
  ['Bright Dawns', 'Ketsa', 'CC BY 4.0', 'n9b9eZ2hI6CgwhM6Bixqrzf2nK4XdyNGZNKs9Zm1', .95],
  ['Nicotine', 'Ketsa', 'CC BY 4.0', 'KhFoMpBjnACWMcBBgW3Ftlj7Y6BkiDnt7zK0Hnyh', .95],
  ['Confidence', 'Ketsa', 'CC BY-SA 4.0', '9G9TSNlc9hZx7g0wFnyVaIjx0FimRgrvY2j7f3fA', 1.25],
  ['Passing Time', 'Purrple Cat', 'CC BY 4.0', 'RFAPjxFdy4NcHIhpachPtfesy9H65qV5P3reAkE4', 1],
  ['Pop City', 'Komiku', 'CC0', 'rHag2n5asnsKq7wtlIIgmthyjjgRytATpuRAxLia', 1.3],
  ['Pantheon', 'HoliznaCC0', 'CC0', '15yiCDxLujj0mWw7LZHHsSxb33E1qfdAHyzoTqPB', 1.05]];
window.__RADIO = RADIO;
const radio = (() => {
  const VOL = .32, btn = $('#radio'), name = $('#radioT');
  const decks = [new Audio(), new Audio()]; decks.forEach(a => { a.loop = true; a.preload = 'none'; a.volume = 0; a.crossOrigin = null; });
  let live = 0, ch = -1, started = false, duck = false, muted = (() => { try { return localStorage.getItem('gwRadio') === 'off'; } catch (_) { return false; } })(), want = 0, tmr = 0;
  const level = () => (muted || duck || !started) ? 0 : Math.min(1, VOL * (RADIO[ch] ? RADIO[ch][4] : 1));
  function ramp(a, to, ms = 1400) {
    const from = a.volume, t0 = performance.now(); cancelAnimationFrame(a._r);
    const st = t => { const k = Math.min(1, (t - t0) / ms); a.volume = Math.max(0, Math.min(1, from + (to - from) * k)); if (k < 1) a._r = requestAnimationFrame(st); else if (to === 0) a.pause(); };
    if (to > 0 && a.paused) a.play().catch(() => {}); a._r = requestAnimationFrame(st);
  }
  function tune(i) {
    i = ((i % RADIO.length) + RADIO.length) % RADIO.length; want = i;
    clearTimeout(tmr); tmr = setTimeout(() => {
      if (want === ch) return; ch = want;
      const out = decks[live], inn = decks[live ^ 1]; live ^= 1;
      inn.src = FMA + RADIO[ch][3] + '.mp3'; inn.currentTime = 0; inn.volume = 0;
      ramp(out, 0); if (level() > 0) ramp(inn, level());
      name.textContent = `${RADIO[ch][0]}, ${RADIO[ch][1]}`; btn.title = `GW Radio · ${RADIO[ch][0]} by ${RADIO[ch][1]} (${RADIO[ch][2]}) via Free Music Archive`;
    }, started ? 650 : 0);
  }
  function paint() { btn.classList.toggle('on', started && !muted); btn.setAttribute('aria-pressed', String(!muted && started)); btn.setAttribute('aria-label', muted || !started ? 'Turn GW Radio on' : 'Mute GW Radio'); }
  function apply() { ramp(decks[live], level(), 700); paint(); }
  btn.addEventListener('click', e => { e.stopPropagation(); if (!started) { started = true; muted = false; } else muted = !muted; try { localStorage.setItem('gwRadio', muted ? 'off' : 'on'); } catch (_) {} apply(); });
  const first = () => { if (started || muted) return; started = true; apply(); };
  addEventListener('pointerdown', first, { once: true, capture: true }); addEventListener('keydown', first, { once: true, capture: true });
  paint();
  return { tune, duck(on) { duck = on; apply(); } };
})();
window.__radio = radio; radio.tune(cur < 0 ? 0 : cur);

/* ======================================================= GW RECORDS (logo)
   DVD-style GW over a spinning disc in the same colour. Its neon picks the
   project colour, pushed lighter or darker until it clears 3:1 contrast with
   whatever sits behind it. Tap: it bounces like a DVD screensaver. Two
   minutes without a touch: it starts bouncing on its own. */
const gwrHTML = sc => `<span class="gwr" style="--s:${sc}"><span class="in"><b class="gw">GW</b><span class="disc" aria-hidden="true"><span class="tilt"><span class="cd"></span><span class="glint"></span></span></span><svg class="rcd" viewBox="0 0 200 16" aria-hidden="true"><text x="1" y="13" textLength="198" lengthAdjust="spacing">RECORDS</text></svg><i class="sp a"></i><i class="sp b"></i><i class="sp c"></i><i class="sp d"></i></span></span>`;
$('#wallSign').innerHTML = gwrHTML('var(--LS)');
$('#pillLogo').innerHTML = gwrHTML('.27');
const rgb = h => { const n = parseInt(h.replace('#', '').slice(0, 6), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const hex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
const L = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; const [r, g, b] = c.map(f); return .2126 * r + .7152 * g + .0722 * b; };
const contrast = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
function neonFor(col, bg) {
  const c = rgb(col), b = rgb(bg), dark = L(b) < .3, to = dark ? [255, 255, 255] : [20, 18, 16];
  for (let t = 0; t <= .9; t += .06) { const m = c.map((v, k) => v + (to[k] - v) * t); if (contrast(m, b) >= 3.2) return hex(m); }
  return hex(to);
}
window.__neon = () => {
  const ri = open ? open.ri : (cur < 0 ? 0 : cur), base = R[ri].color;
  const pl = $('#pillLogo .gwr'), pn = neonFor(base, '#1C1A18'); if (pl) pl.style.setProperty('--neon', pn); app.style.setProperty('--neon-ui', pn);
  const ws = $('#wallSign .gwr'); if (ws) ws.style.setProperty('--neon', neonFor(window.__wallCol || '#FF3B2F', app.dataset.theme === 'day' ? '#EEE7DB' : '#120E0C'));
};
$('#shelves').addEventListener('pointerover', e => { const b = e.target.closest('.rec'); if (b) { window.__wallCol = R[+b.dataset.i].color; window.__neon(); } });
$('#shelves').addEventListener('pointerleave', () => { window.__wallCol = null; window.__neon(); });
new MutationObserver(() => window.__neon()).observe(app, { attributes: true, attributeFilter: ['data-theme'] });
window.__neon();
function syncLogo() { app.classList.toggle('signwall', wallMQ.matches && cs.hidden && $('#index').hidden && $('#about').hidden); }
new MutationObserver(syncLogo).observe(document.body, { attributes: true, subtree: true, attributeFilter: ['hidden'] });
wallMQ.addEventListener('change', syncLogo); syncLogo();
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let fly = null, src = null, auto = false, raf = 0, x = 0, y = 0, vx = 150, vy = 115, last = 0, hue = 0;
  const step = t => {
    const dt = Math.min(.05, (t - (last || t)) / 1000); last = t;
    const W = innerWidth - fly.offsetWidth, H = innerHeight - fly.offsetHeight;
    x += vx * dt; y += vy * dt; let hit = false;
    if (x <= 0 || x >= W) { vx = -vx; x = Math.max(0, Math.min(W, x)); hit = true; }
    if (y <= 0 || y >= H) { vy = -vy; y = Math.max(0, Math.min(H, y)); hit = true; }
    if (hit) { hue = (hue + 1) % N; fly.style.setProperty('--neon', neonFor(R[hue].color, '#141210')); }
    fly.style.transform = `translate(${x}px,${y}px)`;
    raf = requestAnimationFrame(step);
  };
  const land = () => {
    if (!fly) return; cancelAnimationFrame(raf);
    const r = src.getBoundingClientRect(), f = fly, s = src;
    f.style.transition = 'transform .7s cubic-bezier(.2,.8,.2,1)'; f.style.transform = `translate(${r.left}px,${r.top}px)`;
    fly = null; auto = false;
    setTimeout(() => { f.remove(); s.classList.remove('gwr-ghost'); }, 720);
  };
  const launch = (logo, isAuto) => {
    if (fly || still.matches || !logo || !logo.offsetWidth) return;
    src = logo; auto = !!isAuto; const r = logo.getBoundingClientRect(), cs_ = getComputedStyle(logo);
    fly = logo.cloneNode(true); fly.classList.add('fly'); fly.style.setProperty('--s', cs_.getPropertyValue('--s').trim()); fly.style.setProperty('--neon', cs_.color);
    fly.setAttribute('role', 'button'); fly.tabIndex = 0; fly.setAttribute('aria-label', 'Bouncing GW Records logo. Tap to send it home.');
    x = r.left; y = r.top; vx = (Math.random() < .5 ? -1 : 1) * 150; vy = -115; last = 0; hue = open ? open.ri : Math.max(0, cur);
    fly.style.transform = `translate(${x}px,${y}px)`;
    document.body.appendChild(fly); logo.classList.add('gwr-ghost');
    fly.addEventListener('click', land);
    raf = requestAnimationFrame(step);
  };
  const visibleLogo = () => app.classList.contains('signwall') ? $('#wallSign .gwr') : $('#pillLogo .gwr');
  const atHome = () => cs.hidden && $('#index').hidden && $('#about').hidden;
  ['#wallSign', '#pillLogo'].forEach(sel => $(sel).addEventListener('click', e => {
    e.preventDefault(); e.stopPropagation(); resetIdle();
    if (fly) return land();
    if (!atHome()) { $('#pill [data-go=crate]').click(); setTimeout(() => launch(visibleLogo()), 900); return; }
    launch(visibleLogo());
  }));
  let idle = 0;
  const resetIdle = () => { clearTimeout(idle); idle = setTimeout(() => { if (!document.hidden) launch(visibleLogo(), true); }, 120000); };
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(ev => addEventListener(ev, e => { if (auto && fly && !(e.target.closest && e.target.closest('.fly'))) land(); resetIdle(); }, { passive: true, capture: true }));
  addEventListener('scroll', resetIdle, { passive: true, capture: true });
  addEventListener('keydown', e => { if (e.key === 'Escape' && fly) land(); });
  resetIdle();
  window.__gwBounce = () => launch(visibleLogo(), true);
})();
})();
