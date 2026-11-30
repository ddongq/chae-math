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
  unit:'단위분수 크기 거꾸로', part:'분수만큼에서 한 묶음만 구함', other:'기타'};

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
  else if (q.kind === 'unit') q.text = `1/${q.a} 와 1/${q.b} 중 더 큰 것은?`;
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
    2: [fM(12,1,4), fM(15,2,3), fM(20,3,4), fM(20,2,5,'cm'), fM(18,5,6), fM(16,3,8), fM(12,5,6,'cm'), fM(10,4,5)],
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

if (typeof module !== 'undefined') module.exports = { FRAC_MISTAKE_NAME, fracRead, fracExpect, fracDiagnose, amountDiagnose, unitDiagnose, FRAC_SETS, FRAC_GEN, fjo };
