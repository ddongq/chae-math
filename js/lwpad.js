/* =========================================================
   lwpad.js — 단위 입력판: [큰 칸] L [작은 칸] mL (kg·g, t·kg도 같은 판)
   form 'both' = 두 칸, 'small' = 한 칸(단위나 '컵'·'개'를 뒤에 붙임)
   Keypad·FracPad와 같은 약속(wait · mark · cancel, KEYPAD 키보드 처리)을 지킨다.
   ========================================================= */
class LwPad {
  constructor(parent){
    this.v = {w:'', s:''}; this.focus = 's'; this.form = 'small'; this.unit = ''; this.big = ''; this.locked = true; this.ph = '답을 써요';
    const box = this.box = mk('fpad lwpad', null, null, `
      <div class="fdisp"><button class="fcell lww"></button><span class="lwu ub"></span><button class="fcell lws"></button><span class="lwu us"></span></div>`, null, parent);
    this.disp = box.querySelector('.fdisp'); this.cW = box.querySelector('.lww'); this.cS = box.querySelector('.lws');
    this.uB = box.querySelector('.ub'); this.uS = box.querySelector('.us');
    this.cW.onclick = ()=>{ this.focus = 'w'; this.render(); };
    this.cS.onclick = ()=>{ this.focus = 's'; this.render(); };
    const keys = this.keys = mk('keys fkeys', null, null, '', null, box);
    [1,2,3,4,5,6,7,8,9].forEach(n=>btn('', String(n), ()=>this.press(String(n)), keys));
    btn('del', '⌫', ()=>this.del(), keys); btn('', '0', ()=>this.press('0'), keys);
    this.okb = btn('ok', '확인', ()=>this.submit(), keys);
    this.render(); KEYPAD = this;
  }
  press(k){
    if (this.locked) return;
    if (this.focus === 'w'){   // 큰 단위는 한 자리 → 쓰면 작은 칸으로
      if (k === '0'){ shake(this.cW); return; }
      this.v.w = k; this.focus = 's'; this.render(); return;
    }
    const cur = this.v.s === '0' ? '' : this.v.s;
    if (cur.length >= (this.form === 'both' ? 4 : 5)) return;
    this.v.s = cur + k; this.render();
  }
  del(){ if (this.locked) return; if (this.focus === 's' && !this.v.s && this.form === 'both') this.focus = 'w'; this.v[this.focus] = this.v[this.focus].slice(0, -1); this.render(); }
  swap(){ if (this.locked || this.form !== 'both') return; this.focus = this.focus === 'w' ? 's' : 'w'; this.render(); }
  render(){
    this.disp.classList.remove('ok', 'no');
    this.box.classList.toggle('both', this.form === 'both');
    this.cW.innerHTML = this.v.w || '<span class=ph>?</span>'; this.cS.innerHTML = this.v.s || `<span class=ph>${this.form === 'both' ? '?' : this.ph}</span>`;
    this.uB.textContent = this.big; this.uS.textContent = this.unit;
    this.cW.classList.toggle('on', !this.locked && this.focus === 'w'); this.cS.classList.toggle('on', !this.locked && this.focus === 's');
  }
  // o: {form, u} 또는 {unit:'컵'}
  setup(o={}){ this.form = o.form || 'small'; const U = LW_U[o.u]; this.big = U ? U.big : ''; this.unit = o.unit !== undefined ? o.unit : U ? U.small : ''; }
  clear(){ this.res = null; this.locked = true; this.v = {w:'', s:''}; this.setup(); this.render(); }
  value(){ return this.form === 'both' ? (this.v.w && this.v.s ? {w:Number(this.v.w), s:Number(this.v.s)} : null) : (this.v.s ? {v:Number(this.v.s)} : null); }
  shakeEmpty(){ this.focus = this.form === 'both' && !this.v.w ? 'w' : 's'; this.render(); shake(this.focus === 'w' ? this.cW : this.cS); }
  submit(){
    if (this.locked) return; const v = this.value(); if (!v){ this.shakeEmpty(); return; }
    const r = this.res; this.res = null; this.locked = true; this.render(); if (r) r(v);
  }
  wait(ph, o={}){
    if (ph) this.ph = ph; this.setup(o);
    this.v = {w:'', s:''}; this.focus = this.form === 'both' ? 'w' : 's'; this.locked = false; this.render(); KEYPAD = this;
    return new Promise(r=>this.res = r);
  }
  set(e){ this.v = e.form === 'both' ? {w:String(e.w), s:String(e.s)} : {w:'', s:String(e.v)}; this.locked = true; this.render(); }
  mark(ok){ this.disp.classList.add(ok ? 'ok' : 'no'); if (!ok) shake(this.disp); }
  cancel(){ this.res = null; this.locked = true; this.render(); }
}
