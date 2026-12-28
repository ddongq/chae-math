/* =========================================================
   lwscene.js — 들이·무게 바다 그리기 · 터치 도구 (2D 손그림 톤)
   Row(그릇·물건과 컵/바둑돌 줄) · Jug(눈금 비커) · Dial(바늘 저울) · Balance(양팔저울)
   Bank(1 L 통·1 kg 추 여러 개 + 작은 단위 통) · VForm(단위 칸 세로셈) · Place(천백십일 자리표) · Pour(물 옮겨 담기 통)
   공통 터치 약속은 FracScene과 같다: items · sel · busy · onTap(fn(i)) · tappable(bool) · flash(i) · _tap(i)
   시계는 DivScene.tw (DT.step으로 숨은 창에서도 시험 가능)
   ========================================================= */
(function(){
const {el, INK, tw} = FracScene, WATER = '#8CCBF0', WATER_D = '#5FA9DA', RED = '#E5484D';
const ease = p => p<.5 ? 2*p*p : 1-Math.pow(-2*p+2,2)/2;
const text = (g, t, x, y, size, o={}) => { const e = el('text', Object.assign({x, y, 'text-anchor':'middle', 'font-size':size, 'font-weight':900, fill:INK}, o), g); e.textContent = t; return e; };

class Tap {
  constructor(svg){ this.svg = svg; this.g = el('g', {}, svg); this.items = []; this.glows = []; this.sel = new Set(); this.can = false; this.busy = 0; this.fn = null; }
  onTap(fn){ this.fn = fn; return this; }
  tappable(b){ this.can = !!b; return this; }
  _tap(i){ if (!this.can || this.busy || !this.fn || !this.items[i]) return; this.fn(i); }
  async anim(p){ this.busy++; try { return await p; } finally { this.busy--; } }
  hit(i, node){ this.items[i] = node; node.classList.add('frhit'); node.addEventListener('pointerdown', e=>{ e.preventDefault(); this._tap(i); }); }
  flash(i){ const g = this.glows[i]; if (!g) return Promise.resolve(); return tw(900, p=>g.setAttribute('opacity', p >= 1 ? 0 : Math.abs(Math.sin(p*Math.PI*3)).toFixed(3))); }
}

/* ---------- 물건 그림 ---------- */
const EMO = {'물병':'🍶', '주전자':'🫖', '꽃병':'🏺', '냄비':'🍲', '그릇':'🥣', '물통':'🪣', '가위':'✂️', '자석':'🧲', '색연필':'🖍️'};
function thing(g, name, x, y, s=70){
  if (EMO[name] || !['지우개','풀','필통'].includes(name)){ text(g, EMO[name] || name, x, y + s*.36, s); return; }
  const b = (a) => el('rect', Object.assign({stroke:INK, 'stroke-width':2.4}, a), g), k = s/70;
  if (name === '지우개'){ b({x:x-30*k, y:y-16*k, width:60*k, height:34*k, rx:6, fill:'#fff'}); b({x:x-8*k, y:y-18*k, width:40*k, height:38*k, rx:4, fill:'#7DB4E8'}); }
  if (name === '풀'){ b({x:x-14*k, y:y-18*k, width:28*k, height:50*k, rx:5, fill:'#FFD45C'}); b({x:x-15*k, y:y-36*k, width:30*k, height:20*k, rx:5, fill:'#F08A5D'}); }
  if (name === '필통'){ b({x:x-36*k, y:y-16*k, width:72*k, height:38*k, rx:14, fill:'#C9A7EE'}); el('path', {d:`M${x-26*k} ${y-6*k} H${x+24*k}`, stroke:INK, 'stroke-width':2.4, 'stroke-dasharray':'4 3'}, g); }
}

/* ---------- 컵 수 · 바둑돌 수 줄 ---------- */
class Row extends Tap {
  constructor(svg, o){
    super(svg); Object.assign(this, {x:o.x ?? 50, y:o.y, n:o.n, tool:o.tool});
    this.glows[0] = el('rect', {x:this.x-6, y:this.y-62, width:116, height:128, rx:20, fill:'none', stroke:'#FFC93C', 'stroke-width':7, opacity:0}, this.g);
    el('rect', {x:this.x, y:this.y-56, width:104, height:116, rx:16, fill:'#FFFDF7', stroke:INK, 'stroke-width':2.4}, this.g);
    thing(this.g, o.name, this.x+52, this.y-16, 58); text(this.g, o.name, this.x+52, this.y+48, 20);
    this.cg = el('g', {}, this.g);
    this.hit(0, el('rect', {x:this.x, y:this.y-56, width:104, height:116, rx:16, fill:'transparent', 'pointer-events':'all'}, this.g));
  }
  one(k){
    const big = this.big, w = big ? 62 : 44, x = this.x + 128 + k*(w + 6), y = this.y, g = el('g', {}, this.cg);
    if (this.tool === 'stone'){ el('circle', {cx:x+22, cy:y+8, r:19, fill:'#4A4A55', stroke:INK, 'stroke-width':2}, g); el('ellipse', {cx:x+16, cy:y, rx:6, ry:4, fill:'#fff', opacity:.5}, g); return g; }
    const h = big ? 76 : 50, d = big ? 10 : 7;
    el('path', {d:`M${x+2} ${y+30-h+8} H${x+w-2} L${x+w-d-1} ${y+30} H${x+d+1}Z`, fill:WATER}, g);
    el('path', {d:`M${x} ${y+30-h} L${x+d} ${y+30} H${x+w-d} L${x+w} ${y+30-h}`, fill:'none', stroke:INK, 'stroke-width':2.6, 'stroke-linejoin':'round'}, g);
    return g;
  }
  // 컵에 옮겨 담기 · 바둑돌 올리기 (하나씩 나타남)
  async fill(big){
    this.big = big; this.cg.innerHTML = '';
    await this.anim((async ()=>{ for (let k=0;k<this.n;k++){ const g = this.one(k); SFX.tap(); await tw(110, p=>g.setAttribute('opacity', p)); if (!this.g.isConnected) return; } })());
  }
}

/* ---------- 눈금 비커 ---------- */
class Jug extends Tap {
  constructor(svg, o){
    super(svg); this.max = o.max ?? 1000; this.v = 0; this.x = o.x; this.y = o.y; this.w = o.w ?? 150; this.h = o.h ?? 300;
    const {x, y, w, h} = this, step = o.step ?? 100, top = this.top = 0.06*h;
    this.glows[0] = el('rect', {x:x-6, y:y-6, width:w+12, height:h+12, rx:18, fill:'none', stroke:'#FFC93C', 'stroke-width':7, opacity:0}, this.g);
    el('rect', {x, y, width:w, height:h, rx:12, fill:'#FFFFFF', opacity:.8}, this.g);
    this.wa = el('rect', {x:x+2, y:y+h, width:w-4, height:0, rx:8, fill:WATER}, this.g);
    this.wl = el('path', {d:'', stroke:WATER_D, 'stroke-width':4, 'stroke-linecap':'round'}, this.g);
    el('path', {d:`M${x} ${y} V${y+h-12} Q${x} ${y+h} ${x+12} ${y+h} H${x+w-12} Q${x+w} ${y+h} ${x+w} ${y+h-12} V${y}`, fill:'none', stroke:INK, 'stroke-width':3.4, 'stroke-linecap':'round'}, this.g);
    if (o.ticks !== false) for (let t=step; t<=this.max; t+=step){
      const big = t % 500 === 0, ty = this.yOf(t);
      el('path', {d:`M${x+2} ${ty} h${big ? 32 : 20}`, stroke:INK, 'stroke-width':big ? 3 : 2}, this.g);
      if (big) text(this.g, t % 1000 ? `${t}` : `${t/1000} L`, x+38, ty-5, 18, {'text-anchor':'start'});
    }
    if (o.name) this.nm = text(this.g, o.name, x+w/2, y+h+32, 21);
    this.hit(0, el('rect', {x, y, width:w, height:h, fill:'transparent', 'pointer-events':'all'}, this.g));
  }
  yOf(v){ return this.y + this.h - (this.h - this.top) * v / this.max; }
  draw(v){ const y = this.yOf(v); this.wa.setAttribute('y', y); this.wa.setAttribute('height', Math.max(0, this.y + this.h - 2 - y)); this.wl.setAttribute('d', v > 0 ? `M${this.x+5} ${y} H${this.x+this.w-5}` : ''); }
  level(v, dur=420){ const a = this.v; this.v = v; return this.anim(tw(dur, p=>this.draw(a + (v-a)*ease(p)))); }
}

/* ---------- 바늘 저울 (한 바퀴 2 kg, 작은 눈금 100 g) ---------- */
class Dial extends Tap {
  constructor(svg, o={}){
    super(svg); const cx = this.cx = o.cx ?? 370, cy = this.cy = o.cy ?? 296, r = this.r = o.r ?? 154, g = this.g; this.max = 2000; this.v = 0;
    el('path', {d:`M${cx-r*.9} ${cy+r+34} L${cx-r*.62} ${cy-r*.6} H${cx+r*.62} L${cx+r*.9} ${cy+r+34}Z`, fill:'#F3B98A', stroke:INK, 'stroke-width':3, 'stroke-linejoin':'round'}, g);
    el('rect', {x:cx-r*.95, y:cy-r-40, width:r*1.9, height:16, rx:8, fill:'#C9D3DC', stroke:INK, 'stroke-width':3}, g);
    el('rect', {x:cx-12, y:cy-r-26, width:24, height:30, fill:'#C9D3DC', stroke:INK, 'stroke-width':2.4}, g);
    el('circle', {cx, cy, r, fill:'#FFFDF7', stroke:INK, 'stroke-width':4}, g);
    for (let t=0; t<this.max; t+=100){
      const a = this.ang(t), big = t % 500 === 0, r1 = r - (big ? 26 : 15);
      el('path', {d:`M${cx+Math.cos(a)*(r-4)} ${cy+Math.sin(a)*(r-4)} L${cx+Math.cos(a)*r1} ${cy+Math.sin(a)*r1}`, stroke:INK, 'stroke-width':big ? 4 : 2.2}, g);
    }
    text(g, '0', cx, cy-r+54, 24); text(g, '500 g', cx+r-62, cy+8, 20); text(g, '1 kg', cx, cy+r-36, 24); text(g, '1 kg', cx-r+62, cy-4, 18); text(g, '500 g', cx-r+62, cy+18, 18);
    this.nd = el('path', {d:`M${cx} ${cy+18} L${cx-5} ${cy} L${cx} ${cy-r+22} L${cx+5} ${cy}Z`, fill:RED, stroke:RED, 'stroke-width':2, 'stroke-linejoin':'round'}, g);
    el('circle', {cx, cy, r:9, fill:INK}, g);
    this.og = el('g', {}, g);
  }
  ang(v){ return -Math.PI/2 + v/this.max*Math.PI*2; }
  put(ch){ this.og.innerHTML = ''; if (ch) thing(this.og, ch, this.cx, this.cy - this.r - 84, 84); }
  turn(v, dur=650){ const a = this.v; this.v = v; return this.anim(tw(dur, p=>this.nd.setAttribute('transform', `rotate(${(a + (v-a)*ease(p))/this.max*360} ${this.cx} ${this.cy})`))); }
}

/* ---------- 양팔저울 ---------- */
class Balance extends Tap {
  constructor(svg, o={}){
    super(svg); this.cx = o.cx ?? 370; this.cy = o.cy ?? 170; this.a = 0; const {cx, cy, g} = this;
    el('path', {d:`M${cx-14} ${cy} L${cx-22} ${cy+260} H${cx+22} L${cx+14} ${cy}Z`, fill:'#D9A066', stroke:INK, 'stroke-width':3}, g);
    el('rect', {x:cx-110, y:cy+256, width:220, height:26, rx:12, fill:'#C58A4E', stroke:INK, 'stroke-width':3}, g);
    this.beam = el('rect', {x:cx-230, y:cy-9, width:460, height:18, rx:9, fill:'#E8B878', stroke:INK, 'stroke-width':3}, g);
    this.pans = [0,1].map(()=>{ const p = el('g', {}, g);
      el('path', {d:'M0 0 L-74 110 M0 0 L74 110', stroke:INK, 'stroke-width':2.4}, p); el('path', {d:'M-90 110 H90 Q70 146 0 146 Q-70 146 -90 110Z', fill:'#C9D3DC', stroke:INK, 'stroke-width':3}, p);
      return {g:p, top:el('g', {}, p)}; });
    el('circle', {cx, cy, r:13, fill:INK}, g); this.n = 0; this.draw(0);
  }
  draw(a){ const t = a*Math.PI/180; this.beam.setAttribute('transform', `rotate(${a} ${this.cx} ${this.cy})`);
    this.pans.forEach((p, k)=>{ const s = k ? 1 : -1; p.g.setAttribute('transform', `translate(${this.cx + s*216*Math.cos(t)},${this.cy + s*216*Math.sin(t)})`); }); }
  tilt(a, dur=380){ const b = this.a; this.a = a; return this.anim(tw(dur, p=>this.draw(b + (a-b)*ease(p)))); }
  item(name){ this.pans[0].top.innerHTML = ''; thing(this.pans[0].top, name, 0, 72, 70); }
  stones(n){ this.n = n; const g = this.pans[1].top; g.innerHTML = '';
    for (let k=0;k<n;k++){ const r = k < 5 ? 0 : 1, i = r ? k-5 : k; el('circle', {cx:-56 + i*28, cy:97 - r*26, r:13, fill:'#4A4A55', stroke:INK, 'stroke-width':2}, g); } }
}

/* ---------- 큰 단위 덩어리 + 작은 단위 통 ---------- */
class Bank extends Tap {
  constructor(svg, u, o){
    super(svg); this.u = u; this.x = o.x ?? 40; this.y = o.y; this.w = 0; this.s = 0; const U = this.U = LW_U[u];
    this.gap = o.gap ?? 74; this.bg = el('g', {}, this.g); this.tx = o.tx ?? this.x + 480;
    if (o.name) this.nm = text(this.g, o.name, this.x + 4, this.y - 14, 20, {'text-anchor':'start', fill:'#9A6A3A'});
    if (o.tank !== false){
      if (u === 'L') this.jug = new Jug(this.g, {x:this.tx, y:this.y, w:130, h:130, max:2000, step:500, ticks:false});
      else el('rect', {x:this.tx-8, y:this.y, width:176, height:130, rx:14, fill:'#FFFDF7', stroke:INK, 'stroke-width':2.6}, this.g);
      this.sg = el('g', {}, this.g); this.lb = text(this.g, '', this.tx + (u === 'L' ? 65 : 80), this.y + 160, 22, {fill:'#3B7BD6'});
    }
  }
  block(i, hi){
    const x = this.x + i*this.gap, y = this.y, g = el('g', {}, this.bg), lab = `1 ${this.U.big}`;
    this.glows[i] = el('rect', {x:x-4, y:y+16, width:72, height:118, rx:14, fill:'none', stroke:'#FFC93C', 'stroke-width':6, opacity:0}, g);
    const st = {stroke:hi ? RED : INK, 'stroke-width':hi ? 4.5 : 2.6, 'stroke-linejoin':'round'};
    if (this.u === 'L'){ el('rect', {x:x+20, y:y+16, width:24, height:18, rx:4, fill:'#fff', ...st}, g); el('rect', {x, y:y+32, width:64, height:98, rx:12, fill:WATER, ...st}, g); }
    else { el('path', {d:`M${x+22} ${y+44} Q${x+32} ${y+18} ${x+42} ${y+44}`, fill:'none', ...st}, g); el('path', {d:`M${x+10} ${y+46} H${x+54} L${x+64} ${y+130} H${x}Z`, fill:'#B9C4CE', ...st}, g); }
    g._t = text(g, lab, x+32, y+94, 21);
    this.hit(i, el('rect', {x, y:y+16, width:64, height:114, fill:'transparent', 'pointer-events':'all'}, g));
    return g;
  }
  // hi: 새로 생긴 덩어리(빨간 테두리) 번호
  big(n, hi=-1){ this.w = n; this.bg.innerHTML = ''; this.items = []; this.glows = []; this.bs = Array.from({length:n}, (_,i)=>this.block(i, i === hi)); }
  label(){ this.lb.textContent = this.s ? `${this.s} ${this.U.small}` : ''; }
  async small(v, dur=480){
    this.s = v; this.label();
    if (this.jug) return this.anim(this.jug.level(v, dur));
    this.sg.innerHTML = ''; const n = Math.round(v/100);
    for (let k=0;k<n;k++){ const c = k % 5, r = Math.floor(k/5); el('rect', {x:this.tx + 1 + c*32, y:this.y + 100 - r*29, width:29, height:24, rx:5, fill:'#F6C78B', stroke:INK, 'stroke-width':1.8}, this.sg); }
    return this.anim(tw(dur*.6, p=>this.sg.setAttribute('opacity', .3 + .7*p)));
  }
  // 덩어리 하나를 작은 단위 1000으로 이름 바꾸기 (단위 바꾸기 장면)
  rename(i){ const g = this.bs[i]; if (!g) return; g._t.textContent = '1000'; const t = text(g, this.U.small, this.x + i*this.gap + 32, this.y + 116, 17); t.setAttribute('fill', RED); g._t.setAttribute('fill', RED); g._t.setAttribute('y', this.y + 88); }
}

/* ---------- 단위 칸 세로셈 ---------- */
class VForm {
  constructor(svg, u, op, a, b, o={}){
    const g = this.g = el('g', {}, svg), x = this.x = o.x ?? 180, y = this.y = o.y ?? 60, U = LW_U[u], A = lwSplit(a), B = lwSplit(b);
    this.cx = {w:x+90, s:x+290}; this.ry = {r:y+76, a:y+140, b:y+214, res:y+316};
    el('rect', {x:x+30, y, width:120, height:360, rx:18, fill:'#E3F1FB'}, g); el('rect', {x:x+170, y, width:240, height:360, rx:18, fill:'#FFF3D6'}, g);
    text(g, U.big, this.cx.w, y+36, 28); text(g, U.small, this.cx.s, y+36, 28);
    this.c = {};
    this.put('aw', A.w); this.put('as', A.s); this.put('bw', B.w || ''); this.put('bs', B.s);
    text(g, op === '+' ? '+' : '−', x-6, this.ry.b, 52);
    el('path', {d:`M${x-30} ${y+240} H${x+410}`, stroke:INK, 'stroke-width':4, 'stroke-linecap':'round'}, g);
  }
  pos(k){ const col = k[k.length-1]; return {x:this.cx[col], y:this.ry[k[0] === 'a' ? 'a' : k[0] === 'b' ? 'b' : k[0] === 'c' ? 'r' : 'res']}; }
  // 칸: aw as bw bs(문제) · cw cs(빨간 작은 수) · rw rs(답)
  put(k, t){ if (this.c[k]) this.c[k].remove(); const p = this.pos(k), red = k[0] === 'c'; return this.c[k] = text(this.g, t, p.x, p.y, red ? 30 : 52, red ? {fill:RED} : k[0] === 'r' ? {fill:'#2F7BEA'} : {}); }
  strike(k){ const p = this.pos(k); el('path', {d:`M${p.x-24} ${p.y+4} L${p.x+24} ${p.y-42}`, stroke:RED, 'stroke-width':4, 'stroke-linecap':'round'}, this.g); }
  ask(k){ this.unask(); const p = this.pos(k), w = k.endsWith('w') ? 90 : 190; this.q = el('rect', {x:p.x-w/2, y:p.y-50, width:w, height:64, rx:14, fill:'none', stroke:'#F2B724', 'stroke-width':4, 'stroke-dasharray':'8 6'}, this.g); }
  unask(){ if (this.q){ this.q.remove(); this.q = null; } }
}

/* ---------- 천 백 십 일 자리표 ---------- */
class Place {
  constructor(svg, o={}){ const g = this.g = el('g', {}, svg), x = this.x = o.x ?? 170, y = this.y = o.y ?? 330; this.t = [];
    ['천','백','십','일'].forEach((n, i)=>{ el('rect', {x:x+i*104, y, width:96, height:110, rx:14, fill:'#FFFDF7', stroke:INK, 'stroke-width':2.6}, g); text(g, n, x+i*104+48, y-12, 20, {fill:'#9A6A3A'}); }); }
  put(i, d, red){ if (this.t[i]) this.t[i].remove(); this.t[i] = text(this.g, d, this.x+i*104+48, this.y+76, 60, red ? {fill:RED} : {}); }
}

/* ---------- 물 옮겨 담기 통 ---------- */
class Pour extends Tap {
  constructor(svg, caps){
    super(svg); this.caps = caps;
    this.j = caps.map((c, k)=>new Jug(svg, {x:140 + k*270, y:380 - c*58, w:170, h:c*58, max:c, step:1, ticks:false, name:`${c} L 통`}));
    this.lb = this.j.map(J=>text(svg, '0 L', J.x + 85, 372, 30));
  }
  show(st){ st.forEach((v, k)=>this.lb[k].textContent = `${v} L`); return this.anim(Promise.all(st.map((v, k)=>this.j[k].level(v)))); }
}

window.LwScene = {thing, text,
  Row:(s, o)=>new Row(s, o), Jug:(s, o)=>new Jug(s, o), Dial:(s, o)=>new Dial(s, o), Balance:(s, o)=>new Balance(s, o), Bank:(s, u, o)=>new Bank(s, u, o),
  VForm:(s, u, op, a, b, o)=>new VForm(s, u, op, a, b, o), Place:(s, o)=>new Place(s, o), Pour:(s, caps)=>new Pour(s, caps), RED};
})();
