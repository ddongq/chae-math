/* =========================================================
   examlw.js — 🗼 시험 등대 들이·무게 단원 (3-2 「5. 들이와 무게」)
   exam.js 의 examSea('lw')가 이 묶음으로 바꿔 끼운다. 문제 모양 도우미(ask·big·mid·word·qq·BOX·SYM)는 exam.js 것,
   단위 계산·진단(lwTxt · lwSplit · lwJ · lwDiagnose)은 lwmath.js 것을 쓴다.
   "몇 L 몇 mL" 답은 kind:'lw', ans:{w,s}, pu:'L'|'kg' (u는 소단원 번호). src = 실수 진단에 쓰는 원래 문제
   ========================================================= */
const lwExamRight = (q, a) => !!a && typeof a === 'object' && a.w === q.ans.w && a.s === q.ans.s;
// 다시 풀기에서 첫 오답에 하는 말
function lwExamTip(q, a){
  if (!a || !q.src) return '';
  const t = lwDiagnose(q.src, a);
  return t === 'ok' || t === 'other' ? '' : lwWrongMsg(t, q.src);
}
// 답 글자 (채점표 · 오답 노트)
const lwAnsHtml = (q, a) => `${a.w} ${LW_U[q.pu].big} ${a.s} ${LW_U[q.pu].small}`;
// 시험 답 쓰는 곳: 단위 입력판을 시험 약속(값이 바뀔 때마다 onChange, 다음 ▶ = onNext)에 맞춘 것
class ExamLwPad {
  constructor(parent, o){
    this.o = o; const p = this.p = new LwPad(parent);
    p.wait('', {form:'both', u:o.u}); p.res = null;
    if (o.val && typeof o.val === 'object'){ p.v = {w:String(o.val.w), s:String(o.val.s)}; p.focus = 's'; p.render(); }
    p.okb.textContent = o.ok || '다음 ▶'; p.okb.classList.add('next');
    const fire = () => o.onChange && o.onChange(this.value()), op = p.press.bind(p), od = p.del.bind(p);
    p.press = k => { op(k); fire(); };
    p.del = () => { od(); fire(); };
    p.submit = () => { if (p.locked) return; const v = this.value(); if (!v && o.ok === '확인'){ p.shakeEmpty(); return; } o.onNext && o.onNext(v); };
    this.hard = false; this.disp = p.disp;
  }
  value(){ return this.p.value(); }
  mark(ok){
    this.p.mark(ok);
    if (!ok){ this.p.locked = true;   // 빨간 표시를 잠깐 보여 준 뒤 칸을 비워 새로 쓰게
      setTimeout(()=>{ const p = this.p; if (this.hard || !p.box.isConnected) return; p.v = {w:'', s:''}; p.focus = 'w'; p.locked = false; p.render(); }, 700); }
  }
  get locked(){ return this.p.locked; }
  set locked(b){ this.hard = b; this.p.locked = b; const keep = ['ok', 'no'].filter(c=>this.p.disp.classList.contains(c)); this.p.render(); keep.forEach(c=>this.p.disp.classList.add(c)); }
}

const EXAM_LW = (function(){
const UNITS = [null,
  {no:'①', name:'들이의 비교와 단위<br>(L · mL)',         short:'들이 비교·단위'},
  {no:'②', name:'들이의 덧셈과 뺄셈',                    short:'들이 덧셈·뺄셈'},
  {no:'③', name:'무게의 비교와 단위<br>(kg · g · t)',     short:'무게 비교·단위'},
  {no:'④', name:'무게의 덧셈과 뺄셈',                    short:'무게 덧셈·뺄셈'},
  {no:'⑤', name:'들이·무게 활용<br>(어림 · 문장제 · 추론)', short:'들이·무게 활용'},
];
const UNIT_TIP = {
  1:'<b>1 L = 1000 mL</b>예요. 3 L 60 mL는 3000 + 60 = 3060 mL처럼 백의 자리 0을 꼭 써요. (물 붓기 섬 · 우유갑 섬)',
  2:'<b>mL끼리, L끼리</b> 계산해요. 1000 mL가 넘으면 1 L로 올리고, 모자라면 1 L를 1000 mL로 바꿔요. (주스 섬)',
  3:'<b>1 kg = 1000 g, 1 t = 1000 kg</b>이에요. 저울은 작은 눈금 한 칸이 몇 g인지부터 봐요. (저울 섬 · 가방 섬)',
  4:'<b>g끼리, kg끼리</b> 계산해요. 1000 g이 넘으면 1 kg으로 올리고, 모자라면 1 kg을 1000 g으로 바꿔요. (택배 섬)',
  5:'이야기를 끝까지 읽고 <b>더할지 뺄지</b> 정해요. 어림은 차이가 작을수록 잘한 거예요. (들이·무게 보물섬)',
};
const CAT_TIP = {
  calc: '작은 단위 칸부터 <b>줄을 맞춰</b> 계산하고, 받아올림·받아내림은 <b>1000</b>으로 해요.',
  idea: '단위를 바꿀 때는 <b>1000이 몇 개인지</b> 먼저 보고, 백의 자리 0을 빠뜨리지 않았는지 확인해요.',
  cmp:  '두 양을 <b>같은 단위</b>로 바꾼 다음 비교해요.',
  word: '문장제는 <b>더하는 이야기인지 빼는 이야기인지</b> 먼저 정하고, 답의 단위를 확인해요.',
  think:'거꾸로 계산해 보세요. 덧셈의 빈칸은 <b>뺄셈</b>으로, 뺄셈의 빈칸은 <b>덧셈</b>으로 찾아요.',
};
/* ---------- 그림 (SVG 글자) ---------- */
const INK = '#6B4A2E', WATER = '#8CCBF0';
const pic = h => `<div class=qpic>${h}</div>`;
function jug(v, max=1000, w=112, h=190){
  const y0 = 6, H = h - 12, yOf = t => (y0 + H - (H - 20)*t/max).toFixed(1);
  let s = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect x="6" y="${yOf(v)}" width="${w-12}" height="${(y0 + H - yOf(v)).toFixed(1)}" fill="${WATER}"/><path d="M5 ${y0} V${y0+H} H${w-5} V${y0}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  for (let t=100; t<=max; t+=100){ const b = t % 500 === 0; s += `<path d="M6 ${yOf(t)} h${b ? 24 : 14}" stroke="${INK}" stroke-width="${b ? 2.6 : 1.6}"/>`; if (b) s += `<text x="32" y="${Number(yOf(t)) - 4}" font-size="16" font-weight="900" fill="${INK}">${t === 1000 ? '1 L' : t}</text>`; }
  return s + '</svg>';
}
function dial(v, s=210){
  const c = s/2, r = c - 6; let h = `<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}"><circle cx="${c}" cy="${c}" r="${r}" fill="#FFFDF7" stroke="${INK}" stroke-width="3"/>`;
  const at = (t, k) => { const a = -Math.PI/2 + t/2000*Math.PI*2; return `${(c + Math.cos(a)*k).toFixed(1)} ${(c + Math.sin(a)*k).toFixed(1)}`; };
  for (let t=0; t<2000; t+=100){ const b = t % 500 === 0; h += `<path d="M${at(t, r-2)} L${at(t, r - (b ? 18 : 10))}" stroke="${INK}" stroke-width="${b ? 3 : 1.8}"/>`; }
  const T = (x, y, t) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="14" font-weight="900" fill="${INK}">${t}</text>`;
  h += T(c, 38, '0') + T(s-48, c+5, '500 g') + T(c, s-28, '1 kg') + T(46, c-3, '1 kg') + T(46, c+13, '500 g');
  return h + `<path d="M${c} ${c} L${at(v, r-22)}" stroke="#E5484D" stroke-width="5" stroke-linecap="round"/><circle cx="${c}" cy="${c}" r="6" fill="${INK}"/></svg>`;
}
// 컵·바둑돌 줄: [[이름, 수], …]
function rows(list, stone){
  let h = `<svg width="520" height="${list.length*62}" viewBox="0 0 520 ${list.length*62}">`;
  list.forEach(([nm, n], r)=>{ const y = r*62; h += `<text x="92" y="${y+38}" text-anchor="end" font-size="21" font-weight="900" fill="${INK}">${nm}</text>`;
    for (let k=0;k<n;k++){ const x = 108 + k*40; h += stone ? `<circle cx="${x+17}" cy="${y+31}" r="15" fill="#4A4A55" stroke="${INK}" stroke-width="2"/>` : `<path d="M${x} ${y+10} L${x+6} ${y+50} H${x+28} L${x+34} ${y+10}" fill="${WATER}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`; } });
  return h + '</svg>';
}
// 단위 칸 세로셈
function vform(u, op, a, b){
  const U = LW_U[u], A = lwSplit(a), B = lwSplit(b), row = (o, v) => `<tr><td>${o}</td><td>${v.w ? `${v.w} <small>${U.big}</small>` : ''}</td><td>${v.s ? `${v.s} <small>${U.small}</small>` : ''}</td></tr>`;
  return `<table class=lwv>${row('', A)}${row(op === '+' ? '+' : '−', B)}<tr class=lwbar><td></td><td>${BOX} <small>${U.big}</small></td><td>${BOX} <small>${U.small}</small></td></tr></table>`;
}

/* ---------- 문제 만들기 도우미 ---------- */
const SECRET = {L:[700, 3050, 4300, 1700], kg:[1400, 2080, 2700], t:[]};   // 보물상자 비밀번호는 피함
const T = lwTxt, js = (t, a, b) => t + lwJ(t, a, b);
const LQ = (u, cat, unit, html, v, brief, exp, src, more={}) => qq({u, cat, kind:'lw', pu:unit, ans:lwSplit(v), html, brief, exp, src, ...more});
const choiceQ = (u, cat, h, ch, ans, brief, exp) => qq({u, cat, kind:'choice', ans, ch, html:h, brief, exp});
// 올림(up) 있는·없는 덧셈, 내림 있는·없는 뺄셈
const addPair = (r, up, step=100) => r.until(()=>[step*r.int(1100/step, 5900/step), step*r.int(1100/step, 3900/step)], ([a, b])=>a % 1000 && b % 1000 && (a + b) % 1000 && ((a % 1000) + (b % 1000) > 1000) === up && a + b < 10000 && !(a === 1700 && b === 2600));
const subPair = (r, dn, step=100) => r.until(()=>[step*r.int(3100/step, 9500/step), step*r.int(1100/step, 6900/step)], ([a, b])=>a - b > 1000 && b % 1000 && (a - b) % 1000 && a % 1000 && (a % 1000 < b % 1000) === dn && !(a === 3500 && b === 1800));
const sumExp = (u, a, b) => { const A = lwSplit(a), B = lwSplit(b), U = LW_U[u], s = A.s + B.s; return `${T(u, a)} + ${T(u, b)} = ${s >= 1000 ? `${A.w + B.w} ${U.big} ${s} ${U.small} = ` : ''}<b>${T(u, a + b)}</b>`; };
const subExp = (u, a, b) => { const A = lwSplit(a), B = lwSplit(b), U = LW_U[u]; return `${A.s < B.s ? `${T(u, a)} = ${A.w - 1} ${U.big} ${A.s + 1000} ${U.small}<br>` : ''}${T(u, a)} − ${T(u, b)} = <b>${T(u, a - b)}</b>`; };
const calcSrc = (u, op, a, b) => ({kind:'calc', u, op, a, b});
const convV = (r, unit) => r.until(()=>r.int(1, 9)*1000 + (r() < .5 ? 10*r.int(1, 9) : 50*r.int(2, 19)), v=>!SECRET[unit].includes(v));

const mk1 = {
  toSmall: (n, unit) => r => { const v = convV(r, unit), U = LW_U[unit], {w, s} = lwSplit(v);
    return qq({u:n, cat:'idea', html: ask('□ 안에 알맞은 수를 써넣으세요.') + big(`${T(unit, v)} = ${BOX} ${U.small}`), ans:v, unit:U.small, brief:`${T(unit, v)} = □ ${U.small}`, exp:`${w} ${U.big} = ${w*1000} ${U.small}, ${w*1000} + ${s} = <b>${v} ${U.small}</b>`}); },
  toBoth: (n, unit) => r => { const v = convV(r, unit), U = LW_U[unit], {w, s} = lwSplit(v);
    return LQ(n, 'idea', unit, ask(`<b>${v} ${U.small}</b>${lwJ(U.small, '은', '는')} 몇 ${U.big} 몇 ${U.small}인가요?`), v, `${v} ${U.small} = □ ${U.big} □ ${U.small}`, `${v} ${U.small} = ${w*1000} ${U.small} + ${s} ${U.small} = <b>${T(unit, v)}</b>`, {kind:'conv', u:unit, v, to:'both'}); },
  cmp: (n, unit) => r => { const w = r.int(1, 8), s = 10*r.int(1, 9), a = w*1000 + s, x = r(), b = x < .12 ? a : x < .6 ? w*1000 + s*10 : (w-1)*1000 + 900 + s, flip = r() < .5, L = flip ? T(unit, b, 'small') : T(unit, a), R = flip ? T(unit, a) : T(unit, b, 'small'), [lv, rv] = flip ? [b, a] : [a, b], e = lv > rv ? 0 : lv === rv ? 1 : 2;
    return qq({u:n, cat:'cmp', kind:'cmp', ans:e, html: ask(`${unit === 'L' ? '들이' : '무게'}를 비교하여 ○ 안에 &gt;, =, &lt; 중 알맞은 것을 골라 보세요.`) + mid(`${L} <span class=qcirc></span> ${R}`), brief:`${L} ○ ${R}`, exp:`${T(unit, a)} = ${a} ${LW_U[unit].small} → ${lv} <b>${SYM[e]}</b> ${rv}`}); },
  max: (n, unit) => r => { const w = r.int(2, 7), vs = r.shuffle([w*1000 + 10*r.int(1, 9), w*1000 + 100*r.int(1, 4), (w-1)*1000 + 950, w*1000 + 100*r.int(5, 9)]), big2 = r() < .5, t = big2 ? Math.max(...vs) : Math.min(...vs), ans = vs.indexOf(t), form = vs.map((_, k)=>k % 2 ? 'small' : 'both');
    return choiceQ(n, 'cmp', ask(`${unit === 'L' ? '들이가' : '무게가'} 가장 <b>${unit === 'L' ? (big2 ? '많은' : '적은') : (big2 ? '무거운' : '가벼운')}</b> 것을 골라 보세요.`), vs.map((v, k)=>T(unit, v, form[k])), ans, `가장 ${unit === 'L' ? (big2 ? '많은' : '적은') : (big2 ? '무거운' : '가벼운')} 것 고르기`, `모두 ${LW_U[unit].small}로 바꾸면 ${vs.join(', ')} → <b>${T(unit, t)}</b>`.replace('g로', 'g으로')); },
  unit: (n, list) => r => { const [ic, item, ans, opts] = r.pick(list); return choiceQ(n, 'idea', ask('□ 안에 알맞은 단위를 골라 보세요.') + mid(`${ic} ${item} ${BOX}`), opts, opts.indexOf(ans), `${item} □`, `${item} <b>${ans}</b>`); },
  add: (n, unit) => (r, k=1) => { const [a, b] = addPair(r, !!k, k === 2 ? 50 : 100);
    return LQ(n, 'calc', unit, ask('계산해 보세요.') + (r() < .5 ? big(`${T(unit, a)} + ${T(unit, b)}`) : vform(unit, '+', a, b)), a + b, `${T(unit, a)} + ${T(unit, b)}`, sumExp(unit, a, b), calcSrc(unit, '+', a, b)); },
  sub: (n, unit) => (r, k=1) => { const [a, b] = subPair(r, !!k, k === 2 ? 50 : 100);
    return LQ(n, 'calc', unit, ask('계산해 보세요.') + (r() < .5 ? big(`${T(unit, a)} − ${T(unit, b)}`) : vform(unit, '-', a, b)), a - b, `${T(unit, a)} − ${T(unit, b)}`, subExp(unit, a, b), calcSrc(unit, '-', a, b)); },
  whole: (n, unit) => r => { const w = r.int(4, 9), b = r.until(()=>100*r.int(11, (w-1)*10 - 1), x=>x % 1000 && !(w === 5 && x === 2300)), a = w*1000;
    return LQ(n, 'calc', unit, ask('계산해 보세요.') + big(`${T(unit, a)} − ${T(unit, b)}`), a - b, `${T(unit, a)} − ${T(unit, b)}`, subExp(unit, a, b), calcSrc(unit, '-', a, b)); },
  // 잘못 계산한 까닭 찾기
  wrong: (n, unit) => r => { const [a, b] = addPair(r, true), A = lwSplit(a), B = lwSplit(b), U = LW_U[unit], bad = `${A.w + B.w} ${U.big} ${(a + b) % 1000} ${U.small}`;
    const up = lwJ(U.big, '을', '를'), why = `1 ${U.big}${up} 올리지 않았어요`, ch = r.shuffle([why, `${U.big}끼리 빼 버렸어요`, `1 ${U.big}${up} 두 번 올렸어요`]);
    return choiceQ(n, 'think', ask('계산이 <b>잘못된 까닭</b>을 골라 보세요.') + mid(`${T(unit, a)} + ${T(unit, b)} = ${bad}`), ch, ch.indexOf(why), '잘못된 계산의 까닭 찾기', `${A.s} + ${B.s} = ${A.s + B.s}이라 1000 ${js(U.small, '을', '를')} 1 ${U.big}${lwJ(U.big, '으로', '로')} 올려야 해요 → <b>${T(unit, a + b)}</b>`); },
  blankAdd: (n, unit) => r => { const [a, b] = addPair(r, true), U = LW_U[unit], A = lwSplit(a), B = lwSplit(b), C = lwSplit(a + b);
    return qq({u:n, cat:'think', html: ask('□ 안에 알맞은 수를 써넣으세요.') + mid(`${T(unit, a)} + ${B.w} ${U.big} ${BOX} ${U.small} = ${T(unit, a + b)}`), ans:B.s, unit:U.small, brief:`${T(unit, a)} + ${B.w} ${U.big} □ ${U.small}`, exp:`${A.s}에 □를 더해 ${1000 + C.s}${fjo(C.s, '이', '가')} 되어야 해요 → 1000 + ${C.s} − ${A.s} = <b>${B.s}</b>`}); },
};
const W_ADD_L = [(a, b)=>`우유 <b>${a}</b>와 딸기 주스 <b>${b}</b>를 섞어 딸기 우유를 만들었어요.<br>딸기 우유는 모두 몇 L 몇 mL일까요?`, (a, b)=>`어항에 물을 어제 <b>${a}</b>, 오늘 <b>${b}</b> 부었어요.<br>부은 물은 모두 몇 L 몇 mL일까요?`];
const W_SUB_L = [(a, b)=>`물통에 물이 <b>${a}</b> 있었는데 <b>${b}</b>를 마셨어요.<br>남은 물은 몇 L 몇 mL일까요?`, (a, b)=>`빨간 물통의 들이는 <b>${a}</b>, 파란 물통의 들이는 <b>${b}</b>예요.<br>빨간 물통은 파란 물통보다 몇 L 몇 mL 더 담을 수 있을까요?`];
const W_ADD_K = [(a, b)=>`감자를 <b>${a}</b>, 고구마를 <b>${b}</b> 캤어요.<br>캔 감자와 고구마는 모두 몇 kg 몇 g일까요?`, (a, b)=>`무게가 <b>${a}</b>인 상자에 <b>${b}</b>인 책을 올려놓았어요.<br>모두 몇 kg 몇 g일까요?`];
const W_SUB_K = [(a, b)=>`설탕 <b>${a}</b> 중에서 <b>${b}</b>을 썼어요.<br>남은 설탕은 몇 kg 몇 g일까요?`, (a, b)=>`강아지의 무게는 <b>${a}</b>, 고양이의 무게는 <b>${b}</b>이에요.<br>강아지는 고양이보다 몇 kg 몇 g 더 무거울까요?`];
const wordCalc = (n, unit, op, list) => r => { const [a, b] = op === '+' ? addPair(r, true) : subPair(r, true), f = r.pick(list);
  return LQ(n, 'word', unit, word(f(T(unit, a), T(unit, b))), op === '+' ? a + b : a - b, `📖 ${T(unit, a)}, ${T(unit, b)}`, op === '+' ? sumExp(unit, a, b) : subExp(unit, a, b), calcSrc(unit, op, a, b)); };

const STUFF_V = [['물병','주전자'], ['꽃병','냄비'], ['그릇','물통']], STUFF_W = [['지우개','풀'], ['가위','필통'], ['자석','색연필']];
const F = {
  /* ① 들이 비교 · 단위 */
  l1cups: r => { const [x, y] = r.pick(STUFF_V), a = r.int(3, 10), b = r.until(()=>r.int(3, 10), v=>v !== a), d = Math.abs(a - b), m = a > b ? x : y;
    return qq({u:1, cat:'calc', html: ask(`물을 모양과 크기가 같은 컵에 옮겨 담았어요. ${m}에는 ${m === x ? y : x}보다 물이 몇 컵 더 들어가나요?`) + pic(rows([[x, a], [y, b]])), ans:d, unit:'컵', brief:`${x} ${a}컵, ${y} ${b}컵`, exp:`${Math.max(a, b)} − ${Math.min(a, b)} = <b>${d}컵</b>`}); },
  l1read: r => { const v = r.until(()=>100*r.int(1, 9), x=>x !== 700 && x !== 500);
    return qq({u:1, cat:'calc', html: ask('비커에 담긴 물의 양은 몇 mL인가요?') + pic(jug(v)), ans:v, unit:'mL', brief:'비커 눈금 읽기', exp:`작은 눈금 한 칸은 100 mL, ${v/100}칸이면 <b>${v} mL</b>`}); },
  l1read2: r => { const v = r.until(()=>100*r.int(11, 29), x=>x % 1000 && !SECRET.L.includes(x)), n = Math.ceil(v/1000);
    return LQ(1, 'calc', 'L', ask('물은 모두 몇 L 몇 mL인가요?') + pic(Array.from({length:n}, (_, k)=>jug(Math.min(1000, v - k*1000))).join(' ')), v, `비커 ${n}개의 눈금 읽기`, `가득 찬 1 L 비커 ${Math.floor(v/1000)}개와 ${v % 1000} mL → <b>${T('L', v)}</b>`, {kind:'read', u:'L', v, form:'both'}); },
  l1small: mk1.toSmall(1, 'L'), l1both: mk1.toBoth(1, 'L'), l1cmp: mk1.cmp(1, 'L'), l1max: mk1.max(1, 'L'), l1unit: mk1.unit(1, LW_UNIT_V),
  /* ② 들이 덧셈 · 뺄셈 */
  l2add: mk1.add(2, 'L'), l2sub: mk1.sub(2, 'L'), l2whole: mk1.whole(2, 'L'), l2wrong: mk1.wrong(2, 'L'), l2blank: mk1.blankAdd(2, 'L'),
  l2wadd: wordCalc(2, 'L', '+', W_ADD_L), l2wsub: wordCalc(2, 'L', '-', W_SUB_L),
  /* ③ 무게 비교 · 단위 */
  l3stones: r => { const [x, y] = r.pick(STUFF_W), a = r.int(3, 10), b = r.until(()=>r.int(3, 10), v=>v !== a), d = Math.abs(a - b), m = a > b ? x : y, o = m === x ? y : x;
    return qq({u:3, cat:'calc', html: ask(`저울로 재었더니 무게가 바둑돌의 수와 같았어요. ${m}${J(m, '은', '는')} ${o}보다 바둑돌 몇 개만큼 더 무거운가요?`) + pic(rows([[x, a], [y, b]], true)), ans:d, unit:'개', brief:`${x} ${a}개, ${y} ${b}개`, exp:`${Math.max(a, b)} − ${Math.min(a, b)} = <b>${d}개</b>`}); },
  l3read: r => { const v = r.until(()=>100*r.int(1, 9), x=>x !== 500);
    return qq({u:3, cat:'calc', html: ask('저울이 가리키는 무게는 몇 g인가요?') + pic(dial(v)), ans:v, unit:'g', brief:'저울 눈금 읽기', exp:`작은 눈금 한 칸은 100 g, ${v/100}칸이면 <b>${v} g</b>`}); },
  l3read2: r => { const v = r.until(()=>100*r.int(11, 19), x=>x !== 1400);
    return LQ(3, 'calc', 'kg', ask('저울이 가리키는 무게는 몇 kg 몇 g인가요?') + pic(dial(v)), v, '저울 눈금 읽기 (몇 kg 몇 g)', `1 kg을 지나 작은 눈금 ${(v - 1000)/100}칸 → <b>${T('kg', v)}</b>`, {kind:'read', u:'kg', v, form:'both'}); },
  l3small: mk1.toSmall(3, 'kg'), l3both: mk1.toBoth(3, 'kg'), l3cmp: mk1.cmp(3, 'kg'), l3max: mk1.max(3, 'kg'), l3unit: mk1.unit(3, LW_UNIT_W),
  l3ton: r => { const w = r.int(2, 9), back = r() < .5;
    return qq({u:3, cat:'idea', html: ask('□ 안에 알맞은 수를 써넣으세요.') + big(back ? `${w*1000} kg = ${BOX} t` : `${w} t = ${BOX} kg`), ans:back ? w : w*1000, unit:back ? 't' : 'kg', brief:back ? `${w*1000} kg = □ t` : `${w} t = □ kg`, exp:`1 t = 1000 kg이니까 <b>${w} t = ${w*1000} kg</b>`}); },
  /* ④ 무게 덧셈 · 뺄셈 */
  l4add: mk1.add(4, 'kg'), l4sub: mk1.sub(4, 'kg'), l4whole: mk1.whole(4, 'kg'), l4wrong: mk1.wrong(4, 'kg'), l4blank: mk1.blankAdd(4, 'kg'),
  l4wadd: wordCalc(4, 'kg', '+', W_ADD_K), l4wsub: wordCalc(4, 'kg', '-', W_SUB_K),
  /* ⑤ 활용 */
  l5est: r => { const [ic, item, ans, opts] = r.pick([...LW_EST_V, ...LW_EST_W]); return choiceQ(5, 'cmp', ask(`${ic} ${item}`), opts, opts.indexOf(ans), item.replace(/에 가장 가까운.*$/, ' 어림하기'), `실제 크기를 떠올리면 약 <b>${ans}</b>`); },
  l5near: r => { const liq = r() < .5, u = liq ? 'L' : 'kg', real = r.int(2, 6)*1000 + 100*r.int(2, 7), ds = r.until(()=>[50*r.int(1, 9), 50*r.int(1, 9), 50*r.int(1, 9)], a=>new Set(a).size === 3), g = ds.map((d, k)=>real + (k % 2 ? -d : d)), nm = r.shuffle(['민지', '준호', '서윤']), ans = ds.indexOf(Math.min(...ds)), S = LW_U[u].small;
    return choiceQ(5, 'cmp', ask(`${liq ? '들이' : '무게'}가 <b>${T(u, real)}</b>인 ${liq ? '물통을' : '상자를'} 어림했어요. 가장 가깝게 어림한 사람을 골라 보세요.`) + mid(nm.map((x, k)=>`${x} 약 ${T(u, g[k])}`).join('<br>')), nm, ans, `가장 가까운 어림 · ${T(u, real)}`, `차이는 ${nm.map((x, k)=>`${x} ${ds[k]} ${S}`).join(', ')} → <b>${nm[ans]}</b>`); },
  l5cups: r => { const c = r.pick([200, 250, 500]), w = r.int(1, 3), n = w*1000/c;
    return qq({u:5, cat:'think', html: word(`들이가 <b>${w} L</b>인 물통에 물을 가득 채우려고 해요.<br>들이가 <b>${c} mL</b>인 컵으로 적어도 몇 번 부어야 할까요?`), ans:n, unit:'번', brief:`📖 ${w} L, ${c} mL`, exp:`${c} mL씩 ${1000/c}번이면 1 L, ${w} L는 <b>${n}번</b>`}); },
  l5bag: r => { const bag = 100*r.int(5, 9), book = r.until(()=>100*r.int(11, 39), x=>x % 1000 && (x % 1000) + bag > 1000 && (x + bag) % 1000), all = bag + book;
    return LQ(5, 'word', 'kg', word(`빈 가방의 무게는 <b>${bag} g</b>이에요. 책을 넣고 재었더니 <b>${T('kg', all)}</b>이 되었어요.<br>책의 무게는 몇 kg 몇 g일까요?`), book, `📖 ${T('kg', all)}, ${bag} g`, subExp('kg', all, bag), calcSrc('kg', '-', all, bag)); },
  l5truck: r => { const cap = r.int(1, 3), a = r.until(()=>50*r.int(6, cap*20 - 3), x=>x % 1000 && x !== 650);
    return qq({u:5, cat:'word', html: word(`<b>${cap} t</b>까지 실을 수 있는 트럭에 짐을 <b>${a} kg</b> 실었어요.<br>짐을 몇 kg 더 실을 수 있을까요?`), ans:cap*1000 - a, unit:'kg', brief:`📖 ${cap} t, ${a} kg`, exp:`${cap} t = ${cap*1000} kg, ${cap*1000} − ${a} = <b>${cap*1000 - a} kg</b>`}); },
  l5three: r => { const [a, b, c] = r.until(()=>[100*r.int(12, 28), 100*r.int(11, 25), 100*r.int(5, 19)], ([a, b, c])=>a % 1000 && b % 1000 && c % 1000 && (a % 1000) + (b % 1000) > 1000 && a + b - c > 1000 && (a + b - c) % 1000 && (a + b) % 1000), v = a + b - c;
    return LQ(5, 'word', 'L', word(`물통에 물이 <b>${T('L', a)}</b> 있어요. 물을 <b>${T('L', b)}</b> 더 붓고, <b>${T('L', c)}</b>를 화분에 주었어요.<br>남은 물은 몇 L 몇 mL일까요?`), v, `📖 물통에 남은 물`, `${T('L', a)} + ${T('L', b)} = ${T('L', a + b)}<br>${T('L', a + b)} − ${T('L', c)} = <b>${T('L', v)}</b>`, calcSrc('L', '-', a + b, c)); },
  l5blank: r => { const [a, b] = subPair(r, true), A = lwSplit(a), C = a - b;
    return qq({u:5, cat:'think', html: ask('□ 안에 알맞은 수를 써넣으세요.') + mid(`${BOX} kg ${A.s} g − ${T('kg', b)} = ${T('kg', C)}`), ans:A.w, unit:'kg', brief:`□ kg ${A.s} g − ${T('kg', b)}`, exp:`거꾸로 더하면 ${sumExp('kg', C, b)} → □ = <b>${A.w}</b>`}); },
};
const BP_UNIT = [
  ['l1cups'], ['l1read2'], ['l1small'], ['l1both'], ['l1unit'], ['l1cmp'], ['l2add',0], ['l2add',1], ['l2sub',1], ['l2wadd'],
  ['l3read2'], ['l3small'], ['l3ton'], ['l3max'], ['l4add',1], ['l4sub',1], ['l4wsub'], ['l5near'], ['l5cups'], ['l5blank'],
];
const BP_SUB = {
  1: [['l1cups'], ['l1read'], ['l1read2'], ['l1small'], ['l1small'], ['l1both'], ['l1both'], ['l1unit'], ['l1cmp'], ['l1max']],
  2: [['l2add',0], ['l2add',1], ['l2add',2], ['l2sub',0], ['l2sub',1], ['l2sub',2], ['l2whole'], ['l2wadd'], ['l2wsub'], ['l2blank']],
  3: [['l3stones'], ['l3read'], ['l3read2'], ['l3small'], ['l3both'], ['l3both'], ['l3ton'], ['l3unit'], ['l3cmp'], ['l3max']],
  4: [['l4add',0], ['l4add',1], ['l4add',2], ['l4sub',0], ['l4sub',1], ['l4whole'], ['l4wrong'], ['l4wadd'], ['l4wsub'], ['l4blank']],
  5: [['l5est'], ['l5near'], ['l5near'], ['l5cups'], ['l5bag'], ['l5bag'], ['l5truck'], ['l5three'], ['l5blank'], ['l5blank']],
};
return {UNITS, UNIT_TIP, CAT_TIP, F, BP_UNIT, BP_SUB};
})();
