/* =========================================================
   fracpad.js — 분수 입력판: 분자(위) · 가로 막대 · 분모(아래) + 숫자 키
   교과서 순서대로 분모 칸부터 쓴다. 칸을 눌러 고르고, 칸마다 두 자리까지.
   기존 Keypad와 같은 약속(wait · mark · cancel, KEYPAD 키보드 처리)을 지킨다.
   ========================================================= */
const FRAC_COL = {n:'#E5484D', d:'#3B7BD6'};   // 분자 = 가리킨 수(빨강), 분모 = 나눈 수(파랑) — 원리 장면에서도 같은 색

class FracPad {
  constructor(parent, opts={}){
    this.v = {n:'', d:''}; this.focus = 'd'; this.locked = true; this.num = false; this.ph = opts.ph || '분수를 써요';
    this.max = 2;
    const box = this.box = mk('fpad' + (opts.mini ? ' mini' : ''), null, null, `
      <div class="fdisp">
        <button class="fsw" title="위·아래 칸 바꾸기">⇅</button>
        <button class="fcell whl"></button>
        <div class="ffrac"><button class="fcell num"></button><i class="fbar"></i><button class="fcell den"></button></div>
        <button class="fcell one"></button>
        <div class="fread"></div>
      </div>`, null, parent);
    this.cN = box.querySelector('.num'); this.cD = box.querySelector('.den'); this.cOne = box.querySelector('.one'); this.cW = box.querySelector('.whl');
    this.cW.onclick = ()=>{ this.focus = 'w'; this.render(); };
    this.mixed = false;
    this.disp = box.querySelector('.fdisp'); this.read = box.querySelector('.fread');
    this.cN.onclick = ()=>{ this.focus = 'n'; this.render(); };
    this.cD.onclick = ()=>{ this.focus = 'd'; this.render(); };
    box.querySelector('.fsw').onclick = ()=>this.swap();
    const keys = this.keys = mk('keys fkeys', null, null, '', null, box);
    [1,2,3,4,5,6,7,8,9].forEach(n=>btn('', String(n), ()=>this.press(String(n)), keys));
    btn('del', '⌫', ()=>this.del(), keys); btn('', '0', ()=>this.press('0'), keys);
    this.okb = btn('ok', '확인', ()=>this.submit(), keys);
    this.render(); KEYPAD = this;
  }
  // 수 하나만 받을 때 (분수만큼은 '몇 개?')
  numberMode(on){ this.num = !!on; this.box.classList.toggle('numode', this.num); this.render(); }
  slot(){ return this.num ? 'one' : this.focus; }
  press(k){
    if (this.locked) return;
    const s = this.slot(), cur = this.num ? this.v.one || '' : this.v[s];
    if (cur.length >= this.max) return;
    if (s === 'd' && cur === '' && k === '0'){ shake(this.cD); return; }   // 분모는 0이 될 수 없음
    if (s === 'w'){ if (k === '0'){ shake(this.cW); return; } this.v.w = k; this.focus = 'd'; this.render(); return; }   // 자연수는 한 자리, 쓰면 분모로
    const nv = (cur === '0' ? '' : cur) + k;
    if (this.num) this.v.one = nv; else this.v[s] = nv;
    // 분모를 쓰면 분자 칸으로 넘어감 (1로 시작하면 10~19일 수 있어 한 자리 더 기다림)
    if (s === 'd' && (nv.length === 2 || k !== '1')) this.focus = 'n';
    this.render();
  }
  del(){ if (this.locked) return; if (this.num) this.v.one = (this.v.one||'').slice(0,-1); else this.v[this.focus] = (this.v[this.focus]||'').slice(0,-1); this.render(); }
  render(){
    this.disp.classList.remove('ok', 'no');
    const ph = (s, t) => `<span class=ph>${t}</span>`;
    this.cN.innerHTML = this.v.n || ph('n', '분자'); this.cD.innerHTML = this.v.d || ph('d', '분모'); this.cW.innerHTML = this.v.w || ph('w', '자연수');
    this.box.classList.toggle('mixed', this.mixed && !this.num);
    this.cW.classList.toggle('on', !this.locked && !this.num && this.mixed && this.focus === 'w');
    this.cOne.innerHTML = this.v.one || `<span class=ph>${this.ph}</span>`;
    this.cN.classList.toggle('on', !this.locked && !this.num && this.focus === 'n');
    this.cD.classList.toggle('on', !this.locked && !this.num && this.focus === 'd');
    this.read.innerHTML = this.num ? '' : (this.v.n && this.v.d) ? (this.v.w ? mixedRead(this.v.w, this.v.n, this.v.d) : fracRead(this.v.n, this.v.d)) : `<span class=ph>${this.ph}</span>`;
  }
  swap(){ if (this.locked || this.num) return; const order = this.mixed ? ['w','d','n'] : ['d','n']; this.focus = order[(order.indexOf(this.focus) + 1) % order.length]; this.render(); }
  // 새 문제: 칸 비우기
  clear(){ this.res = null; this.locked = true; this.v = {n:'', d:'', w:'', one:''}; this.focus = 'd'; this.mixed = false; this.render(); }
  submit(){
    if (this.locked) return;
    if (this.num){ if (!this.v.one){ shake(this.cOne); return; } const r = this.res; this.res = null; this.locked = true; this.render(); if (r) r({v:Number(this.v.one)}); return; }
    if (!this.v.d){ this.focus = 'd'; this.render(); shake(this.cD); return; }
    if (!this.v.n){ this.focus = 'n'; this.render(); shake(this.cN); return; }
    const r = this.res; this.res = null; this.locked = true; this.render();
    if (r) r(this.mixed ? {w:Number(this.v.w || 0), n:Number(this.v.n), d:Number(this.v.d)} : {n:Number(this.v.n), d:Number(this.v.d)});
  }
  // o.mixed: 자연수 칸을 켬(비워 두면 가분수·진분수). o.start: 처음 고를 칸 ('w' | 'd')
  wait(ph, o={}){
    if (ph) this.ph = ph;
    this.mixed = !!o.mixed;
    this.v = {n:'', d:'', w:'', one:''}; this.focus = this.mixed && o.start === 'w' ? 'w' : 'd'; this.locked = false; this.render();
    KEYPAD = this;
    return new Promise(r=>this.res = r);
  }
  // 풀이 보기: 답을 채워 보여 주기
  set(n, d, w){ if (this.num) this.v.one = String(n); else { this.v = {n:String(n), d:String(d), w:w ? String(w) : '', one:''}; if (w) this.mixed = true; } this.locked = true; this.render(); }
  mark(ok){ this.disp.classList.add(ok ? 'ok' : 'no'); if (!ok) shake(this.disp); }
  cancel(){ this.res = null; this.locked = true; this.render(); }
}
