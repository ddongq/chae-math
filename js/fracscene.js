/* =========================================================
   fracscene.js — 분수 바다 그리기 · 터치 도구 (2D 손그림 톤)
   Shape(피자·초콜릿 막대 자르기·칠하기) · Candies(사탕 묶기) · Baskets(나눠 담기) · Ruler(길이 막대)
   공통 터치 약속: onTap(fn(i)) · tappable(bool) · toggle(i) · selected() · setSelected(arr) · flash(i) · _tap(i)
   움직이는 동안에는 스스로 누름을 막는다. 시계는 DivScene.tw (DT.step으로 숨은 창에서도 시험 가능)
   ========================================================= */
(function(){
const NS = 'http://www.w3.org/2000/svg', INK = '#6B4A2E';
const PAINT = '#F47C7C', PAINT_D = '#D85A5A';             // 칠한 조각 (분자 = 가리킨 수, 빨강 계열)
const tw = (d, f) => DivScene.tw(d, f), wait = ms => DivScene.wait(ms);
const ease = p => p<.5 ? 2*p*p : 1-Math.pow(-2*p+2,2)/2;
function el(tag, attrs, parent){ const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; }
let seed = 11; const rr = () => { seed = (seed*16807) % 2147483647; return (seed-1)/2147483646; };
function wobblyCircle(cx, cy, r, amp=0.9){
  const p1 = rr()*6.28, p2 = rr()*6.28, n = 72; let d = '';
  for (let i=0;i<=n;i++){ const a = i/n*Math.PI*2, R = r + amp*(.6*Math.sin(3*a+p1) + .4*Math.sin(7*a+p2)); d += (i?'L':'M') + (cx+Math.cos(a)*R).toFixed(1) + ' ' + (cy+Math.sin(a)*R).toFixed(1); }
  return d + 'Z';
}
const wedge = (cx, cy, r, a0, a1) => `M${cx} ${cy} L${(cx+Math.cos(a0)*r).toFixed(1)} ${(cy+Math.sin(a0)*r).toFixed(1)} A${r} ${r} 0 ${a1-a0 > Math.PI ? 1 : 0} 1 ${(cx+Math.cos(a1)*r).toFixed(1)} ${(cy+Math.sin(a1)*r).toFixed(1)}Z`;
// 똑같지 않게 자를 때의 비율 (합 = 1, 눈에 띄게 다르게)
function unequalParts(n){ const w = Array.from({length:n}, (_,i)=>[1.9, .55, 1.2, .75, 1.5, .6, 1.1, .8][i % 8]); const s = w.reduce((a,b)=>a+b, 0); return w.map(x=>x/s); }

/* ---------- 장면 판 ---------- */
function open(badge){
  seed = 11; screenEl.innerHTML = ''; fx.innerHTML = '';
  const pl = mk('panel pL dvscene frscene', null, null, `<svg viewBox="0 0 740 565" width="740" height="565"></svg>`, null, screenEl);
  const pr = mk('panel pR', null, null, '', null, screenEl);
  const bdg = mk('dvbadge', null, null, badge || '', null, pr);
  return {pl, pr, svg:pl.firstChild, badge:bdg};
}

// 연습 화면: 오른쪽 패널(입력판)은 그대로 두고 왼쪽 그림 판만 새로
function left(caption){
  seed = 11; const old = screenEl.querySelector('.frscene'); if (old) old.remove();
  const pl = mk('panel pL dvscene frscene', null, null, `<svg viewBox="0 0 740 565" width="740" height="565"></svg>${caption ? `<div class="frcap">${caption}</div>` : ''}`, null, screenEl);
  screenEl.insertBefore(pl, screenEl.firstChild);
  return {pl, svg:pl.querySelector('svg'), cap:pl.querySelector('.frcap')};
}

/* ---------- 터치 공통 ---------- */
class Touch {
  constructor(svg){ this.svg = svg; this.g = el('g', {}, svg); this.items = []; this.sel = new Set(); this.can = false; this.busy = 0; this.fn = null; }
  onTap(fn){ this.fn = fn; return this; }
  tappable(b){ this.can = !!b; this.g.classList.toggle('frtap', this.can && !this.busy); return this; }
  _tap(i){ if (!this.can || this.busy || !this.fn || !(i >= 0 && i < this.items.length)) return; this.fn(i); }
  async anim(p){ this.busy++; this.tappable(this.can); try { return await p; } finally { this.busy--; this.tappable(this.can); } }
  hit(i, node){ node.addEventListener('pointerdown', e=>{ e.preventDefault(); e.stopPropagation(); this._tap(i); }); node.classList.add('frhit'); }
  toggle(i){ const on = !this.sel.has(i); on ? this.sel.add(i) : this.sel.delete(i); this.paint(i, on); SFX.tap(); return on; }
  selected(){ return [...this.sel].sort((a,b)=>a-b); }
  setSelected(arr){ this.items.forEach((_,i)=>this.paint(i, arr.includes(i))); this.sel = new Set(arr); }
  paint(){}
  glowOf(){ return null; }
  flash(i){ const g = this.glowOf(i); if (!g) return Promise.resolve(); return tw(900, p=>g.setAttribute('opacity', p >= 1 ? '0' : Math.abs(Math.sin(p*Math.PI*3)).toFixed(3))); }
  remove(){ this.g.remove(); }
}

/* ---------- 피자 · 초콜릿 막대 ---------- */
class Shape extends Touch {
  constructor(svg, kind, cx, cy, size, hh){
    super(svg); this.kind = kind; this.cx = cx; this.cy = cy; this.size = size; this.n = 0;
    const g = this.g;
    if (kind === 'pizza'){
      const r = this.r = size/2;
      el('circle', {cx:cx+4, cy:cy+8, r:r+2, fill:'rgba(107,74,46,.12)'}, g);
      el('path', {d:wobblyCircle(cx, cy, r, 1.2), fill:'#E7A24E', stroke:INK, 'stroke-width':2.6}, g);
      el('path', {d:wobblyCircle(cx, cy, r-14, 1.4), fill:'#FFE08A', stroke:'#D9A23A', 'stroke-width':1.6}, g);
      for (let k=0;k<9;k++){ const a = rr()*6.28, d = (r-40)*Math.sqrt(rr()); el('circle', {cx:cx+Math.cos(a)*d, cy:cy+Math.sin(a)*d, r:7+rr()*3, fill:'#F2A65A', opacity:.55}, g); }
    } else {
      const w = this.w = size, h = this.h = hh || Math.round(size*.34); this.x0 = cx - w/2; this.y0 = cy - h/2;
      el('rect', {x:this.x0+4, y:this.y0+8, width:w, height:h, rx:12, fill:'rgba(107,74,46,.12)'}, g);
      el('rect', {x:this.x0, y:this.y0, width:w, height:h, rx:12, fill:'#9A6440', stroke:INK, 'stroke-width':2.6}, g);
      el('rect', {x:this.x0+8, y:this.y0+8, width:w-16, height:10, rx:5, fill:'#B98258', opacity:.7}, g);
    }
    this.fills = el('g', {}, g); this.lines = el('g', {}, g); this.hits = el('g', {}, g);
  }
  // 조각 경계 (0~1 비율)
  bounds(n, unequal){ const p = unequal ? unequalParts(n) : Array(n).fill(1/n); const b = [0]; p.forEach(x=>b.push(b[b.length-1]+x)); b[n] = 1; return b; }
  piecePath(i){
    const b = this.b;
    if (this.kind === 'pizza'){
      if (this.n === 1){ const r = this.r-3; return `M${this.cx-r} ${this.cy} a${r} ${r} 0 1 0 ${2*r} 0 a${r} ${r} 0 1 0 ${-2*r} 0Z`; }   // 자르지 않은 한 판
      const a = t => -Math.PI/2 + t*Math.PI*2; return wedge(this.cx, this.cy, this.r-3, a(b[i]), a(b[i+1])); }
    const x0 = this.x0 + 3, w = this.w - 6;
    return `M${x0 + b[i]*w} ${this.y0+3} H${x0 + b[i+1]*w} V${this.y0+this.h-3} H${x0 + b[i]*w}Z`;
  }
  center(i){
    const m = (this.b[i] + this.b[i+1]) / 2;
    if (this.kind === 'pizza'){ const a = -Math.PI/2 + m*Math.PI*2, d = this.n === 1 ? 0 : this.r*.58; return {x:this.cx+Math.cos(a)*d, y:this.cy+Math.sin(a)*d}; }
    return {x:this.x0 + 3 + m*(this.w-6), y:this.cy};
  }
  cut(n, o={}){
    this.n = n; this.b = this.bounds(n, !!o.unequal); this.sel = new Set();
    this.fills.innerHTML = ''; this.lines.innerHTML = ''; this.hits.innerHTML = ''; this.items = []; this.glows = [];
    const segs = [];
    for (let i=0;i<n;i++){
      const f = el('path', {d:this.piecePath(i), fill:PAINT, opacity:0}, this.fills);
      const gl = el('path', {d:this.piecePath(i), fill:'none', stroke:'#FFC93C', 'stroke-width':7, opacity:0}, this.lines);
      const h = el('path', {d:this.piecePath(i), fill:'transparent', 'pointer-events':'all'}, this.hits);
      this.hit(i, h); this.items.push(f); this.glows.push(gl);
      if (n > 1){
        if (this.kind === 'pizza'){ const a = -Math.PI/2 + this.b[i]*Math.PI*2; segs.push([this.cx, this.cy, this.cx+Math.cos(a)*(this.r-1), this.cy+Math.sin(a)*(this.r-1)]); }
        else if (i > 0){ const x = this.x0 + 3 + this.b[i]*(this.w-6); segs.push([x, this.y0+2, x, this.y0+this.h-2]); }
      }
    }
    const ls = segs.map(([x1,y1,x2,y2])=>{ const L = Math.hypot(x2-x1, y2-y1); return [el('path', {d:`M${x1} ${y1} L${x2} ${y2}`, stroke:INK, 'stroke-width':3.2, 'stroke-linecap':'round', 'stroke-dasharray':L, 'stroke-dashoffset':L}, this.lines), L]; });
    if (ls.length) SFX.slash();
    return this.anim(tw(380, p=>ls.forEach(([e, L])=>e.setAttribute('stroke-dashoffset', (L*(1-ease(p))).toFixed(1)))));
  }
  paint(i, on){ const f = this.items[i]; if (f) f.setAttribute('opacity', on ? .88 : 0); }
  glowOf(i){ return this.glows && this.glows[i]; }
}

/* ---------- 사탕 ---------- */
const CANDY_COL = ['#FFB4C8','#9CD3F5','#FFE08A','#B8E6A6','#D9C2F5'];
function drawCandy(parent, red, k){
  const g = el('g', {}, parent), c = red ? '#E5484D' : CANDY_COL[k % CANDY_COL.length];
  el('path', {d:'M-15 -9 L-7 0 L-15 9Z', fill:c, stroke:INK, 'stroke-width':1.6, 'stroke-linejoin':'round'}, g);
  el('path', {d:'M15 -9 L7 0 L15 9Z', fill:c, stroke:INK, 'stroke-width':1.6, 'stroke-linejoin':'round'}, g);
  el('circle', {cx:0, cy:0, r:10, fill:c, stroke:INK, 'stroke-width':1.8}, g);
  el('path', {d:'M-5 -4 Q-1 -7 3 -5', fill:'none', stroke:'#fff', 'stroke-width':2, 'stroke-linecap':'round', opacity:.8}, g);
  return g;
}
class Candies extends Touch {
  // red: 빨간 사탕 번호 (묶을 때 앞쪽부터 차례로 묶음에 들어가도록 앞번호로 준다)
  constructor(svg, total, o={}){
    super(svg); this.total = total; this.x = o.x ?? 40; this.y = o.y ?? 40; this.w = o.w ?? 660; this.red = new Set(o.red || []);
    this.ropes = el('g', {}, this.g); this.cg = el('g', {}, this.g); this.hits = el('g', {}, this.g);
    const per = Math.min(total, 10), gap = Math.min(64, this.w / per); this.h = o.h ?? 380;
    this.c = Array.from({length:total}, (_,k)=>{ const e = drawCandy(this.cg, this.red.has(k), k); const p = {e, x:this.x + gap*(k%per) + gap/2, y:this.y + 30 + Math.floor(k/per)*56}; this.place(p); return p; });
    this.size = 0;
  }
  place(p){ p.e.setAttribute('transform', `translate(${p.x.toFixed(1)},${p.y.toFixed(1)}) scale(1.2)`); }
  // 묶음 배치: 묶음 안은 작은 격자, 묶음들은 줄 맞춤
  layout(size){
    const G = this.total / size, ic = size <= 3 ? size : size === 4 ? 2 : size <= 6 ? 3 : 5, ir = Math.ceil(size/ic), cs = 46;
    const gw = ic*cs + 22, gh = ir*cs + 22, perRow = Math.max(1, Math.min(G, Math.floor((this.w + 18) / (gw + 18))));
    const rows = Math.ceil(G / perRow), sx = this.x + (this.w - (perRow*gw + (perRow-1)*18))/2, sy = this.y + Math.max(0, (this.h - (rows*gh + (rows-1)*20))/2);
    const boxes = [], pos = [];
    for (let g=0; g<G; g++){
      const row = Math.floor(g/perRow), col = g % perRow, inRow = row === rows-1 ? G - row*perRow : perRow;
      const rx = sx + (perRow - inRow)*(gw+18)/2 + col*(gw+18), ry = sy + row*(gh + 20);
      boxes.push({x:rx, y:ry, w:gw, h:gh});
      for (let k=0;k<size;k++) pos.push({x:rx + 11 + (k%ic)*cs + cs/2, y:ry + 11 + Math.floor(k/ic)*cs + cs/2});
    }
    return {boxes, pos};
  }
  async group(size){
    this.size = size; this.sel = new Set(); this.ropes.innerHTML = ''; this.hits.innerHTML = ''; this.items = []; this.glows = [];
    const L = this.layout(size), from = this.c.map(p=>({x:p.x, y:p.y}));
    SFX.swoosh();
    await this.anim(tw(420, q=>{ const e = ease(q); this.c.forEach((p,k)=>{ p.x = from[k].x + (L.pos[k].x - from[k].x)*e; p.y = from[k].y + (L.pos[k].y - from[k].y)*e - Math.sin(Math.PI*e)*18; this.place(p); }); }));
    const rs = L.boxes.map((b,g)=>{
      const fill = el('rect', {x:b.x, y:b.y, width:b.w, height:b.h, rx:18, fill:PAINT, opacity:0}, this.ropes);
      const gl = el('rect', {x:b.x-4, y:b.y-4, width:b.w+8, height:b.h+8, rx:22, fill:'none', stroke:'#FFC93C', 'stroke-width':6, opacity:0}, this.ropes);
      const per = 2*(b.w+b.h);
      const rope = el('rect', {x:b.x, y:b.y, width:b.w, height:b.h, rx:18, fill:'none', stroke:'#8A5A2B', 'stroke-width':3.4, 'stroke-dasharray':per, 'stroke-dashoffset':per}, this.ropes);
      const h = el('rect', {x:b.x, y:b.y, width:b.w, height:b.h, rx:18, fill:'transparent', 'pointer-events':'all'}, this.hits);
      this.hit(g, h); this.items.push(fill); this.glows.push(gl);
      return [rope, per];
    });
    this.boxes = L.boxes;
    await this.anim(tw(280, q=>rs.forEach(([r, per])=>r.setAttribute('stroke-dashoffset', (per*(1-q)).toFixed(1)))));
  }
  async regroup(size){
    const old = [...this.ropes.children];
    await this.anim(tw(200, q=>old.forEach(e=>e.style.opacity = String(1-q))));
    return this.group(size);
  }
  count(){ return this.items.length; }
  groupOf(k){ return this.size ? Math.floor(k / this.size) : -1; }
  paint(i, on){ const f = this.items[i]; if (f) f.setAttribute('opacity', on ? .32 : 0); }
  glowOf(i){ return this.glows && this.glows[i]; }
}

/* ---------- 바구니 (나눠 담기) ---------- */
class Baskets extends Touch {
  constructor(svg, k, o={}){
    super(svg); this.k = k; this.y = o.y ?? 300; const w = o.w ?? 660, x = o.x ?? 40; this.hideCount = !!o.hideCount;
    const gap = w / k, bw = Math.min(150, gap - 16); this.bw = bw; this.bh = 150;
    this.cnt = Array(k).fill(0); this.glows = []; this.labels = [];
    this.box = Array.from({length:k}, (_,i)=>({x:x + gap*i + (gap-bw)/2, y:this.y}));
    this.box.forEach((b,i)=>{
      el('path', {d:`M${b.x+6} ${b.y+20} L${b.x+bw-6} ${b.y+20} L${b.x+bw-18} ${b.y+this.bh} L${b.x+18} ${b.y+this.bh}Z`, fill:'rgba(107,74,46,.12)', transform:'translate(4,6)'}, this.g);
      const f = el('path', {d:`M${b.x+6} ${b.y+20} L${b.x+bw-6} ${b.y+20} L${b.x+bw-18} ${b.y+this.bh} L${b.x+18} ${b.y+this.bh}Z`, fill:'#E9C38E', stroke:INK, 'stroke-width':2.4, 'stroke-linejoin':'round'}, this.g);
      for (let t=1;t<4;t++) el('path', {d:`M${b.x+8+t*3} ${b.y+20+t*30} H${b.x+bw-8-t*3}`, stroke:'#C99A5E', 'stroke-width':1.6}, this.g);
      el('path', {d:`M${b.x+14} ${b.y+20} Q${b.x+bw/2} ${b.y-26} ${b.x+bw-14} ${b.y+20}`, fill:'none', stroke:INK, 'stroke-width':3}, this.g);
      this.glows.push(el('path', {d:`M${b.x+2} ${b.y+16} L${b.x+bw-2} ${b.y+16} L${b.x+bw-15} ${b.y+this.bh+4} L${b.x+15} ${b.y+this.bh+4}Z`, fill:'none', stroke:'#FFC93C', 'stroke-width':7, opacity:0}, this.g));
      this.items.push(f);
      const t = el('text', {x:b.x+bw/2, y:b.y+this.bh+34, 'text-anchor':'middle', 'font-size':24, 'font-weight':900, fill:INK, opacity:this.hideCount ? 0 : 1}, this.g); t.textContent = ''; this.labels.push(t);
    });
    this.top = el('g', {}, this.g); this.hits = el('g', {}, this.g);
    this.box.forEach((b,i)=>this.hit(i, el('rect', {x:b.x, y:b.y-20, width:bw, height:this.bh+40, fill:'transparent', 'pointer-events':'all'}, this.hits)));
  }
  slot(i, m){ const b = this.box[i], ic = this.bw >= 130 ? 3 : 2, cs = (this.bw-36)/ic; return {x:b.x + 18 + (m%ic)*cs + cs/2, y:b.y + this.bh - 22 - Math.floor(m/ic)*24}; }
  // 사탕을 한 바퀴에 바구니마다 하나씩 (동시에) 나눠 담기
  async deal(candies){
    const c = candies.c, k = this.k, rounds = Math.ceil(c.length / k);
    this.top.appendChild(candies.cg);
    const run = async () => {
      for (let r=0;r<rounds;r++){
        await Promise.all(Array.from({length:k}, async (_,i)=>{
          const p = c[r*k+i]; if (!p) return;
          await wait(i*55);
          const to = this.slot(i, r), x0 = p.x, y0 = p.y;
          await tw(250, q=>{ const e = ease(q); p.x = x0 + (to.x-x0)*e; p.y = y0 + (to.y-y0)*e - Math.sin(Math.PI*e)*60; candies.place(p); });
          if (!this.g.isConnected) return;   // 화면을 나갔으면 소리 없이 멈춤
          this.cnt[i]++; this.labels[i].textContent = `${this.cnt[i]}개`; SFX.tap();
        }));
      }
    };
    candies.ropes.innerHTML = ''; candies.hits.innerHTML = ''; candies.items = [];
    await this.anim(run());
  }
  counts(){ return this.cnt.slice(); }
  showCount(on){ this.hideCount = !on; this.labels.forEach(t=>t.setAttribute('opacity', on ? 1 : 0)); }
  paint(i, on){ const f = this.items[i]; if (f) f.setAttribute('fill', on ? '#F9A8A0' : '#E9C38E'); }
  glowOf(i){ return this.glows[i]; }
}

/* ---------- 길이 막대 (cm) ---------- */
class Ruler extends Touch {
  constructor(svg, cm, o={}){
    super(svg); this.cm = cm; this.x = o.x ?? 60; this.y = o.y ?? 360; this.w = o.w ?? 620; this.h = 64; this.n = 0;
    const g = this.g, u = this.w / cm;
    el('rect', {x:this.x+4, y:this.y+6, width:this.w, height:this.h, rx:10, fill:'rgba(107,74,46,.12)'}, g);
    el('rect', {x:this.x, y:this.y, width:this.w, height:this.h, rx:10, fill:'#FFF6E0', stroke:INK, 'stroke-width':2.4}, g);
    this.fills = el('g', {}, g); this.lines = el('g', {}, g); this.lens = el('g', {}, g);
    for (let k=0;k<=cm;k++){
      el('path', {d:`M${this.x + k*u} ${this.y+this.h} v${k%5===0 ? 14 : 8}`, stroke:INK, 'stroke-width':1.6}, g);
      if (k === 0 || k === cm || (u >= 26) || k % 5 === 0){ const t = el('text', {x:this.x + k*u, y:this.y+this.h+34, 'text-anchor':'middle', 'font-size':17, 'font-weight':800, fill:'#9A6A3A'}, g); t.textContent = k; }
    }
    const t = el('text', {x:this.x + this.w + 8, y:this.y+this.h+34, 'font-size':17, 'font-weight':800, fill:'#9A6A3A'}, g); t.textContent = 'cm';
    this.hits = el('g', {}, g);
  }
  cut(n){
    this.n = n; this.sel = new Set(); this.items = []; this.glows = [];
    this.fills.innerHTML = ''; this.lines.innerHTML = ''; this.hits.innerHTML = ''; this.lens.innerHTML = '';
    const sw = this.w / n, ls = [];
    for (let i=0;i<n;i++){
      const x = this.x + i*sw;
      this.items.push(el('rect', {x:x+2, y:this.y+2, width:sw-4, height:this.h-4, rx:8, fill:PAINT, opacity:0}, this.fills));
      this.glows.push(el('rect', {x:x, y:this.y-3, width:sw, height:this.h+6, rx:10, fill:'none', stroke:'#FFC93C', 'stroke-width':6, opacity:0}, this.lines));
      this.hit(i, el('rect', {x, y:this.y-10, width:sw, height:this.h+20, fill:'transparent', 'pointer-events':'all'}, this.hits));
      const t = el('text', {x:x + sw/2, y:this.y - 14, 'text-anchor':'middle', 'font-size':20, 'font-weight':900, fill:'#3B7BD6', opacity:0}, this.lens); t.textContent = `${+(this.cm/n).toFixed(2)}cm`;
      if (i > 0) ls.push(el('path', {d:`M${x} ${this.y+2} V${this.y+this.h-2}`, stroke:INK, 'stroke-width':3, 'stroke-dasharray':this.h, 'stroke-dashoffset':this.h}, this.lines));
    }
    if (ls.length) SFX.slash();
    return this.anim(tw(320, p=>ls.forEach(e=>e.setAttribute('stroke-dashoffset', (this.h*(1-ease(p))).toFixed(1)))));
  }
  showLen(on){ [...this.lens.children].forEach(t=>t.setAttribute('opacity', on ? 1 : 0)); }
  paint(i, on){ const f = this.items[i]; if (f) f.setAttribute('opacity', on ? .85 : 0); }
  glowOf(i){ return this.glows && this.glows[i]; }
}

/* ---------- 2차: 피자 여러 판 · 흩어진 조각 · 긴 막대 · 수직선 · 분수 카드 ---------- */
// 피자 여러 판: 조각을 순서대로 채우기(fill), 판 단위로 누르기(풀기용)
class Pizzas extends Touch {
  constructor(svg, cnt, d, o={}){
    super(svg); this.d = d; this.cnt = cnt;
    const size = o.size ?? Math.min(200, (o.w ?? 660) / cnt - 24), gap = (o.w ?? 660) / cnt, x0 = o.x ?? 40, y = o.y ?? 260;
    this.size = size;
    this.shapes = Array.from({length:cnt}, (_,p)=>new Shape(svg, 'pizza', x0 + gap*p + gap/2, y, size));
    this.top = el('g', {}, svg); this.glows = []; this.badges = [];
    this.shapes.forEach((S, p)=>{
      this.glows.push(el('circle', {cx:S.cx, cy:S.cy, r:S.r+6, fill:'none', stroke:'#FFC93C', 'stroke-width':7, opacity:0}, this.top));
      const b = el('text', {x:S.cx, y:S.cy + S.r + 34, 'text-anchor':'middle', 'font-size':26, 'font-weight':900, fill:INK, opacity:0}, this.top); this.badges.push(b);
      const h = el('circle', {cx:S.cx, cy:S.cy, r:S.r, fill:'transparent', 'pointer-events':'all'}, this.top); this.hit(p, h); this.items.push(h);
    });
    this.k = 0;
  }
  async cutAll(n){ await Promise.all(this.shapes.map(S=>S.cut(n ?? this.d))); }
  fill(k){ this.k = k; this.shapes.forEach((S, p)=>S.setSelected(firstN(Math.max(0, Math.min(S.n, k - p*S.n))))); }
  slotCenter(i){ const S = this.shapes[Math.floor(i / this.d)]; return S ? S.center(i % this.d) : null; }
  badge(p, t){ const b = this.badges[p]; if (!b) return; b.textContent = t; b.setAttribute('opacity', t ? 1 : 0); }
  paint(p, on){ const g = this.glows[p]; if (g) g.setAttribute('opacity', on ? .9 : 0); }
  glowOf(p){ return this.glows[p]; }
}
const firstN = k => Array.from({length:k}, (_,i)=>i);
// 흩어진 조각(1/d 부채꼴): 누르면 caller가 정한 자리로 날아감
class Loose extends Touch {
  constructor(svg, k, d, o={}){
    super(svg); this.d = d; const r = o.r ?? 46, x = o.x ?? 60, y = o.y ?? 40, w = o.w ?? 620, per = Math.min(k, Math.floor(w / (r*1.5)));
    this.p = Array.from({length:k}, (_,i)=>{
      const cx = x + (i % per) * (w / per) + w/per/2, cy = y + r + Math.floor(i / per) * (r*1.6), rot = -90 + (i*37 % 50) - 25;
      const g = el('g', {transform:`translate(${cx},${cy}) rotate(${rot})`}, this.g);
      const a0 = -Math.PI/2 - Math.PI/d, a1 = -Math.PI/2 + Math.PI/d;
      el('path', {d:wedge(0, r*.35, r, a0, a1), fill:'#FFE08A', stroke:INK, 'stroke-width':2.2}, g);
      el('path', {d:wedge(0, r*.35, r, a0, a1), fill:PAINT, opacity:.85}, g);
      const h = el('circle', {cx:0, cy:-r*.2, r:r*.75, fill:'transparent', 'pointer-events':'all'}, g); this.hit(i, h);
      this.items.push(g); return {g, x:cx, y:cy, rot, gone:false};
    });
  }
  async flyTo(i, x, y){
    const P = this.p[i]; if (!P || P.gone) return; P.gone = true;
    await this.anim(tw(300, q=>{ const e = ease(q); P.g.setAttribute('transform', `translate(${P.x + (x-P.x)*e},${P.y + (y-P.y)*e - Math.sin(Math.PI*e)*40}) rotate(${P.rot*(1-e)}) scale(${1 - .6*e})`); }));
    P.g.remove();
  }
  left(){ return this.p.filter(P=>!P.gone).length; }
}
// 1보다 길 수 있는 값 막대: 한 칸(1)짜리 막대 여러 개를 이어 놓고 num개 조각을 칠함
class FracBars extends Touch {
  constructor(svg, num, d, units, o={}){
    super(svg); const x = o.x ?? 120, y = o.y ?? 200, w = o.w ?? 580, gap = 10, uw = (w - gap*(units-1)) / units;
    this.shapes = Array.from({length:units}, (_,u)=>new Shape(svg, 'bar', x + u*(uw+gap) + uw/2, y, uw, o.h ?? 74));   // 값이 달라도 막대 높이는 같게
    const h = this.shapes[0].h;
    this.glow = el('rect', {x:x-6, y:y-h/2-6, width:w+12, height:h+12, rx:16, fill:'none', stroke:'#FFC93C', 'stroke-width':7, opacity:0}, this.g);
    const hit = el('rect', {x:x-6, y:y-h/2-10, width:w+12, height:h+20, fill:'transparent', 'pointer-events':'all'}, this.g);
    this.hit(0, hit); this.items.push(hit); this.num = num; this.d = d; this.h = h;
  }
  async draw(){ await Promise.all(this.shapes.map(S=>S.cut(this.d))); this.shapes.forEach((S, u)=>S.setSelected(firstN(Math.max(0, Math.min(this.d, this.num - u*this.d))))); this.raiseHit(); }   // 누르는 칸을 맨 위로
  raiseHit(){ this.svg.appendChild(this.g); }
  paint(i, on){ this.glow.setAttribute('opacity', on ? .9 : 0); }
  glowOf(){ return this.glow; }
}
// 수직선: 0부터 max까지, 1/d 눈금. 눈금을 누르면 점
class NumberLine extends Touch {
  constructor(svg, max, d, o={}){
    super(svg); const x = o.x ?? 70, y = o.y ?? 300, w = o.w ?? 600, n = max*d, step = w / n;
    el('path', {d:`M${x-16} ${y} H${x+w+24}`, stroke:INK, 'stroke-width':4, 'stroke-linecap':'round'}, this.g);
    el('path', {d:`M${x+w+14} ${y-9} L${x+w+28} ${y} L${x+w+14} ${y+9}`, fill:'none', stroke:INK, 'stroke-width':4, 'stroke-linejoin':'round'}, this.g);
    this.dots = []; this.xs = [];
    for (let k=0; k<=n; k++){
      const tx = x + k*step, big = k % d === 0; this.xs.push(tx);
      el('path', {d:`M${tx} ${y - (big ? 18 : 11)} V${y + (big ? 18 : 11)}`, stroke:INK, 'stroke-width':big ? 4 : 2.4}, this.g);
      if (big){ const t = el('text', {x:tx, y:y+52, 'text-anchor':'middle', 'font-size':30, 'font-weight':900, fill:INK}, this.g); t.textContent = k/d; }
      this.dots.push(el('circle', {cx:tx, cy:y, r:12, fill:PAINT, stroke:INK, 'stroke-width':2.4, opacity:0}, this.g));
      const h = el('rect', {x:tx - step/2, y:y-40, width:step, height:80, fill:'transparent', 'pointer-events':'all'}, this.g);
      this.hit(k, h); this.items.push(h);
    }
    this.y = y;
  }
  paint(k, on){ const c = this.dots[k]; if (c) c.setAttribute('opacity', on ? 1 : 0); }
  glowOf(k){ return this.dots[k]; }
}
// 분수 카드 (위아래 분수, 대분수면 자연수 앞에)
function card(svg, x, y, v, o={}){
  const g = el('g', {transform:`translate(${x},${y})`}, svg), W = o.w ?? 120, H = o.h ?? 150;
  el('rect', {x:-W/2+4, y:-H/2+6, width:W, height:H, rx:16, fill:'rgba(107,74,46,.14)'}, g);
  el('rect', {x:-W/2, y:-H/2, width:W, height:H, rx:16, fill:'#FFFDF7', stroke:INK, 'stroke-width':2.6}, g);
  const fx = v.w ? 16 : 0;
  if (v.w){ const t = el('text', {x:-22, y:14, 'text-anchor':'middle', 'font-size':52, 'font-weight':900, fill:INK}, g); t.textContent = v.w; }
  const tn = el('text', {x:fx, y:-12, 'text-anchor':'middle', 'font-size':42, 'font-weight':900, fill:'#E5484D'}, g); tn.textContent = v.n;
  el('path', {d:`M${fx-24} 2 H${fx+24}`, stroke:INK, 'stroke-width':4, 'stroke-linecap':'round'}, g);
  const td = el('text', {x:fx, y:46, 'text-anchor':'middle', 'font-size':42, 'font-weight':900, fill:'#3B7BD6'}, g); td.textContent = v.d;
  return {g, x, y, move(nx, ny, sc=1, dur=320){ const x0 = this.x, y0 = this.y; this.x = nx; this.y = ny;
    return tw(dur, q=>{ const e = ease(q); g.setAttribute('transform', `translate(${x0+(nx-x0)*e},${y0+(ny-y0)*e}) scale(${1+(sc-1)*e})`); }); }};
}

window.FracScene = {
  open, left,
  Pizzas:     function(svg, cnt, d, o){ return new Pizzas(svg, cnt, d, o); },
  Loose:      function(svg, k, d, o){ return new Loose(svg, k, d, o); },
  FracBars:   function(svg, num, d, units, o){ return new FracBars(svg, num, d, units, o); },
  NumberLine: function(svg, max, d, o){ return new NumberLine(svg, max, d, o); },
  card,
  Shape:   function(svg, kind, cx, cy, size){ return new Shape(svg, kind, cx, cy, size); },
  Candies: function(svg, total, o){ return new Candies(svg, total, o); },
  Baskets: function(svg, k, o){ return new Baskets(svg, k, o); },
  Ruler:   function(svg, cm, o){ return new Ruler(svg, cm, o); },
  el:(tag, attrs, parent)=>el(tag, attrs, parent), INK, PAINT, wait, tw,
};
})();
