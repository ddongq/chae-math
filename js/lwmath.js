/* =========================================================
   lwmath.js — 들이·무게 바다: 단위 · 기대하는 답 · 실수 진단 · 문제 (화면 없음)
   양은 언제나 작은 단위(mL · g · t 문제는 kg)의 수로 들고 다닌다. 3 L 50 mL = 3050
   문제 모양
     {kind:'count', tool:'cup'|'stone', names:[가,나], a, b}   컵 수·바둑돌 수로 비교 → 몇 개 더
     {kind:'read', u:'L'|'kg', v, max, form:'small'|'both'}     비커·저울 눈금 읽기
     {kind:'conv', u, v, to:'small'|'both'}                     단위 바꾸기
     {kind:'calc', u, op:'+'|'-', a, b}                         덧셈·뺄셈
     {kind:'cmp', u, a, b, fa, fb}                              크기 비교 (>, =, <)
     {kind:'unit'|'est', icon, item, opts, ans}                 알맞은 단위 · 어림 고르기
     {kind:'num', u, v}                                         작은 단위 수 하나 (문장제)
   ========================================================= */
const LW_U = {L:{big:'L', small:'mL'}, kg:{big:'kg', small:'g'}, t:{big:'t', small:'kg'}};
const LW_MISTAKE_NAME = {zero:'단위 바꿀 때 0을 빠뜨리거나 더 붙임', carry:'1000을 큰 단위로 올리지 않음', borrow:'받아내림 실수',
  read:'눈금 한 칸 크기 잘못 읽음', unit:'알맞은 단위 고르기', est:'어림이 많이 벗어남', op:'덧셈·뺄셈 거꾸로', other:'기타'};
const lwSplit = v => ({w:Math.floor(v/1000), s:v % 1000});
function lwTxt(u, v, form='both'){
  const U = LW_U[u], {w, s} = lwSplit(v);
  if (form === 'small') return `${v} ${U.small}`;
  return [w ? `${w} ${U.big}` : '', s || !w ? `${s} ${U.small}` : ''].filter(Boolean).join(' ');
}
// 단위 뒤 조사: 리터·밀리리터는 받침 없음, 그램·킬로그램·톤은 받침 있음
const lwJ = (t, a, b) => /L$/.test(String(t).trim()) ? b : a;

/* ---------- 기대하는 답 · 진단 ---------- */
function lwExpect(q){
  switch (q.kind){
    case 'count': return {form:'small', v:Math.abs(q.a - q.b)};
    case 'read':  return q.form === 'both' ? {form:'both', ...lwSplit(q.v)} : {form:'small', v:q.v};
    case 'conv':  return q.to === 'both' ? {form:'both', ...lwSplit(q.v)} : {form:'small', v:q.v};
    case 'calc':  return {form:'both', ...lwSplit(q.op === '+' ? q.a + q.b : q.a - q.b)};
    case 'cmp':   return {form:'pick', v:q.a > q.b ? '>' : q.a < q.b ? '<' : '='};
    case 'num':   return {form:'small', v:q.v};
    default:      return {form:'pick', v:q.ans};
  }
}
const noZero = t => String(t).replace(/0/g, '');
function lwDiagnose(q, ans){
  const e = lwExpect(q);
  if (e.form === 'pick') return ans.v === e.v ? 'ok' : q.kind === 'cmp' ? 'zero' : q.kind;
  if (e.form === 'small'){
    if (ans.v === e.v) return 'ok';
    if (q.kind === 'read') return 'read';
    return q.kind === 'conv' && ans.v > 0 && noZero(ans.v) === noZero(e.v) ? 'zero' : 'other';
  }
  const {w, s} = ans, tot = w*1000 + s, want = e.w*1000 + e.s;
  if (w === e.w && s === e.s) return 'ok';
  if (tot === want) return 'same';                                  // 3 L 1300 mL처럼 값은 맞음
  if (q.kind === 'read') return 'read';
  if (q.kind === 'conv') return noZero(`${w}${s}`) === noZero(`${e.w}${e.s}`) ? 'zero' : 'other';
  const A = lwSplit(q.a), B = lwSplit(q.b);
  if (q.op === '+'){
    const ss = A.s + B.s, ww = A.w + B.w;
    if (ss >= 1000 && ((w === ww && s === ss - 1000) || (w === ww + 1 && s === ss))) return 'carry';
    return tot === Math.abs(q.a - q.b) ? 'op' : 'other';
  }
  if (tot === q.a + q.b) return 'op';
  if (A.s < B.s){
    const ww = A.w - B.w, lent = A.s + 1000 - B.s;
    if ((w === ww && (s === lent || s === B.s - A.s)) || (w === ww - 1 && (s === B.s - A.s || s === A.s + 100 - B.s))) return 'borrow';
  }
  return 'other';
}

/* ---------- 문제 글 ---------- */
function lwText(q){
  const U = LW_U[q.u];
  if (q.kind === 'count') q.text = `${q.names[0]} ${q.a}${q.tool === 'cup' ? '컵' : '개'}, ${q.names[1]} ${q.b}${q.tool === 'cup' ? '컵' : '개'} 비교하기`;
  else if (q.kind === 'read') q.text = q.u === 'L' ? (q.form === 'both' ? '물은 모두 몇 L 몇 mL일까?' : '물은 몇 mL일까?') : (q.form === 'both' ? '무게는 몇 kg 몇 g일까?' : '무게는 몇 g일까?');
  else if (q.kind === 'conv'){ const from = lwTxt(q.u, q.v, q.to === 'both' ? 'small' : 'both'); q.text = `${from}${lwJ(from, '은', '는')} ${q.to === 'both' ? `몇 ${U.big} 몇 ${U.small}` : `몇 ${U.small}`}일까?`; }
  else if (q.kind === 'calc') q.text = `${lwTxt(q.u, q.a)} ${q.op === '+' ? '+' : '−'} ${lwTxt(q.u, q.b)}`;
  else if (q.kind === 'cmp') q.text = `${lwTxt(q.u, q.a, q.fa)} ○ ${lwTxt(q.u, q.b, q.fb)}`;
  else if (q.kind === 'unit') q.text = `${q.item} □ 안에 알맞은 단위는?`;
  else if (q.kind === 'est') q.text = q.item;
  return q;
}
const lCount = (tool, names, a, b) => lwText({kind:'count', tool, names, a, b});
const lRead = (u, v) => lwText({kind:'read', u, v, max: u === 'kg' ? 2000 : 3000, form: v > 1000 ? 'both' : 'small'});
const lConv = (u, v, to) => lwText({kind:'conv', u, v, to});
const lAdd = (u, a, b) => lwText({kind:'calc', u, op:'+', a, b});
const lSub = (u, a, b) => lwText({kind:'calc', u, op:'-', a, b});
const lCmp = (u, a, b, fa='both', fb='small') => lwText({kind:'cmp', u, a, b, fa, fb});
const lUnit = ([icon, item, ans, opts]) => lwText({kind:'unit', icon, item, ans, opts});
const lEst = ([icon, item, ans, opts]) => lwText({kind:'est', icon, item, ans, opts});

/* ---------- 물건 ---------- */
const VU = ['mL', 'L'], WU = ['g', 'kg', 't'];
const LW_UNIT_V = [
  ['🥛', '컵의 들이는 약 200', 'mL', VU], ['🛁', '욕조의 들이는 약 300', 'L', VU], ['🥄', '숟가락의 들이는 약 10', 'mL', VU],
  ['🧴', '샴푸 통의 들이는 약 600', 'mL', VU], ['🪣', '양동이의 들이는 약 8', 'L', VU], ['🧃', '작은 주스 팩의 들이는 약 180', 'mL', VU],
];
const LW_UNIT_W = [
  ['✏️', '연필의 무게는 약 5', 'g', WU], ['🚚', '트럭의 무게는 약 5', 't', WU], ['🎒', '책가방의 무게는 약 2', 'kg', WU],
  ['🥚', '달걀의 무게는 약 60', 'g', WU], ['🐘', '코끼리의 무게는 약 4', 't', WU], ['🚲', '자전거의 무게는 약 12', 'kg', WU],
];
const LW_EST_V = [
  ['🥛', '컵의 들이에 가장 가까운 것은?', '200 mL', ['2 mL', '200 mL', '20 L']], ['🪣', '양동이의 들이에 가장 가까운 것은?', '8 L', ['8 mL', '80 mL', '8 L']],
  ['🛁', '욕조의 들이에 가장 가까운 것은?', '300 L', ['300 mL', '3 L', '300 L']], ['🥄', '숟가락의 들이에 가장 가까운 것은?', '10 mL', ['10 mL', '1 L', '10 L']],
];
const LW_EST_W = [
  ['🎒', '책가방의 무게에 가장 가까운 것은?', '2 kg', ['2 g', '20 g', '2 kg']], ['🍎', '사과 한 개의 무게에 가장 가까운 것은?', '300 g', ['3 g', '300 g', '30 kg']],
  ['🚗', '자동차의 무게에 가장 가까운 것은?', '2 t', ['2 kg', '20 kg', '2 t']], ['🍉', '수박 한 통의 무게에 가장 가까운 것은?', '6 kg', ['6 g', '6 kg', '6 t']],
];

const LW_SETS = {
  guided: {
    0: [lCount('cup', ['물병', '주전자'], 3, 5), lRead('L', 500), lRead('L', 1300)],
    1: [lConv('L', 1300, 'small'), lConv('L', 2600, 'both'), lConv('L', 5040, 'small')],
    2: [lAdd('L', 1400, 2300), lAdd('L', 2700, 1800), lSub('L', 5300, 2600)],
    3: [lCount('stone', ['지우개', '풀'], 4, 7), lRead('kg', 600), lRead('kg', 1200)],
    4: [lConv('kg', 1500, 'small'), lConv('kg', 3200, 'both'), lConv('t', 3000, 'small')],
    5: [lAdd('kg', 1700, 3500), lSub('kg', 4800, 1500), lSub('kg', 6000, 1400)],
  },
  practice: {
    0: [lCount('cup', ['물병', '주전자'], 5, 8), lRead('L', 300), lUnit(LW_UNIT_V[0]), lRead('L', 1600), lCount('cup', ['꽃병', '냄비'], 6, 4), lRead('L', 900), lUnit(LW_UNIT_V[1]), lRead('L', 2200)],
    1: [lConv('L', 2400, 'small'), lConv('L', 3700, 'both'), lEst(LW_EST_V[0]), lConv('L', 4080, 'small'), lConv('L', 5060, 'both'), lCmp('L', 2040, 2400), lEst(LW_EST_V[1]), lConv('L', 6005, 'small')],
    2: [lAdd('L', 1200, 2300), lAdd('L', 1600, 1700), lSub('L', 4700, 1300), lSub('L', 4300, 1800), lAdd('L', 2650, 1450), lSub('L', 6000, 2400), lAdd('L', 3480, 2740), lSub('L', 4250, 1600)],
    3: [lCount('stone', ['가위', '필통'], 6, 9), lRead('kg', 800), lUnit(LW_UNIT_W[0]), lRead('kg', 1700), lUnit(LW_UNIT_W[1]), lCount('stone', ['자석', '색연필'], 8, 5), lRead('kg', 1100), lUnit(LW_UNIT_W[2])],
    4: [lConv('kg', 3600, 'small'), lConv('kg', 4900, 'both'), lEst(LW_EST_W[0]), lConv('kg', 5030, 'small'), lConv('t', 4000, 'small'), lConv('kg', 7040, 'both'), lCmp('kg', 4060, 4600), lConv('t', 2500, 'both')],
    5: [lAdd('kg', 2300, 1400), lAdd('kg', 1900, 2300), lSub('kg', 5600, 2200), lSub('kg', 4100, 1700), lAdd('kg', 3750, 2650), lSub('kg', 7000, 3200), lSub('kg', 6350, 2800), lAdd('kg', 4580, 2960)],
  },
};

/* ---------- 더 풀기 (무작위, 보물 미션은 피함) ---------- */
const lri = (a, b) => a + Math.floor(Math.random()*(b-a+1));
const lpick = a => a[Math.floor(Math.random()*a.length)];
function lwTwo(lo, hi){ let a, b; do { a = lri(lo, hi); b = lri(lo, hi); } while (a === b); return [a, b]; }
function lwGenRead(u){ let v; do v = 100*lri(1, u === 'kg' ? 19 : 25); while (v % 1000 === 0 || (u === 'L' && v === 700) || (u === 'kg' && v === 1400)); return lRead(u, v); }
function lwGenConv(u){
  let v; do v = lri(1, 9)*1000 + (u === 't' ? 100*lri(1, 9) : Math.random() < .5 ? 10*lri(1, 9) : 50*lri(2, 19)); while ((u === 'L' && v === 3050) || (u === 'kg' && v === 2080));
  return lConv(u, v, Math.random() < .5 ? 'small' : 'both');
}
function lwGenCmp(u){
  const w = lri(1, 8), s = 10*lri(1, 9), a = w*1000 + s, r = Math.random();
  return lCmp(u, a, r < .2 ? a : r < .7 ? w*1000 + s*10 : (w-1)*1000 + 900 + s);
}
function lwGenCalc(u){
  for (;;){
    const step = Math.random() < .6 ? 100 : 50, r = (lo, hi) => step*lri(Math.ceil(lo/step), Math.floor(hi/step));
    if (Math.random() < .5){ const a = r(1100, 5900), b = r(1100, 3900), t = a + b; if (t % 1000 && t < 10000 && a % 1000 && b % 1000 && !(a === 1700 && b === 2600)) return lAdd(u, a, b); }
    else { const a = r(3000, 9500), b = r(1100, 6900), t = a - b; if (t > 1000 && t % 1000 && b % 1000 && !(a === 5000 && b === 2300) && !(a === 3500 && b === 1800)) return lSub(u, a, b); }
  }
}
const LW_GEN = {
  0(){ const r = Math.random(); return r < .25 ? lCount('cup', lpick([['물병','주전자'], ['꽃병','냄비'], ['그릇','물통']]), ...lwTwo(3, 10)) : r < .75 ? lwGenRead('L') : lUnit(lpick(LW_UNIT_V)); },
  1(){ const r = Math.random(); return r < .7 ? lwGenConv('L') : r < .85 ? lwGenCmp('L') : lEst(lpick(LW_EST_V)); },
  2(){ return lwGenCalc('L'); },
  3(){ const r = Math.random(); return r < .25 ? lCount('stone', lpick([['지우개','풀'], ['가위','필통'], ['자석','색연필']]), ...lwTwo(3, 10)) : r < .75 ? lwGenRead('kg') : lUnit(lpick(LW_UNIT_W)); },
  4(){ const r = Math.random(); return r < .5 ? lwGenConv('kg') : r < .7 ? lwGenConv('t') : r < .85 ? lwGenCmp('kg') : lEst(lpick(LW_EST_W)); },
  5(){ return lwGenCalc('kg'); },
};

/* ---------- 보물섬 ---------- */
const LW_WP = [
  {icon:'🧃', story:'오렌지 주스 1 L 800 mL와 포도 주스 1 L 400 mL를 섞었어요. 섞은 주스는 모두 몇 L 몇 mL일까요?', q:lAdd('L', 1800, 1400), why:'1 L 800 mL + 1 L 400 mL = 2 L 1200 mL = <b>3 L 200 mL</b>'},
  {icon:'🎒', story:'빈 가방의 무게는 900 g이에요. 책을 넣고 재었더니 3 kg 200 g이 되었어요. 책의 무게는 몇 kg 몇 g일까요?', q:lSub('kg', 3200, 900), why:'3 kg 200 g − 900 g = 2 kg 1200 g − 900 g = <b>2 kg 300 g</b>'},
  {icon:'🌷', story:'물통에 물이 5 L 있었어요. 꽃밭에 물을 주었더니 1 L 350 mL가 남았어요. 꽃밭에 준 물은 몇 L 몇 mL일까요?', q:lSub('L', 5000, 1350), why:'5 L − 1 L 350 mL = 4 L 1000 mL − 1 L 350 mL = <b>3 L 650 mL</b>'},
  {icon:'🚚', story:'1 t까지 실을 수 있는 트럭에 짐을 650 kg 실었어요. 짐을 몇 kg 더 실을 수 있을까요?', q:{kind:'num', u:'t', v:350, text:'1 t − 650 kg'}, why:'1 t = 1000 kg이니까 1000 − 650 = <b>350 kg</b>'},
];
const LW_BLANK = [
  {text:'□ g = 4 kg 70 g', ans:4070, mis:'zero', hint:'1 kg은 1000 g이야. 4 kg은 몇 g일까? 거기에 70 g을 더해!', why:'4 kg = 4000 g, 거기에 70 g을 더하면 4070 g!'},
  {text:'1 L 600 mL + □ mL = 2 L 100 mL', ans:500, mis:'carry', hint:'2 L 100 mL는 1 L 1100 mL와 같아. 600에 얼마를 더하면 1100이 될까?', why:'600 + 500 = 1100, 1000 mL가 1 L로 올라가서 2 L 100 mL!'},
  {text:'□ kg 400 g − 1 kg 900 g = 3 kg 500 g', ans:5, mis:'borrow', hint:'거꾸로 생각해 봐! 3 kg 500 g에 1 kg 900 g을 더하면 처음 무게가 나와.', why:'3 kg 500 g + 1 kg 900 g = 5 kg 400 g이니까 □는 5!'},
  {text:'2 t 300 kg = □ kg', ans:2300, mis:'zero', hint:'1 t은 1000 kg이야. 2 t은 몇 kg일까? 거기에 300 kg을 더해!', why:'2 t = 2000 kg, 거기에 300 kg을 더하면 2300 kg!'},
];
const LW_EST = [
  {icon:'🍶', text:'200 mL 컵으로 5번쯤 부으면 가득 차는 물병이 있어요. 물병의 들이는 약 얼마일까?', opts:['약 200 mL', '약 1 L', '약 5 L'], ans:'약 1 L', hint:'200 mL씩 5번이면 모두 몇 mL일까?', why:'200 mL가 5번이면 1000 mL = <b>1 L</b>'},
  {icon:'📚', text:'무게가 1 kg 100 g인 책을 민지는 약 1 kg, 준호는 약 1 kg 500 g으로 어림했어요. 더 잘 어림한 사람은?', opts:['민지', '준호'], ans:'민지', hint:'차이가 작을수록 잘 어림한 거야. 수를 비교해 봐!', why:'민지는 100 g, 준호는 400 g 차이가 나니까 <b>민지</b>가 더 가까워'},
  {icon:'🍊', text:'귤 한 개의 무게는 약 100 g이에요. 귤 10개의 무게는 약 얼마일까?', opts:['약 100 g', '약 1 kg', '약 10 kg'], ans:'약 1 kg', hint:'100 g이 10개면 모두 몇 g일까?', why:'100 g이 10개면 1000 g = <b>1 kg</b>'},
  {icon:'🐟', text:'들이가 3 L인 어항을 민지는 약 2 L 900 mL, 준호는 약 3 L 500 mL로 어림했어요. 더 잘 어림한 사람은?', opts:['민지', '준호'], ans:'민지', hint:'차이가 작을수록 잘 어림한 거야. 수를 비교해 봐!', why:'민지는 100 mL, 준호는 500 mL 차이가 나니까 <b>민지</b>가 더 가까워'},
];
// 물 옮겨 담기: caps = 통 크기(L), goal = 만들 양
const LW_POUR = [{caps:[5, 3], goal:2}, {caps:[5, 3], goal:4}];
const POUR_MOVES = ['fill0', 'fill1', 'pour01', 'pour10', 'empty0', 'empty1'];
function pourDo(st, caps, m){
  const s = st.slice(), i = Number(m[m.length-1]);
  if (m.startsWith('fill')) s[i] = caps[i];
  else if (m.startsWith('empty')) s[i] = 0;
  else { const from = Number(m[4]), k = Math.min(s[from], caps[i] - s[i]); s[from] -= k; s[i] += k; }
  return s;
}
// 지금 상태에서 가장 빨리 goal을 만드는 길의 첫 조작
function pourNext(st, caps, goal){
  const seen = new Set([st.join()]); let q = [[st, null]];
  while (q.length){
    const nx = [];
    for (const [s, first] of q){
      if (s.includes(goal)) return first;
      for (const m of POUR_MOVES){ const t = pourDo(s, caps, m), k = t.join(); if (!seen.has(k)){ seen.add(k); nx.push([t, first || m]); } }
    }
    q = nx;
  }
  return null;
}

if (typeof module !== 'undefined') module.exports = { LW_U, LW_MISTAKE_NAME, lwSplit, lwTxt, lwJ, lwExpect, lwDiagnose, LW_SETS, LW_GEN, LW_WP, LW_BLANK, LW_EST, LW_POUR, pourDo, pourNext };
