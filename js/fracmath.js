/* =========================================================
   fracmath.js — 분수 바다: 분수 읽기 · 기대하는 답 · 실수 진단 · 문제 (화면 없음)
   문제 모양
     {kind:'shape', shape:'pizza'|'bar', pieces, colored, task:'read'|'paint'}  그림 보고 분수 / 분수 보고 칠하기
     {kind:'equal', shape, cuts:[{pieces, equal}×3]}                           똑같이 나눈 것 고르기
     {kind:'unit', a, b}                                                       단위분수 1/a, 1/b 중 큰 것
     {kind:'group', total, size, part, task:'read'|'paint'}                    묶음으로 분수 / 분수만큼 묶음 칠하기
     {kind:'amount', total, n, d, unit:'개'|'cm'}                              total의 n/d은 얼마
   ========================================================= */
const FRAC_MISTAKE_NAME = {swap:'분자·분모 바꿔 씀', count:'묶음 대신 개수로 셈', unequal:'똑같이 나누지 않은 것을 분수로 봄',
  unit:'단위분수 크기 거꾸로', part:'분수만큼에서 한 묶음만 구함', mixed:'대분수 ↔ 가분수 바꾸기 실수', kind:'진분수·가분수 구분 혼동',
  compare:'분수 크기 비교 실수', other:'기타'};

// 숫자 끝 받침에 맞는 조사 (0 1 3 6 7 8 은 받침 있음)
const fjo = (n, a, b) => '013678'.includes(String(n).slice(-1)) ? a : b;
const fracRead = (n, d) => `${d}분의 ${n}`;
function fracExpect(q){
  if (q.kind === 'group') return {n:q.part/q.size, d:q.total/q.size};
  return {n:q.colored, d:q.pieces};
}
function fracDiagnose(q, ans){
  const e = fracExpect(q), n = Number(ans.n), d = Number(ans.d);
  if (!(n > 0) || !(d > 0)) return 'other';
  if (n === e.n && d === e.d) return 'ok';
  if (n * e.d === e.n * d) return 'same';
  if (n === e.d && d === e.n) return 'swap';
  if (q.kind === 'group' && n === q.part) return 'count';
  return 'other';
}
function amountDiagnose(q, v){
  const one = q.total / q.d;
  if (v === one * q.n) return 'ok';
  if (q.n > 1 && v === one) return 'part';
  return 'other';
}
const unitDiagnose = (q, pick) => (pick === (q.a < q.b ? 'a' : 'b')) ? 'ok' : 'unit';

/* ---------- 문제 글 ---------- */
const SHAPE_NAME = {pizza:'피자', bar:'초콜릿 막대'};
function withText(q){
  if (q.text) return q;
  if (q.kind === 'shape') q.text = q.task === 'read' ? `${SHAPE_NAME[q.shape]} ${q.pieces}조각 중 ${q.colored}조각` : `${q.colored}/${q.pieces}만큼 칠하기`;
  else if (q.kind === 'equal') q.text = '똑같이 나눈 것은?';
  else if (q.kind === 'unit') q.text = `1/${q.a}과 1/${q.b} 중 더 큰 것은?`;
  else if (q.kind === 'group'){
    const e = fracExpect(q);
    q.text = q.task === 'read' ? `${q.total}${fjo(q.total,'을','를')} ${q.size}씩 묶으면 ${q.part}${fjo(q.part,'은','는')} ${q.total}의 □/□`
                               : `${q.total}의 ${e.n}/${e.d}만큼 칠하기 (${q.size}개씩)`;
  }
  else if (q.kind === 'amount') q.text = `${q.total}${q.unit}의 ${q.n}/${q.d}${fjo(q.n,'은','는')} 몇 ${q.unit}?`;
  return q;
}
const fS = (shape, pieces, colored, task) => withText({kind:'shape', shape, pieces, colored, task});
const fG = (total, size, part, task='read') => withText({kind:'group', total, size, part, task});
const fM = (total, n, d, unit='개') => withText({kind:'amount', total, n, d, unit});
const fU = (a, b) => withText({kind:'unit', a, b});

const FRAC_SETS = {
  guided: {
    0: [fS('pizza',6,5,'paint'), fS('bar',4,3,'paint'), fS('pizza',3,2,'paint')],
    1: [fG(12,2,4), fG(8,4,4), fG(15,3,6)],
    2: [fM(8,3,4), fM(6,2,3), fM(20,3,4,'cm')],
  },
  practice: {
    0: [fS('pizza',4,1,'read'), fS('bar',6,5,'read'), withText({kind:'equal', shape:'pizza', cuts:[{pieces:4,equal:false},{pieces:4,equal:true},{pieces:3,equal:false}]}),
        fS('bar',5,2,'paint'), fU(2,5), fS('pizza',5,3,'read'), fS('pizza',8,5,'paint'), fU(6,3)],
    1: [fG(12,4,8), fG(10,2,6), fG(15,5,10), fG(8,2,6,'paint'), fG(16,4,12), fG(18,6,6), fG(18,3,12,'paint'), fG(20,5,15)],
    2: [fM(12,1,4), fM(15,2,3), fM(20,3,4), fM(20,2,5,'cm'), fM(18,5,6), fM(18,2,3), fM(12,5,6,'cm'), fM(10,4,5)],
  },
};

/* ---------- 더 풀기 (무작위, 보물 미션은 피함) ---------- */
const CANDY_N = [6,8,10,12,15,16,18,20];
const fri = (a, b) => a + Math.floor(Math.random()*(b-a+1));
const fpick = a => a[Math.floor(Math.random()*a.length)];
const FRAC_GEN = {
  0(){
    if (Math.random() < .25){ const a = fri(2,8); let b; do b = fri(2,8); while (b === a); return fU(a, b); }
    let p, c; do { p = fri(2,8); c = fri(1,p-1); } while (p === 8 && c === 3);
    return fS(fpick(['pizza','bar']), p, c, Math.random() < .6 ? 'read' : 'paint');
  },
  1(){
    let t, s, k;
    do { t = fpick(CANDY_N); const ds = [2,3,4,5,6].filter(x=>t % x === 0 && t/x >= 2); s = fpick(ds); k = fri(1, t/s - 1); } while (t === 12 && s === 3 && k === 3);
    return fG(t, s, s*k, Math.random() < .75 ? 'read' : 'paint');
  },
  2(){
    if (Math.random() < .25){ const d = fpick([2,4,5]); const t = fpick([10,12,16,20].filter(x=>x % d === 0)); return fM(t, fri(1,d-1), d, 'cm'); }
    let t, d, n;
    do { d = fri(2,6); t = fpick(CANDY_N.filter(x=>x % d === 0 && x/d >= 2)); n = fri(1,d-1); } while (t === 12 && n === 2 && d === 3);
    return fM(t, n, d);
  },
};

/* =========================================================
   2차 (섬 3~6): 진분수·가분수 · 대분수 · 크기 비교 · 보물섬
   값은 {w, n, d} (w = 자연수 부분, 없으면 0)
     {kind:'count', d, k, want:'improper'|'mixed'}  1/d이 k개인 수
     {kind:'whole', w, d}                            자연수 w를 분모가 d인 분수로
     {kind:'kindAsk', n, d}                          진분수? 가분수?
     {kind:'classify', cards:[[n,d]…]}               진분수·가분수 바구니로 나누기
     {kind:'toMixed', n, d} · {kind:'toImproper', w, n, d}
     {kind:'cmp', a:{w,n,d}, b:{w,n,d}}              분모가 같은 두 수 비교
   ========================================================= */
const mixedRead = (w, n, d) => `${w}${fjo(w,'과','와')} ${d}분의 ${n}`;
const fracValue = x => ({num:(x.w||0)*x.d + x.n, d:x.d});
const kindOf = (n, d) => n < d ? 'proper' : 'improper';
const asMixed = (num, d) => ({w:Math.floor(num/d), n:num % d, d});
// 글로 쓴 수: 대분수는 "2와 3/4", 가분수·진분수는 "7/4" (화면에서는 fsay가 위아래 분수로 바꿈)
const mixTxt = x => x.w ? `${x.w}${fjo(x.w,'과','와')} ${x.n}/${x.d}` : `${x.n}/${x.d}`;
function fracTarget(q){
  if (q.kind === 'count') return q.want === 'mixed' ? {...asMixed(q.k, q.d), want:'mixed'} : {w:0, n:q.k, d:q.d, want:'improper'};
  if (q.kind === 'whole') return {w:0, n:q.w*q.d, d:q.d, want:'improper'};
  if (q.kind === 'toMixed') return {...asMixed(q.n, q.d), want:'mixed'};
  if (q.kind === 'toImproper') return {w:0, n:q.w*q.d + q.n, d:q.d, want:'improper'};
  if (q.kind === 'frac') return {w:q.w||0, n:q.n, d:q.d, want:q.want};
  return null;
}
function fracValDiagnose(q, ans){
  const t = fracTarget(q), w = Number(ans.w||0), n = Number(ans.n), d = Number(ans.d);
  if (!(n > 0) || !(d > 0) || w < 0) return 'other';
  if (w === t.w && n === t.n && d === t.d) return 'ok';
  const tv = fracValue(t), av = fracValue({w, n, d});
  if (av.num * tv.d === tv.num * av.d) return 'same';                       // 값은 같고 모양만 다름
  if (!w && n === t.d && d === t.n) return 'swap';
  if (q.kind === 'toImproper' && !w && d === q.d && (n === q.w + q.n || n === q.w*q.d)) return 'mixed';
  if (q.kind === 'toMixed' && d === q.d && w === t.w) return 'mixed';
  if ((q.kind === 'count' && q.want === 'mixed') && d === q.d && w === t.w) return 'mixed';
  return 'other';
}
function cmpAns(q){
  const a = fracValue(q.a), b = fracValue(q.b), x = a.num*b.d, y = b.num*a.d;
  return x > y ? '>' : x < y ? '<' : '=';
}
const fC  = (d, k, want='improper') => withText2({kind:'count', d, k, want});
const fW  = (w, d) => withText2({kind:'whole', w, d});
const fK  = (n, d) => withText2({kind:'kindAsk', n, d});
const fCl = cards => withText2({kind:'classify', cards});
const fTM = (n, d) => withText2({kind:'toMixed', n, d});
const fTI = (w, n, d) => withText2({kind:'toImproper', w, n, d});
const V = (w, n, d) => ({w, n, d});
const fCmp = (a, b) => withText2({kind:'cmp', a, b});
function withText2(q){
  if (q.kind === 'count') q.text = `1/${q.d}이 ${q.k}개인 수${q.want === 'mixed' ? '를 대분수로' : '는?'}`;
  else if (q.kind === 'whole') q.text = `자연수 ${q.w}${fjo(q.w,'을','를')} 분모가 ${q.d}인 분수로`;
  else if (q.kind === 'kindAsk') q.text = `${q.n}/${q.d}${fjo(q.n,'은','는')} 진분수일까, 가분수일까?`;
  else if (q.kind === 'classify') q.text = '분수 카드를 진분수와 가분수로 나눠 담기';
  else if (q.kind === 'toMixed') q.text = `${q.n}/${q.d}${fjo(q.n,'을','를')} 대분수로`;
  else if (q.kind === 'toImproper') q.text = `${mixTxt(q)}${fjo(q.n,'을','를')} 가분수로`;
  else if (q.kind === 'cmp') q.text = `${mixTxt(q.a)} ○ ${mixTxt(q.b)}`;
  return q;
}
Object.assign(FRAC_SETS.guided, {
  3: [fC(3,5), fK(6,6), fW(2,4)],
  4: [fTM(7,3), fTI(1,2,5), fTM(9,4)],
  5: [fCmp(V(0,2,6), V(0,5,6)), fCmp(V(0,8,3), V(0,7,3)), fCmp(V(1,3,4), V(2,1,4))],
});
Object.assign(FRAC_SETS.practice, {
  3: [fC(3,5), fK(9,4), fW(3,2), fC(5,8), fCl([[2,5],[7,5],[5,5],[4,5],[9,4],[1,3]]), fK(3,8), fC(6,9), fW(1,5)],
  4: [fTM(5,2), fTI(2,1,4), fTM(13,5), fTI(3,2,3), fC(3,8,'mixed'), fTM(17,6), fTI(1,5,6), fTM(8,3)],
  5: [fCmp(V(0,3,5), V(0,4,5)), fCmp(V(0,7,4), V(0,5,4)), fCmp(V(2,1,3), V(1,2,3)), fCmp(V(3,2,7), V(3,5,7)),
      fCmp(V(0,13,6), V(2,1,6)), fCmp(V(2,3,8), V(0,21,8)), fCmp(V(0,11,3), V(3,2,3)), fCmp(V(0,23,6), V(3,4,6))],
});
// 더 풀기: 보물 미션(1/4이 7개, 11/4, 17/5)은 피함
const randVal = (d, mixedOk) => { const num = fri(1, d*3); return mixedOk && num > d && num % d && Math.random() < .5 ? {...asMixed(num, d)} : {w:0, n:num, d}; };
Object.assign(FRAC_GEN, {
  3(){
    const r = Math.random();
    if (r < .4){ let d, k; do { d = fri(2,8); k = fri(1, d*2); } while (d === 4 && k === 7); return fC(d, k); }
    if (r < .7){ let n, d; do { n = fri(1,9); d = fri(2,9); } while (n === 7 && d === 4); return fK(n, d); }
    return fW(fri(1,3), fri(2,6));
  },
  4(){
    if (Math.random() < .55){ let d, n; do { d = fri(2,8); n = fri(d+1, d*3); } while (n % d === 0 || (n === 11 && d === 4)); return fTM(n, d); }
    let w, n, d; do { d = fri(2,8); w = fri(1,3); n = fri(1,d-1); } while (w === 2 && n === 3 && d === 4); return fTI(w, n, d);
  },
  5(){
    let a, b, d;
    do { d = fri(3,8); a = randVal(d, true); b = randVal(d, true); } while ([a, b].some(x=>x.d === 5 && fracValue(x).num === 17) || (fracValue(a).num === fracValue(b).num && Math.random() < .7));
    return fCmp(a, b);
  },
});
// 보물섬 활동
const FRAC_WP = [
  {icon:'🎀', story:'리본 20cm의 3/4으로 꽃을 만들었어요. 꽃을 만드는 데 쓴 리본은 몇 cm일까요?', ans:{type:'num', v:15, unit:'cm'}, why:'20 ÷ 4 = 5 (1/4), 5 × 3 = 15'},
  {icon:'🍕', story:'한 판을 똑같이 6조각으로 자른 피자를 7조각 먹었어요. 먹은 피자는 몇 판인지 대분수로 나타내 보세요.', ans:{type:'frac', w:1, n:1, d:6, want:'mixed'}, why:'6조각이 한 판이니까 7조각은 1판과 1/6'},
  {icon:'🥛', story:'우유를 1/5 L씩 컵에 따랐더니 12컵이 되었어요. 우유는 모두 몇 L인지 가분수로 나타내 보세요.', ans:{type:'frac', w:0, n:12, d:5, want:'improper'}, why:'1/5이 12개면 12/5'},
  {icon:'🧶', story:'빨간 털실은 2와 3/8 m, 파란 털실은 21/8 m예요. 어느 털실이 더 길까요?', ans:{type:'cmp', opts:['빨간 털실','파란 털실','길이가 같아요'], ok:1}, why:'2와 3/8 = 19/8 이니까 21/8이 더 길어'},
];
const FRAC_BLANK = [
  {text:'□/7 < 4/7 에서 □에 들어갈 수 있는 가장 큰 자연수는?', ans:3, mis:'compare', hint:'분모가 같으면 분자가 작을수록 작아. □는 4보다 작아야 해!', why:'분모가 같으면 분자가 작을수록 작아. 4보다 작은 가장 큰 수는 3!'},
  {text:'3과 □/5 > 3과 3/5 에서 □에 들어갈 수 있는 수는? (□/5는 진분수)', ans:4, mis:'compare', hint:'자연수가 같으니 분자를 비교해. □는 분모 5보다 작아야 진분수야!', why:'자연수가 같으니 분자를 비교해. 3보다 크고 5보다 작은 수는 4!'},
  {text:'□/6 = 2 에서 □는?', ans:12, mis:'mixed', hint:'한 판이 6/6이야. 두 판이면 1/6 조각이 몇 개일까?', why:'한 판이 6/6이니까 두 판은 12/6!'},
  {text:'13/□ = 2와 3/5 에서 □는?', ans:5, mis:'mixed', hint:'대분수를 가분수로 바꿔도 분모는 그대로야. 오른쪽 대분수의 분모를 봐!', why:'2와 3/5 = 2 × 5 + 3 = 13 → 13/5!'},
];
const FRAC_LINE = [
  {d:4, max:2, k:7}, {d:3, max:2, k:5}, {d:4, max:3, k:10, mixed:true}, {d:2, max:3, k:5},
];
function bestMixed(cards, goal){
  let best = null;
  const perms = [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
  for (const [i,j,k] of perms){
    const x = {w:cards[i], n:cards[j], d:cards[k]}; if (x.n >= x.d) continue;
    const v = x.w + x.n/x.d;
    if (!best || (goal === 'max' ? v > best.v : v < best.v)) best = {...x, v};
  }
  return best && {w:best.w, n:best.n, d:best.d};
}
const FRAC_CARDS = [{cards:[2,5,7], goal:'max', ans:{w:7, n:2, d:5}}, {cards:[3,4,8], goal:'min', ans:{w:3, n:4, d:8}}];

if (typeof module !== 'undefined') module.exports = { FRAC_MISTAKE_NAME, fracRead, fracExpect, fracDiagnose, amountDiagnose, unitDiagnose, FRAC_SETS, FRAC_GEN, fjo,
  mixedRead, fracValue, kindOf, asMixed, mixTxt, fracTarget, fracValDiagnose, cmpAns, FRAC_WP, FRAC_BLANK, FRAC_LINE, FRAC_CARDS, bestMixed };
