/* =========================================================
   examfrac.js — 🗼 시험 등대 분수 단원 (3-2 「4. 분수」 + 3-1 분수 복습)
   exam.js 의 examSea('frac')가 이 묶음으로 바꿔 끼운다. 문제 모양 도우미(ask·big·mid·word·qq·BOX·NUMS·SYM)는 exam.js 것,
   분수 계산·진단(fracValue · asMixed · fracValDiagnose · bestMixed …)은 fracmath.js 것을 쓴다.
   분수 답은 kind:'frac', ans:{w,n,d}, want:'exact'(그림·문제대로 정확히) | 'improper'(가분수로) | 'mixed'(대분수로)
   시험에서는 문제가 원하는 답만 정답. 값만 같은 답(2/4 자리에 6/12 = 묶음 대신 개수로 센 답 등)은 오답이고, 다시 풀기에서 이유를 알려 준다.
   ========================================================= */
const fracExamDiag = (q, a) => { const t = q.ans; return fracValDiagnose({kind:'frac', w:t.w||0, n:t.n, d:t.d, want:q.want === 'mixed' ? 'mixed' : 'improper'}, a); };
// 분수 답 채점: 문제가 원하는 답과 똑같아야 정답
function fracExamRight(q, a){
  if (!a || typeof a !== 'object') return false;
  return fracExamDiag(q, a) === 'ok';
}
// 다시 풀기에서 첫 오답에 하는 말
function fracExamTip(q, a){
  if (!a || q.kind !== 'frac') return '';
  const t = q.ans, dg = fracExamDiag(q, a), w = Number(a.w || 0);
  if (w && a.n >= a.d) return '대분수의 분수 부분은 <b>진분수</b>여야 해. 분자가 분모보다 작게 써 봐!';
  if (dg === 'same'){
    if (q.want === 'mixed' && !w) return `값은 맞아! 그런데 문제에서 <b>대분수</b>로 쓰라고 했어.`;
    if (q.want === 'improper' && w) return `값은 맞아! 그런데 문제에서 <b>가분수</b>로 쓰라고 했어.`;
    return `값은 같아! 그런데 그림·문제대로 세면 분모가 <b>${t.d}</b>${fjo(t.d,'이야','야')}. 분모를 ${t.d}${JRO(t.d)} 맞춰 써 봐!${q.cat === 'calc' && q.u === 2 ? ' 개수가 아니라 <b>묶음</b>으로 세어야 해.' : ''}`;
  }
  if (dg === 'swap') return '분자와 분모를 바꿔 쓴 것 같아. 아래가 분모, 위가 분자야!';
  return '';
}
// 시험 답 쓰는 곳: 분수 입력판을 시험 약속(값이 바뀔 때마다 onChange, 다음 ▶ = onNext)에 맞춘 것
class ExamFracPad {
  constructor(parent, o){
    this.o = o; const p = this.p = new FracPad(parent, {});
    p.wait(o.want === 'mixed' ? '자연수부터 써요' : '분모부터 써요', {mixed:!!o.mixed, start:o.want === 'mixed' ? 'w' : 'd'}); p.res = null;
    if (o.val && typeof o.val === 'object'){ p.v = {w:o.val.w ? String(o.val.w) : '', n:String(o.val.n), d:String(o.val.d), one:''}; p.focus = 'n'; p.render(); }
    p.okb.textContent = o.ok || '다음 ▶'; p.okb.classList.add('next');
    const fire = () => o.onChange && o.onChange(this.value());
    const op = p.press.bind(p), od = p.del.bind(p);
    p.press = k => { op(k); fire(); };
    p.del = () => { od(); fire(); };
    p.submit = () => { if (p.locked) return; const v = this.value();
      if (!v && o.ok === '확인'){ if (!p.v.d){ p.focus = 'd'; p.render(); shake(p.cD); } else { p.focus = 'n'; p.render(); shake(p.cN); } return; }   // 다시 풀기: 덜 쓴 칸을 알려 줌
      o.onNext && o.onNext(v); };
    this.hard = false;
    this.disp = p.disp; KEYPAD = p;
  }
  value(){ const v = this.p.v; if (!v.n || !v.d) return null; return {w:Number(v.w || 0), n:Number(v.n), d:Number(v.d)}; }
  mark(ok){
    this.p.mark(ok);
    // 다시 풀기에서 틀리면: 빨간 표시를 잠깐 보여 준 뒤 칸을 비워 새로 쓰게 (이어 붙지 않게)
    if (!ok){ this.p.locked = true;   // 비우는 동안 누른 숫자가 사라지지 않게 잠깐 잠금
      setTimeout(()=>{ const p = this.p; if (this.hard || !p.box.isConnected) return;
        p.v = {n:'', d:'', w:'', one:''}; p.focus = this.o.want === 'mixed' && this.o.mixed ? 'w' : 'd'; p.locked = false; p.render(); }, 700); }
  }
  get locked(){ return this.p.locked; }
  set locked(b){ this.hard = b; this.p.locked = b; const keep = ['ok', 'no'].filter(c=>this.p.disp.classList.contains(c)); this.p.render(); keep.forEach(c=>this.p.disp.classList.add(c)); }
}
// 답 글자 (채점표 · 오답 노트)
const fracAnsHtml = a => `${a.w ? `<b>${a.w}</b>` : ''}${frTxt(a.n, a.d)}`;

const EXAM_FRAC = (function(){
const UNITS = [null,
  {no:'①', name:'분수 알아보기<br>(똑같이 나누기 · 단위분수)', short:'분수 알아보기'},
  {no:'②', name:'분수로 나타내기<br>· 분수만큼은 얼마',       short:'묶음 · 분수만큼'},
  {no:'③', name:'진분수 · 가분수<br>· 대분수',               short:'진분수·가분수·대분수'},
  {no:'④', name:'분모가 같은 분수의<br>크기 비교',            short:'크기 비교'},
  {no:'⑤', name:'분수 활용<br>(문장제 · 추론 · 수직선)',      short:'분수 활용'},
];
const UNIT_TIP = {
  1:'전체를 <b>똑같이</b> 나눈 것만 분수로 말해요. 나눈 수가 분모, 그중 가리킨 수가 분자예요. 단위분수는 분모가 클수록 작아요. (피자 섬)',
  2:'묶음으로 나타낼 때는 <b>개수가 아니라 묶음 수</b>로 세요. 분수만큼은 <b>분모로 나누고 분자만큼</b> 가져와요. (사탕 묶음 섬 · 분수만큼 섬)',
  3:'분자가 분모보다 작으면 진분수, 같거나 크면 가분수. 대분수 ↔ 가분수는 <b>자연수 × 분모 + 분자</b>로 바꿔요. (진분수·가분수 섬 · 대분수 섬)',
  4:'분모가 같으면 <b>분자</b>를, 대분수는 <b>자연수부터</b> 비교해요. 모양이 다르면 한쪽으로 바꿔요. (크기 비교 섬)',
  5:'문제가 원하는 모양(가분수·대분수)을 확인하고, 숫자카드는 <b>가장 큰 수를 자연수</b>에 놓아요. (분수 보물섬)',
};
const CAT_TIP = {
  calc: '그림을 보고 <b>전체를 나눈 수(분모)</b>와 <b>가리킨 수(분자)</b>를 먼저 세어요.',
  idea: '진분수·가분수·대분수의 뜻을 다시 떠올려요. 대분수 ↔ 가분수는 피자 판을 모으고 푸는 장면을 생각해요.',
  cmp:  '분모가 같으면 분자가 큰 쪽이 커요. 대분수는 자연수부터, 단위분수는 분모가 작은 쪽이 커요.',
  word: '문제를 끝까지 읽고 <b>무엇을 분수로</b> 나타내는지, 어떤 모양으로 답하는지 확인해요.',
  think:'수직선은 작은 눈금 한 칸이 얼마인지부터 세고, 숫자카드는 가장 큰 수를 자연수 자리에 놓아요.',
};
/* ---------- 그림 (SVG 글자) ---------- */
const INK = '#6B4A2E', PAINT = '#F47C7C', PIZ = '#FFE08A';
const wedgeD = (cx, cy, r, a0, a1) => `M${cx} ${cy} L${(cx+Math.cos(a0)*r).toFixed(1)} ${(cy+Math.sin(a0)*r).toFixed(1)} A${r} ${r} 0 ${a1-a0 > Math.PI ? 1 : 0} 1 ${(cx+Math.cos(a1)*r).toFixed(1)} ${(cy+Math.sin(a1)*r).toFixed(1)}Z`;
const UNEQ = [1.9, .55, 1.2, .75, 1.5, .6, 1.1, .8];
function pie(p, c, s=110, unequal=false, shift=0){
  const r = s/2 - 3, cx = s/2, cy = s/2, w = Array.from({length:p}, (_,i)=>unequal ? UNEQ[(i + shift*3) % 8] : 1), tot = w.reduce((a,b)=>a+b, 0);
  let a = -Math.PI/2, h = `<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${PIZ}" stroke="${INK}" stroke-width="2.5"/>`;
  if (p === 1) h += c ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${PAINT}" stroke="${INK}" stroke-width="2.5"/>` : '';
  else w.forEach((x, i)=>{ const b = a + x/tot*Math.PI*2; h += `<path d="${wedgeD(cx, cy, r, a, b)}" fill="${i < c ? PAINT : 'none'}" stroke="${INK}" stroke-width="2"/>`; a = b; });
  return h + '</svg>';
}
function bars(num, d, units, w=420, hh=46){
  const gap = 10, uw = (w - gap*(units-1)) / units, pw = uw / d; let h = `<svg width="${w}" height="${hh+4}" viewBox="0 0 ${w} ${hh+4}">`;
  for (let u=0; u<units; u++) for (let k=0; k<d; k++){ const i = u*d + k; h += `<rect x="${(u*(uw+gap) + k*pw).toFixed(1)}" y="2" width="${pw.toFixed(1)}" height="${hh}" fill="${i < num ? PAINT : '#FFF6E0'}" stroke="${INK}" stroke-width="2"/>`; }
  return h + '</svg>';
}
function groups(total, size, red){
  const G = total/size, ic = size <= 3 ? size : size === 4 ? 2 : size <= 6 ? 3 : 5, ir = Math.ceil(size/ic), cs = 26, gw = ic*cs + 14, gh = ir*cs + 14;
  const per = Math.min(G, Math.floor(560 / (gw + 10))), rows = Math.ceil(G / per), W = per*(gw+10), H = rows*(gh+10);
  let h = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
  for (let g=0; g<G; g++){
    const gx = (g % per)*(gw+10), gy = Math.floor(g / per)*(gh+10);
    h += `<rect x="${gx+1}" y="${gy+1}" width="${gw}" height="${gh}" rx="12" fill="none" stroke="#8A5A2B" stroke-width="2.5"/>`;
    for (let k=0; k<size; k++){ const i = g*size + k; h += `<circle cx="${gx + 8 + (k % ic)*cs + cs/2}" cy="${gy + 8 + Math.floor(k/ic)*cs + cs/2}" r="9" fill="${i < red ? '#E5484D' : '#FFB4C8'}" stroke="${INK}" stroke-width="1.6"/>`; }
  }
  return h + '</svg>';
}
function line(max, d, k, w=480){
  const x0 = 24, L = w - 60, n = max*d, step = L / n, y = 46; let h = `<svg width="${w}" height="96" viewBox="0 0 ${w} 96"><path d="M${x0-10} ${y} H${x0+L+20}" stroke="${INK}" stroke-width="3"/>`;
  for (let i=0; i<=n; i++){ const x = x0 + i*step, big = i % d === 0; h += `<path d="M${x} ${y - (big ? 14 : 8)} V${y + (big ? 14 : 8)}" stroke="${INK}" stroke-width="${big ? 3 : 2}"/>`; if (big) h += `<text x="${x}" y="${y+40}" text-anchor="middle" font-size="22" font-weight="900" fill="${INK}">${i/d}</text>`; }
  const ax = x0 + k*step; return h + `<path d="M${ax} 8 L${ax} 28 M${ax-8} 20 L${ax} 30 L${ax+8} 20" stroke="#E5484D" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
}
const pic = h => `<div class=qpic>${h}</div>`;
const F2 = (n, d) => frHtml(n, d);                              // 시험지 큰 분수
const MX = v => `${v.w ? `${v.w}` : ''}${frHtml(v.n, v.d)}`;     // 대분수·가분수 (시험지)
const MXT = v => v.w ? `${v.w}${fjo(v.w,'과','와')} ${v.n}/${v.d}` : `${v.n}/${v.d}`; // 짧은 글 (brief)
const readOf = v => v.w ? mixedRead(v.w, v.n, v.d) : fracRead(v.n, v.d);
const stackX = h => String(h).replace(/(\d+)\/(\d+)/g, (m, a, b)=>frTxt(a, b));   // 풀이 글의 n/d → 위아래 분수
const QQ = o => qq({...o, exp:stackX(o.exp)});
const FQ = (u, cat, html, ans, want, brief, exp, mixed) => QQ({u, cat, kind:'frac', ans, want, mixedPad:!!mixed, html, brief, exp});
const choiceQ = (u, cat, h, ch, ans, brief, ex) => QQ({u, cat, kind:'choice', ans, ch, html: ask(h), brief, exp:ex});
const cmpOf = (a, b) => { const x = fracValue(a).num * b.d, y = fracValue(b).num * a.d; return x > y ? 0 : x === y ? 1 : 2; };
const CMPQ = (u, cat, a, b, brief, ex) => QQ({u, cat, kind:'cmp', ans:cmpOf(a, b), html: ask('두 수의 크기를 비교하여 ○ 안에 &gt;, =, &lt; 중 알맞은 것을 골라 보세요.') + big(`${MX(a)} <span class=qcirc></span> ${MX(b)}`), brief, exp:ex});
const CANDY = [6,8,10,12,15,16,18,20];
const randMixedOrImp = (r, d, mixedOk) => { const num = r.int(1, d*3); return mixedOk && num > d && num % d ? asMixed(num, d) : {w:0, n:num, d}; };

const F = {
  /* ① 분수 알아보기 */
  f1read: (r) => { const p = r.int(3,8), c = r.int(1,p-1), shape = r() < .6 ? pie(p, c, 140) : bars(c, p, 1, 360, 56);
    return FQ(1, 'calc', ask('색칠한 부분은 전체의 얼마인지 분수로 나타내 보세요.') + pic(shape), {w:0, n:c, d:p}, 'exact', `색칠한 부분 · ${c}/${p}`, `전체를 똑같이 ${p}${JRO(p)} 나눈 것 중의 ${c} → ${frTxt(c, p)}`); },
  f1equal: (r) => { const p = r.int(3,6), ans = r.int(0,3), ch = [0,1,2,3].map(k=>pie(k === ans ? p : r.int(3,6), 0, 64, k !== ans, k));   // 똑같지 않은 피자는 모양이 서로 다르게
    return choiceQ(1, 'idea', '똑같이 나누어진 피자를 골라 보세요.', ch, ans, '똑같이 나눈 피자 고르기', '조각의 크기가 모두 같아야 똑같이 나눈 거예요.'); },
  f1unit: (r) => { const a = r.int(2,9), b = r.until(()=>r.int(2,9), x=>x !== a);
    return CMPQ(1, 'cmp', {w:0, n:1, d:a}, {w:0, n:1, d:b}, `1/${a} ○ 1/${b}`, `단위분수는 분모가 작을수록 커요 → ${frTxt(1, a)} <b>${a < b ? '&gt;' : '&lt;'}</b> ${frTxt(1, b)}`); },
  f1name: (r) => { const d = r.int(3,9), n = r.int(1,d-1);
    return FQ(1, 'calc', ask(`<b>${d}분의 ${n}</b>${fjo(n,'을','를')} 분수로 써 보세요.`), {w:0, n, d}, 'exact', `${d}분의 ${n}`, `${d}분의 ${n} → 분모 ${d}, 분자 ${n} → ${frTxt(n, d)}`); },
  f1word: (r) => { const d = r.int(4,8), c = r.int(1,d-2), left = r() < .5;
    return FQ(1, 'word', word(`피자 한 판을 똑같이 <b>${d}조각</b>으로 나누어 <b>${c}조각</b>을 먹었어요.<br>${left ? '남은' : '먹은'} 피자는 전체의 얼마인지 분수로 나타내 보세요.`), {w:0, n:left ? d-c : c, d}, 'exact',      `피자 ${d}조각 중 ${c}조각 · ${left ? '남은' : '먹은'} 부분`, left ? `남은 조각 ${d} − ${c} = ${d-c} → ${frTxt(d-c, d)}` : `${d}조각 중 ${c}조각 → ${frTxt(c, d)}`); },

  /* ② 분수로 나타내기 · 분수만큼 */
  f2group: (r) => { const [t, s, k] = r.until(()=>{ const t = r.pick(CANDY), ds = [2,3,4,5,6].filter(x=>t % x === 0 && t/x >= 3); const s = r.pick(ds); return [t, s, r.int(1, t/s - 1)]; }, v=>v[1]), part = s*k;
    return FQ(2, 'calc', ask(`사탕 ${t}개를 <b>${s}개씩</b> 묶으면 빨간 사탕 ${part}개는 ${t}의 얼마인지 분수로 나타내 보세요.`) + pic(groups(t, s, part)), {w:0, n:k, d:t/s}, 'exact',      `${t}${fjo(t,'을','를')} ${s}씩 묶은 ${part}`, `${s}개씩 묶으면 전체 ${t/s}묶음, 빨간 사탕은 ${k}묶음 → ${frTxt(k, t/s)}`); },
  f2amount: (r) => { const d = r.int(2,6), t = r.until(()=>r.pick(CANDY), x=>x % d === 0 && x/d >= 2), n = r.int(1, d-1);
    return QQ({u:2, cat:'calc', html: ask('□ 안에 알맞은 수를 써넣으세요.') + big(`${t}의 ${F2(n, d)} = ${BOX}`), ans:t/d*n, brief:`${t}의 ${n}/${d}`, exp:`${t} ÷ ${d} = ${t/d} (1/${d}), ${t/d} × ${n} = <b>${t/d*n}</b>`}); },
  f2cm: (r) => { const d = r.pick([2,4,5]), t = r.pick([10,12,16,20].filter(x=>x % d === 0)), n = r.int(1, d-1);
    return QQ({u:2, cat:'calc', html: ask(`<b>${t} cm</b>의 ${F2(n, d)}${fjo(n,'은','는')} 몇 cm인가요?`) + pic(bars(0, d, 1, 420, 40)), ans:t/d*n, unit:'cm', brief:`${t}cm의 ${n}/${d}`, exp:`${t} ÷ ${d} = ${t/d} cm (한 칸), ${t/d} × ${n} = <b>${t/d*n} cm</b>`}); },
  f2word: (r) => { const d = r.int(2,6), t = r.until(()=>r.pick(CANDY), x=>x % d === 0), n = r.int(1, d-1);
    return QQ({u:2, cat:'word', html: word(`구슬 <b>${t}개</b>의 ${F2(n, d)}${fjo(n,'을','를')} 동생에게 주었어요.<br>동생에게 준 구슬은 몇 개일까요?`), ans:t/d*n, unit:'개', brief:`문장제 · ${t}의 ${n}/${d}`, exp:`${t} ÷ ${d} = ${t/d}, ${t/d} × ${n} = <b>${t/d*n}개</b>`}); },
  f2idea: (r) => { const d = r.int(3,6), one = r.int(2,5), n = 1;
    return QQ({u:2, cat:'think', html: ask('□ 안에 알맞은 수를 써넣으세요.') + big(`${BOX}의 ${F2(n, d)} = ${one}`), ans:one*d, brief:`□의 1/${d} = ${one}`, exp:`1/${d}이 ${one}이면 전체는 ${one} × ${d} = <b>${one*d}</b>`}); },

  /* ③ 진분수 · 가분수 · 대분수 */
  f3kind: (r) => { const want = r() < .5 ? 'improper' : 'proper', d = r.int(4,8), pick = () => r.int(1, d*2);
    const nums = r.until(()=>[pick(), pick(), pick(), pick()], a=>new Set(a).size === 4 && a.filter(x=>(x >= d) === (want === 'improper')).length === 1), ans = nums.findIndex(x=>(x >= d) === (want === 'improper'));
    return choiceQ(3, 'idea', `<b>${want === 'improper' ? '가분수' : '진분수'}</b>를 골라 보세요.`, nums.map(x=>frTxt(x, d)), ans, `${want === 'improper' ? '가분수' : '진분수'} 고르기`,
      `분자가 분모보다 작으면 진분수, 같거나 크면 가분수 → ${frTxt(nums[ans], d)}`); },
  f3toMixed: (r) => { const d = r.int(2,8), n = r.until(()=>r.int(d+1, d*3), x=>x % d !== 0 && !(x === 11 && d === 4)), m = asMixed(n, d);
    return FQ(3, 'idea', ask(`가분수를 <b>대분수</b>로 나타내 보세요.`) + big(F2(n, d)), m, 'mixed', `${n}/${d} → 대분수`, `${d}조각씩 모으면 ${m.w}판, 남은 ${m.n}조각 → <b>${m.w}</b>${frTxt(m.n, d)} (${readOf(m)})`, true); },
  f3toImproper: (r) => { const d = r.int(2,8), w = r.int(1,3), n = r.int(1, d-1), num = w*d + n;
    return FQ(3, 'idea', ask(`대분수를 <b>가분수</b>로 나타내 보세요.`) + big(MX({w, n, d})), {w:0, n:num, d}, 'improper', `${MXT({w, n, d})} → 가분수`, `${w} × ${d} + ${n} = ${num} → ${frTxt(num, d)}`, true); },
  f3whole: (r) => { const w = r.int(1,4), d = r.int(2,6);
    return FQ(3, 'idea', ask(`자연수 <b>${w}</b>${fjo(w,'을','를')} 분모가 <b>${d}</b>인 분수로 나타내 보세요.`), {w:0, n:w*d, d}, 'improper', `${w} = □/${d}`, `한 판은 ${d}/${d}, ${w}판이면 ${frTxt(w*d, d)}`); },
  f3pic: (r) => { const d = r.int(3,6), w = r.int(1,2), n = r.int(1, d-1), pies = Array.from({length:w+1}, (_,i)=>pie(d, i < w ? d : n, 100)).join(' ');
    return FQ(3, 'calc', ask('색칠한 부분을 <b>대분수</b>로 나타내 보세요.') + pic(pies), {w, n, d}, 'mixed', `그림 → 대분수 ${MXT({w, n, d})}`, `가득 찬 판 ${w}개와 ${frTxt(n, d)} → <b>${w}</b>${frTxt(n, d)}`, true); },
  f3count: (r) => { const d = r.int(3,6), k = r.until(()=>r.int(d+1, d*3), x=>x % d !== 0), m = asMixed(k, d);
    return FQ(3, 'calc', ask(`${F2(1, d)}이 <b>${k}개</b>인 수를 대분수로 나타내 보세요.`), m, 'mixed', `1/${d}이 ${k}개 → 대분수`, `1/${d}이 ${k}개 = ${frTxt(k, d)} = <b>${m.w}</b>${frTxt(m.n, d)}`, true); },

  /* ④ 크기 비교 (k: 0 진분수 · 1 가분수 · 2 대분수 · 3 가분수와 대분수) */
  f4cmp: (r, k=0) => { const d = r.int(3,9);
    let a, b;
    if (k === 0){ [a, b] = r.until(()=>[r.int(1,d-1), r.int(1,d-1)], v=>v[0] !== v[1]).map(n=>({w:0, n, d})); }
    else if (k === 1){ [a, b] = r.until(()=>[r.int(d, d*3), r.int(d, d*3)], v=>v[0] !== v[1]).map(n=>({w:0, n, d})); }
    else if (k === 2){ a = {w:r.int(1,3), n:r.int(1,d-1), d}; b = r.until(()=>({w:r() < .5 ? a.w : r.int(1,3), n:r.int(1,d-1), d}), x=>x.w !== a.w || x.n !== a.n || r() < .1); }
    else { const m = {w:r.int(1,2), n:r.int(1,d-1), d}, num = fracValue(m).num + r.pick([-1, 0, 1, 2]); a = {w:0, n:Math.max(d+1, num), d}; b = m; if (r() < .5) [a, b] = [b, a]; }
    const e = cmpOf(a, b), hint = k === 3 ? `${MXT(a.w ? a : b)} = ${fracValue(a.w ? a : b).num}/${d}${JRO(fracValue(a.w ? a : b).num)} 바꿔 비교해요` : k === 2 ? '자연수부터, 같으면 분자를 비교해요' : '분모가 같으면 분자가 큰 쪽이 커요';
    return CMPQ(4, 'cmp', a, b, `${MXT(a)} ○ ${MXT(b)}`, `${hint} → <b>${['&gt;', '=', '&lt;'][e]}</b>`); },
  f4max: (r) => { const d = r.int(3,8), big2 = r() < .5;
    const vs = r.until(()=>[0,1,2,3].map(()=>randMixedOrImp(r, d, true)), a=>new Set(a.map(v=>fracValue(v).num)).size === 4);
    const nums = vs.map(v=>fracValue(v).num), ans = nums.indexOf(big2 ? Math.max(...nums) : Math.min(...nums));
    return choiceQ(4, 'cmp', `가장 <b>${big2 ? '큰' : '작은'}</b> 수를 골라 보세요.`, vs.map(v=>v.w ? `<b>${v.w}</b>${frTxt(v.n, d)}` : frTxt(v.n, d)), ans, `가장 ${big2 ? '큰' : '작은'} 수 고르기`,
      `분모가 같으니 모두 분모 ${d}인 분수로 보면 분자는 ${nums.join(', ')} → ${vs[ans].w ? `<b>${vs[ans].w}</b>` : ''}${frTxt(vs[ans].n, d)}`); },
  f4blank: (r) => { const d = r.int(5,9), k = r.int(3, d-1);
    return QQ({u:4, cat:'think', html: ask('□ 안에 들어갈 수 있는 자연수는 모두 몇 개인가요?') + big(`${frHtml('□', d)} &lt; ${F2(k, d)}`), ans:k-1, unit:'개', brief:`□/${d} < ${k}/${d}`, exp:`분자가 ${k}보다 작아야 해요 → 1부터 ${k-1}까지 <b>${k-1}개</b>`}); },

  /* ⑤ 분수 활용 */
  f5word: (r) => { const d = r.pick([3,4,5]), t = r.pick([15,20,24,30].filter(x=>x % d === 0)), n = r.int(1, d-1);
    return QQ({u:5, cat:'word', html: word(`길이가 <b>${t} cm</b>인 끈의 ${F2(n, d)}${JRO(n)} 리본을 만들었어요.<br>리본을 만드는 데 쓴 끈은 몇 cm일까요?`), ans:t/d*n, unit:'cm', brief:`문장제 · ${t}cm의 ${n}/${d}`, exp:`${t} ÷ ${d} = ${t/d}, ${t/d} × ${n} = <b>${t/d*n} cm</b>`}); },
  f5mix: (r) => { const d = r.int(3,6), k = r.until(()=>r.int(d+1, d*3), x=>x % d !== 0), m = asMixed(k, d);
    return FQ(5, 'word', word(`우유를 ${F2(1, d)} L씩 컵에 따랐더니 <b>${k}컵</b>이 되었어요.<br>우유는 모두 몇 L인지 <b>대분수</b>로 나타내 보세요.`), m, 'mixed', `문장제 · 1/${d} L × ${k}컵`, `1/${d}이 ${k}개 = ${frTxt(k, d)} = <b>${m.w}</b>${frTxt(m.n, d)} L`, true); },
  f5cards: (r, small) => { const want = small ?? (r() < .5), cs = r.until(()=>r.shuffle([2,3,4,5,6,7,8,9]).slice(0,3), a=>!(a.includes(2) && a.includes(5) && a.includes(7)) && !(a.includes(3) && a.includes(4) && a.includes(8))).sort((x,y)=>x-y), b = bestMixed(cs, want ? 'min' : 'max');
    return FQ(5, 'think', ask(`숫자카드 <b>${cs.join(', ')}</b>${fjo(cs[2],'을','를')} 한 번씩 모두 써서 가장 <b>${want ? '작은' : '큰'}</b> 대분수를 만들어 보세요.`), b, 'mixed',
      `숫자카드 ${cs.join(' ')} 가장 ${want ? '작은' : '큰'} 대분수`, `가장 ${want ? '작은' : '큰'} 수를 자연수에, 남은 두 수로 진분수 → <b>${b.w}</b>${frTxt(b.n, b.d)}`, true); },
  f5line: (r) => { const d = r.int(2,5), max = d <= 3 ? 3 : 2, k = r.until(()=>r.int(d+1, max*d - 1), x=>x % d !== 0);
    return FQ(5, 'think', ask('화살표가 가리키는 수를 <b>가분수</b>로 나타내 보세요.') + pic(line(max, d, k)), {w:0, n:k, d}, 'improper', `수직선 · ${k}/${d}`, `작은 눈금 한 칸은 1/${d}, 0에서 ${k}칸 → ${frTxt(k, d)}`, true); },
  f5cmpWord: (r) => { const d = r.pick([4,5,6,8]), m = {w:r.int(1,2), n:r.int(1,d-1), d}, num = fracValue(m).num + r.pick([-2,-1,1,2]), imp = {w:0, n:num, d}, longer = num > fracValue(m).num ? 1 : 0;
    const ch = ['빨간 끈', '파란 끈'];
    return choiceQ(5, 'word', `빨간 끈은 ${MX(m)} m, 파란 끈은 ${F2(num, d)} m예요. <b>더 긴</b> 끈을 골라 보세요.`, ch, longer, `${MXT(m)}m vs ${num}/${d}m`,
      `${MXT(m)} = ${fracValue(m).num}/${d} → <b>${ch[longer]}</b>이 더 길어요`); },
};

const BP_UNIT = [
  ['f1read'], ['f1equal'], ['f1unit'], ['f1name'], ['f2group'], ['f2amount'], ['f2cm'], ['f2word'], ['f3kind'], ['f3toMixed'],
  ['f3toImproper'], ['f3whole'], ['f3pic'], ['f4cmp',0], ['f4cmp',2], ['f4cmp',3], ['f4max'], ['f5mix'], ['f5cards'], ['f5line'],
];
const BP_SUB = {
  1: [['f1read'], ['f1read'], ['f1equal'], ['f1equal'], ['f1unit'], ['f1unit'], ['f1name'], ['f1name'], ['f1word'], ['f1word']],
  2: [['f2group'], ['f2group'], ['f2group'], ['f2amount'], ['f2amount'], ['f2cm'], ['f2cm'], ['f2word'], ['f2word'], ['f2idea']],
  3: [['f3kind'], ['f3kind'], ['f3toMixed'], ['f3toMixed'], ['f3toImproper'], ['f3toImproper'], ['f3whole'], ['f3pic'], ['f3pic'], ['f3count']],
  4: [['f4cmp',0], ['f4cmp',1], ['f4cmp',2], ['f4cmp',2], ['f4cmp',3], ['f4cmp',3], ['f4max'], ['f4max'], ['f4blank'], ['f4blank']],
  5: [['f5word'], ['f5word'], ['f5mix'], ['f5mix'], ['f5cards',false], ['f5cards',true], ['f5line'], ['f5line'], ['f5cmpWord'], ['f5cmpWord']],
};
return {UNITS, UNIT_TIP, CAT_TIP, F, BP_UNIT, BP_SUB};
})();
