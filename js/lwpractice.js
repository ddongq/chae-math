/* =========================================================
   lwpractice.js — 들이·무게 바다: 원리(직접 만지기) · 따라 풀기 · 연습 · 보물섬 · 보물상자 보조
   말하기·문제 줄·보기 버튼·기다리기 도구(fsay fsetQ fnext fchips fask fnow fdone fwait fq FQUIET)는 fracpractice.js 것을 같이 쓴다.
   모든 활동은 시작할 때 화면 세대(SG)를 올리고 아래 버튼을 비운다.
   ========================================================= */
const lwK = (u, a, b) => u + lwJ(u, a, b);   // 단위 + 조사: lwK('mL','이','가') → 'mL가'
const lwUnit = q => q.kind === 'count' ? (q.tool === 'cup' ? '컵' : '개') : undefined;
const lwAnsTxt = q => {
  const e = lwExpect(q);
  if (q.kind === 'cmp') return `<b>${lwTxt(q.u, q.a, q.fa)} ${e.v} ${lwTxt(q.u, q.b, q.fb)}</b>`;
  if (e.form === 'pick') return `<b>${e.v}</b>`;
  if (q.kind === 'count' && q.tool !== 'cup') return `<b>${q.a > q.b ? q.names[0] : q.names[1]}</b>${J(q.a > q.b ? q.names[0] : q.names[1], '이', '가')} 바둑돌 <b>${e.v}개</b>만큼 더 무거워!`;
  if (q.kind === 'count') return `<b>${q.a > q.b ? q.names[0] : q.names[1]}</b>${J(q.a > q.b ? q.names[0] : q.names[1], '이', '가')} <b>${e.v}${lwUnit(q)}</b> 더 많아!`;
  return `<b>${e.form === 'both' ? lwTxt(q.u, e.w*1000 + e.s) : `${e.v} ${LW_U[q.u].small}`}</b>`;
};
// 틀렸을 때 루퍼드 말 (원리·따라 풀기·보물섬에서만)
function lwWrongMsg(type, q){
  const U = LW_U[q.u] || {}, S = U.small, G = U.big;
  switch (type){
    case 'zero': return q.kind === 'conv' && q.to === 'both' ? `1000 ${lwK(S, '이', '가')} 몇 번 들어 있는지 먼저 보고, 남은 수를 ${S} 칸에 써 봐.`
                                                             : `1 ${G} = <b>1000 ${S}</b>! ${lwK(G, '을', '를')} 1000이 몇 개인지로 바꾼 다음 ${lwK(S, '을', '를')} 더해 봐.`;
    case 'carry': return `${S}끼리 더해서 <b>1000이 넘었어</b>. 1000 ${S}${lwJ(S, '을', '를')} 1 ${G}${lwJ(G, '으로', '로')} 올리고, ${G} 칸에 1을 더해 줘!`;
    case 'borrow': return `${S}끼리 뺄 수 없을 때는 1 ${G}${lwJ(G, '을', '를')} <b>1000 ${S}</b>${lwJ(S, '으로', '로')} 바꿔서 빼. ${G} 칸은 1 줄어들어!`;
    case 'read': return q.u === 'L' ? '큰 눈금 500까지 작은 눈금이 5칸이야. 작은 눈금 <b>한 칸은 100 mL</b>!' : '0부터 500 g까지 작은 눈금이 5칸이야. 작은 눈금 <b>한 칸은 100 g</b>!';
    case 'op': return q.op === '+' ? '두 양을 <b>더하는</b> 문제야!' : '큰 양에서 <b>빼는</b> 문제야!';
    case 'same': return `값은 맞아! 그런데 ${S} 칸이 1000을 넘었어. 1000 ${lwK(S, '을', '를')} 1 ${lwK(G, '으로', '로')} 바꿔 써 볼까?`;
    default: return q.kind === 'conv' ? lwWrongMsg('zero', q) : q.kind === 'num' ? `1 ${G} = <b>1000 ${S}</b>! ${S}${lwJ(S, '으로', '로')} 바꿔서 다시 계산해 봐.` : q.kind === 'count' ? '많은 쪽에서 적은 쪽을 빼 봐!' : `${S}끼리, ${G}끼리 천천히 다시 해 봐.`;
  }
}

/* ---------- 입력판 ---------- */
// 문제 하나의 답 받기. lim번 틀리면 정답을 채워 보여 주고 끝
async function lwAsk(alive, pad, q, o={}){
  const e = lwExpect(q), lim = o.lim || 2; let tries = 0, first = null, sames = 0;
  while (alive()){
    fnow({wait:'pad', ans:e, q});
    const v = await pad.wait('답을 써요', {form:e.form, u:q.u, unit:lwUnit(q)}); fdone(); if (!alive()) return null;
    const type = lwDiagnose(q, v);
    if (type === 'ok'){ pad.mark(true); SFX.right(); return {ok:true, tries, first}; }
    if (type === 'same'){
      if (++sames >= 3){ fsay(`값은 맞아! 이렇게 쓰면 돼: ${lwAnsTxt(q)}`, 'explain'); pad.set(e); await fwait(1600); return {ok:true, tries:Math.max(1, tries), first}; }
      fsay(fq(lwWrongMsg('same', q), '값은 맞아! 다른 모양으로 다시 써 볼까?'), 'think'); await fwait(600); continue; }
    tries++; first = first || type; pad.mark(false); SFX.wrong();
    if (tries >= lim){ fsay(fq(`${lwWrongMsg(type, q)}<br>`, '') + `정답은 ${lwAnsTxt(q)}`, 'comfort'); pad.set(e); await fwait(1800); return {ok:false, tries, first}; }
    fsay(fq(lwWrongMsg(type, q), QW), 'comfort'); await fwait(700); if (!alive()) return null;
  }
  return null;
}
// 수 하나 받기 (장면 속 질문)
async function lwNum(alive, pad, ans, why, unit='', lim=2){
  let t = 0;
  while (alive()){
    fnow({wait:'pad', ans:{form:'small', v:ans}, q:{kind:'num'}});
    const r = await pad.wait('몇일까?', {unit}); fdone(); if (!alive()) return null;
    if (r.v === ans){ pad.mark(true); SFX.right(); return t === 0 ? true : 'fix'; }
    t++; pad.mark(false); SFX.wrong();
    if (t >= lim){ fsay(`${why}<br>정답은 <b>${ans}${unit ? ' ' + unit : ''}</b>!`, 'comfort'); pad.set({form:'small', v:ans}); await fwait(1500); return false; }
    fsay(why, 'comfort'); await fwait(600); if (!alive()) return null;
  }
  return null;
}
// 보기 고르기 문제 (연습은 QW만, 따라 풀기·보물섬은 why)
async function lwPick(u, opts, ans, mis, why, where){
  let tries = 0;
  while (u.alive()){
    fnow({wait:'opt', ans:String(ans)});
    const v = await fchips(where || u.svg.parentNode, opts); fdone(); if (!u.alive()) return null;
    if (v === ans){ SFX.right(); return {ok:true, tries, first:tries ? mis : null}; }
    tries++; SFX.wrong();
    if (tries >= u.lim){ fsay(fq(`${why} `, '') + `정답은 <b>${ans}</b>!`, 'comfort'); await fwait(1700); return {ok:false, tries, first:mis}; }
    fsay(fq(why, QW), 'comfort'); await fwait(500);
  }
  return null;
}
// 누르기: want를 모두 한 번씩 누르면 끝. act(i) = 누를 때 하는 일
function lwTapAll(obj, want, act){
  const done = new Set(); fnow({wait:'tap', obj, want:want.slice()});
  return new Promise(res=>{ obj.tappable(true); obj.onTap(async i=>{
    if (!want.includes(i) || done.has(i)) return; done.add(i); SFX.pop();
    await act(i); if (done.size === want.length){ obj.tappable(false); fdone(); fwait(250).then(res); } }); });
}

/* ---------- 원리 장면 판 ---------- */
function lwCtx(alive, badge){
  const S = FracScene.open(badge), eq = mk('freq', null, null, '', null, S.pr);
  const withPad = async run => { eq.style.display = 'none'; const pad = new LwPad(S.pr), r = await run(pad); if (!alive()) return r; await fwait(400); pad.box.remove(); eq.style.display = ''; return r; };
  return {S, svg:S.svg, alive, cap(h){ fsetQ(h, ''); }, show(h){ eq.innerHTML = h; },
    num:(ans, why, unit)=>withPad(p=>lwNum(alive, p, ans, why, unit)), ask:q=>withPad(p=>lwAsk(alive, p, q))};
}

/* ---------- 덧셈·뺄셈 장면 (들이·무게 공용): 그림 먼저 → 같은 문제를 단위 칸 세로셈으로 ---------- */
async function lwAddPic(c, u, a, b){
  const U = LW_U[u], A = lwSplit(a), B = lwSplit(b), ss = A.s + B.s, S = U.small, G = U.big;
  c.cap(`${lwTxt(u, a)} + ${lwTxt(u, b)}`);
  const X = LwScene.Bank(c.svg, u, {x:40, y:70, name:lwTxt(u, a)}), Y = LwScene.Bank(c.svg, u, {x:40, y:330, name:lwTxt(u, b)});
  X.big(A.w); Y.big(B.w); await Promise.all([X.small(A.s), Y.small(B.s)]); if (!c.alive()) return;
  fsay(`두 양을 모아 보자. 먼저 작은 단위 <b>${S}끼리</b>!`, 'cheer');
  await fnext(c.alive, `${S}끼리 모으기`); if (!c.alive()) return;
  SFX.swoosh(); await Promise.all([X.small(ss), Y.small(0)]); if (!c.alive()) return;
  fsay(`이번엔 큰 단위 <b>${G}끼리</b> 모아!`, 'cheer');
  await fnext(c.alive, `${G}끼리 모으기`); if (!c.alive()) return;
  SFX.swoosh(); Y.g.remove(); X.nm.textContent = '모은 양'; X.big(A.w + B.w);
  if (ss >= 1000){
    c.show(`<div class=mid>${A.w + B.w} ${G} ${ss} ${S}</div><div class=sm>${S} 칸이 <b>1000을 넘었어요</b></div>`);
    fsay(`${ss} ${S} 안에는 <b>1000 ${S}</b>${lwJ(S, '이', '가')} 들어 있어. 1000 ${S}${lwJ(S, '은', '는')} <b>1 ${G}</b>! 바꿔 볼까?`, 'surprise');
    await fnext(c.alive, `1000 ${S} → 1 ${G}`); if (!c.alive()) return;
    SFX.ppyong(); X.big(A.w + B.w + 1, A.w + B.w); await X.small(ss - 1000); if (!c.alive()) return;
  }
  fsay('그럼 모두 얼마일까?', 'think');
  const q = {kind:'calc', u, op:'+', a, b}, r = await c.ask(q); if (!c.alive()) return;
  c.show(`<div class=lwbig>${lwTxt(u, a + b)}</div>${ss >= 1000 ? `<div class=sm>1000 ${lwK(S, '이', '가')} 모이면<br><b>1 ${G}</b>${lwJ(G, '으로', '로')} 바뀌어요.</div>` : `<div class=sm>${S}끼리, ${G}끼리 더해요.</div>`}`);
  fsay(`${r && r.ok ? '맞아! ' : ''}모두 <b>${lwTxt(u, a + b)}</b>${lwJ(lwTxt(u, a+b), '이야', '야')}.${ss >= 1000 ? ` 새로 생긴 빨간 1 ${G}${lwJ(G, '을', '를')} 잊지 마!` : ''}`, 'explain');
}
async function lwSubPic(c, u, a, b){
  const U = LW_U[u], A = lwSplit(a), B = lwSplit(b), S = U.small, G = U.big;
  c.cap(`${lwTxt(u, a)} − ${lwTxt(u, b)}`);
  const X = LwScene.Bank(c.svg, u, {x:40, y:180, name:lwTxt(u, a)}); X.big(A.w); await X.small(A.s); if (!c.alive()) return;
  let w = A.w, s = A.s;
  if (A.s < B.s){
    fsay(`${lwTxt(u, b)}${lwJ(lwTxt(u, b), '을', '를')} 덜어 낼 거야. ${s} ${S}에서 <b>${B.s} ${S}</b>${lwJ(S, '을', '를')} 바로 뺄 수 있을까?`, 'think');
    await fask(c.alive, ['뺄 수 있어', '뺄 수 없어'], '뺄 수 없어', ()=>`${s}${fjo(s, '은', '는')} ${B.s}보다 작아!`, String, c.S.pl); if (!c.alive()) return;
    fsay(`${lwK(S, '이', '가')} 모자라! 1 ${G}짜리 하나를 눌러서 <b>1000 ${S}</b>${lwJ(S, '으로', '로')} 바꿔 봐.`, 'cheer');
    await new Promise(res=>{ fnow({wait:'tap', obj:X, want:[w-1], pick:true}); X.tappable(true); X.onTap(async ()=>{ X.tappable(false); fdone(); SFX.ppyong(); w--; s += 1000; X.big(w); await X.small(s); res(); }); }); if (!c.alive()) return;
    c.show(`<div class=mid>${lwTxt(u, a)}<br>= ${w} ${G} ${s} ${S}</div><div class=sm>1 ${G} = 1000 ${S}</div>`);
    fsay(`이제 ${w} ${G} <b>${s} ${S}</b>! 충분히 뺄 수 있어.`, 'praise');
  } else fsay(`${S}끼리, ${G}끼리 덜어 내 보자!`, 'cheer');
  await fnext(c.alive, `${B.s} ${S} 덜어 내기`); if (!c.alive()) return;
  SFX.swoosh(); X.nm.textContent = '남은 양'; await X.small(s - B.s); if (!c.alive()) return;
  await fnext(c.alive, `${B.w} ${G} 덜어 내기`); if (!c.alive()) return;
  SFX.swoosh(); X.big(w - B.w); fsay('남은 양은 얼마일까?', 'think');
  const r = await c.ask({kind:'calc', u, op:'-', a, b}); if (!c.alive()) return;
  c.show(`<div class=lwbig>${lwTxt(u, a - b)}</div><div class=sm>${A.s < B.s ? `${S}끼리 뺄 수 없으면<br>1 ${lwK(G, '을', '를')} 1000 ${lwK(S, '으로', '로')} 바꿔요.` : `${S}끼리, ${G}끼리 빼요.`}</div>`);
  fsay(`${r && r.ok ? '맞아! ' : ''}남은 양은 <b>${lwTxt(u, a - b)}</b>!`, 'explain');
}
// 세로셈 단계. num(ans, why, unit) = 수 받기. 돌려줌 {ok, tries, first}
async function lwFormSteps(svg, alive, num, u, op, a, b, o={}){
  const U = LW_U[u], A = lwSplit(a), B = lwSplit(b), S = U.small, G = U.big, F = LwScene.VForm(svg, u, op, a, b, o);
  let bad = 0; const step = async (k, ans, unit, why) => { F.ask(k); const r = await num(ans, why, unit); if (r !== true) bad++; F.unask(); };
  if (op === '+'){
    const ss = A.s + B.s, up = ss >= 1000 ? 1 : 0;
    fsay(`<b>${S} 칸</b>부터! ${A.s} + ${B.s}${fjo(B.s, '은', '는')}?`, 'think'); await step('rs', ss, S, `${A.s}에 ${B.s}${fjo(B.s, '을', '를')} 더해 봐.`); if (!alive()) return null;
    if (up){ F.put('rs', ss - 1000 || '000'); F.put('cw', 1); SFX.ppyong(); fsay(`1000 ${S}${lwJ(S, '은', '는')} 빨간 <b>1</b>로 올리고, ${S} 칸에는 <b>${ss - 1000}</b>만 남겨.<br>${G} 칸은 1 + ${A.w} + ${B.w}?`, 'explain'); }
    else { F.put('rs', ss); fsay(`이제 <b>${G} 칸</b>! ${A.w} + ${B.w}${fjo(B.w, '은', '는')}?`, 'think'); }
    await step('rw', A.w + B.w + up, G, up ? `받아올린 빨간 <b>1</b>도 같이 더해 줘!` : `${A.w}에 ${B.w}${fjo(B.w, '을', '를')} 더해 봐.`); if (!alive()) return null; F.put('rw', A.w + B.w + up);
  } else {
    let w = A.w, s = A.s;
    if (A.s < B.s){
      fsay(`${S} 칸을 봐. ${A.s}에서 ${B.s}${fjo(B.s, '을', '를')} 뺄 수 없어. ${G} 칸에서 <b>1 ${G}</b>${lwJ(G, '을', '를')} 빌려 오자!`, 'think');
      await fnext(alive, `1 ${G} 빌려 오기`); if (!alive()) return null;
      w--; s += 1000; F.strike('aw'); F.put('cw', w); F.strike('as'); F.put('cs', s); SFX.slash();
      fsay(`${G} 칸은 <b>${w}</b>${fjo(w, '이', '가')} 되고, ${S} 칸은 1000이 더해져 <b>${s}</b>! 그럼 ${s} − ${B.s}${fjo(B.s, '은', '는')}?`, 'explain');
    } else fsay(`<b>${S} 칸</b>부터! ${s} − ${B.s}${fjo(B.s, '은', '는')}?`, 'think');
    await step('rs', s - B.s, S, `${s}에서 ${B.s}${fjo(B.s, '을', '를')} 빼 봐.`); if (!alive()) return null; F.put('rs', s - B.s);
    fsay(`이제 <b>${G} 칸</b>! ${w} − ${B.w}${fjo(B.w, '은', '는')}?`, 'think');
    await step('rw', w - B.w, G, A.s < B.s ? `1 ${G}${lwJ(G, '을', '를')} 빌려줬으니까 ${A.w}${fjo(A.w, '이', '가')} 아니라 <b>${w}</b>에서 빼야 해!` : `${w}에서 ${B.w}${fjo(B.w, '을', '를')} 빼 봐.`); if (!alive()) return null; F.put('rw', w - B.w);
  }
  return {ok:bad < 2, tries:bad, first:null};
}
async function lwFormScene(c, u, op, a, b){
  c.cap(`세로셈으로 ${lwTxt(u, a)} ${op === '+' ? '+' : '−'} ${lwTxt(u, b)}`);
  const r = await lwFormSteps(c.svg, c.alive, c.num, u, op, a, b); if (!c.alive() || !r) return;
  const t = lwTxt(u, op === '+' ? a + b : a - b);
  c.show(`<div class=lwbig>${t}</div><div class=sm>그림으로 한 것과 똑같아요!</div>`);
  fsay(`답은 <b>${t}</b>! 그림에서 바꾼 1 ${LW_U[u].big}${lwJ(LW_U[u].big, '이', '가')} 세로셈의 빨간 숫자야.`, 'praise');
}
async function lwCalcSum(c, u){
  const U = LW_U[u], S = U.small, G = U.big; c.cap('정리!');
  const F = LwScene.VForm(c.svg, u, '+', 1800, 1500); F.put('cw', 1); F.put('rw', 3); F.put('rs', 300);
  c.show(`<div class=sm><b>더하기</b><br>${S}끼리 더해 1000이 넘으면<br>1 ${G}${lwJ(G, '으로', '로')} 받아올려요.</div><div class=sm><b>빼기</b><br>${S}끼리 뺄 수 없으면<br>1 ${G}${lwJ(G, '을', '를')} 1000 ${S}${lwJ(S, '으로', '로')} 받아내려요.</div>`);
  fsay(`<b>같은 단위끼리</b> 계산하고, 1000 ${S}${lwJ(S, '이', '가')} 1 ${G}${lwJ(G, '이라는', '라는')} 것만 기억하면 돼!`, 'explain');
}

/* ---------- 비교 장면 (컵·바둑돌) ---------- */
function lwRows(svg, q){
  return q.names.map((name, k)=>LwScene.Row(svg, {y:170 + k*190, name, n:k ? q.b : q.a, tool:q.tool}));
}
async function lwFillRows(alive, R){ for (const r of R){ await lwTapAll(r, [0], ()=>r.fill()); if (!alive()) return; } }

const LW_LESSON = {};
/* ---------- 섬 0 · 물 붓기 섬 ---------- */
LW_LESSON[0] = [
  // 1. 같은 컵으로 옮겨 담아 비교
  async c => {
    c.cap('물병과 주전자, 어느 쪽에 물이 더 많이 들어갈까요?');
    const q = {kind:'count', tool:'cup', names:['물병', '주전자'], a:5, b:7}, R = lwRows(c.svg, q);
    fsay('눈으로 봐서는 잘 모르겠지? 물병과 주전자를 차례로 눌러서 <b>똑같은 컵</b>에 물을 옮겨 담아 봐!', 'cheer');
    await lwFillRows(c.alive, R); if (!c.alive()) return;
    fsay('어느 쪽 물이 더 많을까?', 'think');
    await fask(c.alive, ['물병', '주전자'], '주전자', ()=>'컵이 몇 개인지 세어 봐!', String, c.S.pl); if (!c.alive()) return;
    fsay('주전자에는 물병보다 몇 컵 더 들어갈까?', 'think');
    await c.num(2, '7컵에서 5컵을 빼 봐!', '컵'); if (!c.alive()) return;
    c.show(`<div class=mid>주전자가 <b>2컵</b> 더!</div><div class=sm>그릇에 가득 담을 수 있는 양을<br><b>들이</b>라고 해요.</div>`);
    fsay('주전자가 <b>2컵</b>만큼 더 들어가. 이렇게 그릇에 담을 수 있는 양을 <b>들이</b>라고 해.', 'explain');
  },
  // 2. 컵 크기가 다르면
  async c => {
    c.cap('같은 주전자인데 컵 수가 달라요');
    const A = LwScene.Row(c.svg, {y:170, name:'주전자', n:4, tool:'cup'}), B = LwScene.Row(c.svg, {y:370, name:'주전자', n:7, tool:'cup'});
    fsay('민지와 준호가 <b>같은 주전자</b>의 물을 옮겨 담았어. 두 주전자를 눌러 봐!', 'cheer');
    await lwTapAll(A, [0], ()=>A.fill(true)); if (!c.alive()) return; await lwTapAll(B, [0], ()=>B.fill()); if (!c.alive()) return;
    fsay('민지는 4컵, 준호는 7컵이래. 왜 다를까?', 'think');
    await fask(c.alive, ['컵 크기가 달라서', '물이 줄어들어서'], '컵 크기가 달라서', ()=>'같은 주전자라서 물의 양은 똑같아. 컵을 잘 봐!', String, c.S.pl); if (!c.alive()) return;
    c.show(`<div class=mid>컵이 다르면<br>수가 달라져요</div><div class=sm>누가 재어도 똑같은<br><b>약속된 단위</b>가 필요해요.</div>`);
    fsay('컵 크기가 다르면 수가 달라져. 그래서 누가 재어도 똑같은 <b>단위</b>를 약속했어!', 'explain');
  },
  // 3. 1 L 와 1 mL
  async c => {
    c.cap('들이의 단위: 리터와 밀리리터');
    const K = LwScene.Jug(c.svg, {x:260, y:70, w:220, h:350, name:'1 L 비커'});
    fsay('이 비커에 물을 가득 채우면 <b>1 L</b>, <b>1 리터</b>라고 읽어. 버튼을 눌러 채워 봐!', 'cheer');
    await fnext(c.alive, '💧 물 채우기'); if (!c.alive()) return; SFX.swoosh(); await K.level(1000, 700); if (!c.alive()) return;
    c.show(`<div class=lwbig>1 L</div><div class=mid>1 리터</div><div class=lwbig>1 mL</div><div class=mid>1 밀리리터</div><div class=sm>1 L = <b>1000 mL</b></div>`);
    fsay('더 작은 양은 <b>1 mL</b>, <b>1 밀리리터</b>야. 1 mL가 1000개 모이면 1 L! <b>1 L = 1000 mL</b>.', 'explain');
    await fnext(c.alive, '알겠어 ▶'); if (!c.alive()) return;
    fsay('그럼 욕조에 가득 담긴 물을 재려면 어떤 단위가 편할까?', 'think');
    await fask(c.alive, ['mL', 'L'], 'L', ()=>'욕조에는 물이 아주 많이 들어가. 큰 단위가 편해!', String, c.S.pl); if (!c.alive()) return;
    fsay('욕조처럼 큰 들이는 <b>L</b>, 컵처럼 작은 들이는 <b>mL</b>로 재면 편해.', 'explain');
  },
  // 4. 눈금 읽기
  async c => {
    c.cap('비커의 눈금을 읽어요');
    const K = LwScene.Jug(c.svg, {x:260, y:70, w:220, h:350}); await K.level(400); if (!c.alive()) return;
    fsay('500 mL까지 작은 눈금이 5칸이야. 작은 눈금 <b>한 칸</b>은 몇 mL일까?', 'think');
    await fask(c.alive, ['1 mL', '10 mL', '100 mL'], '100 mL', ()=>'500을 5칸으로 똑같이 나누면 한 칸은?', String, c.S.pl); if (!c.alive()) return;
    fsay('한 칸은 100 mL! 그럼 물은 모두 몇 mL일까?', 'think');
    await c.ask({kind:'read', u:'L', v:400, form:'small'}); if (!c.alive()) return;
    c.show(`<div class=lwbig>400 mL</div><div class=sm>작은 눈금 한 칸 = 100 mL<br>4칸이면 400 mL</div>`);
    fsay('100 mL씩 4칸이니까 <b>400 mL</b>!', 'explain');
  },
  // 5. 1 L보다 많을 때
  async c => {
    c.cap('1 L보다 많은 물');
    const A = LwScene.Jug(c.svg, {x:130, y:100, w:190, h:350, name:'1 L 비커'}), B = LwScene.Jug(c.svg, {x:420, y:100, w:190, h:350, name:'1 L 비커'});
    await Promise.all([A.level(1000), B.level(300)]); if (!c.alive()) return;
    fsay('비커 하나는 가득, 하나는 조금 찼어. 물은 모두 몇 L 몇 mL일까? <b>L 칸</b>부터 써 봐.', 'think');
    await c.ask({kind:'read', u:'L', v:1300, form:'both'}); if (!c.alive()) return;
    c.show(`<div class=lwbig>1 L 300 mL</div><div class=mid>1 리터 300 밀리리터</div>`);
    fsay('1 L보다 300 mL 더 많은 들이는 <b>1 L 300 mL</b>라고 써.', 'explain');
  },
];

/* ---------- 단위 바꾸기 장면 (들이·무게 공용) ---------- */
// 100짜리 10개를 모아 큰 단위 하나
async function lwMakeOne(c, u){
  const U = LW_U[u], S = U.small, G = U.big, liq = u === 'L';
  c.cap(`100 ${S}${lwJ(S, '을', '를')} 모아 1 ${G} 만들기`);
  let put, val = 0;
  if (liq){ const K = LwScene.Jug(c.svg, {x:260, y:70, w:220, h:350, name:'1 L 비커'}); put = v => K.level(v, 260); }
  else { const D = LwScene.Dial(c.svg, {}); put = v => D.turn(v, 260); }
  fsay(liq ? '100 mL 우유갑을 1 L 비커에 부어 보자. 버튼을 눌러 봐!' : '저울에 100 g짜리 추를 하나씩 올려 보자. 버튼을 눌러 봐!', 'cheer');
  for (const [lab, add] of [[liq ? '🥛 100 mL 붓기' : '100 g 올리기', 100], [liq ? '🥛 하나 더' : '하나 더', 100], [liq ? '🥛 하나 더' : '하나 더', 100], ['나머지 한꺼번에', 700]]){
    await fnext(c.alive, lab); if (!c.alive()) return;
    for (let k=0; k<add; k+=100){ val += 100; SFX.tap(); await put(val); if (!c.alive()) return; c.show(`<div class=lwbig>${val} ${S}</div><div class=sm>100 ${S}짜리 <b>${val/100}개</b></div>`); }
  }
  fsay(`1 ${G}${lwJ(G, '이', '가')} 되었어! 100 ${lwK(S, '이', '가')} 모두 몇 개 들어갔을까?`, 'think');
  await c.num(10, `100이 몇 개면 1000일까?`, '개'); if (!c.alive()) return;
  c.show(`<div class=lwbig>1000 ${S}<br>= 1 ${G}</div><div class=sm>100 ${lwK(S, '이', '가')} 10개면 1000 ${S}</div>`);
  fsay(`100 ${S}${lwJ(S, '이', '가')} 10개면 1000 ${S}. 그래서 <b>1 ${G} = 1000 ${S}</b>${lwJ(S, '이야', '야')}!`, 'explain');
}
async function lwToSmall(c, u, v){
  const U = LW_U[u], {w, s} = lwSplit(v), S = U.small, G = U.big;
  c.cap(`${lwTxt(u, v)}${lwJ(lwTxt(u, v), '은', '는')} 몇 ${S}일까요?`);
  const x0 = 370 - (w*110 + 190)/2, B = LwScene.Bank(c.svg, u, {x:x0, y:180, tank:false, gap:110}); B.big(w);
  LwScene.text(c.svg, `+ ${s} ${S}`, x0 + w*110 + 90, 274, 36);
  fsay(`1 ${G}짜리를 하나씩 눌러서 <b>1000 ${S}</b>${lwJ(S, '으로', '로')} 바꿔 봐!`, 'cheer');
  await lwTapAll(B, range(0, w-1), async i=>B.rename(i)); if (!c.alive()) return;
  fsay(`1000이 ${w}개, 거기에 ${s}! 모두 몇 ${S}일까?`, 'think');
  const r = await c.ask({kind:'conv', u, v, to:'small'}); if (!c.alive()) return;
  c.show(`<div class=mid>${lwTxt(u, v)}</div><div class=sm>= ${w*1000} ${S} + ${s} ${S}</div><div class=lwbig>= ${v} ${S}</div>`);
  fsay(`${r && r.ok ? '맞아! ' : ''}${w} ${G}${lwJ(G, '은', '는')} ${w*1000} ${S}, 거기에 ${s} ${S}${lwJ(S, '을', '를')} 더하면 <b>${v} ${S}</b>!`, 'explain');
}
// 0이 끼는 수: 자리표에 놓아 보기
async function lwZero(c, u, v){
  const U = LW_U[u], {w, s} = lwSplit(v), S = U.small, bad = [w*100 + s, w*1000 + s*10], ds = String(v).split('');
  c.cap(`${lwTxt(u, v)}${lwJ(lwTxt(u, v), '은', '는')} 몇 ${S}일까요?`);
  LwScene.text(c.svg, `${w*1000} + ${s}`, 370, 180, 56);
  const P = LwScene.Place(c.svg, {});
  fsay(`조심! ${s}${fjo(s, '은', '는')} 백이 없어. ${w*1000}에 ${s}${fjo(s, '을', '를')} 더하면 얼마일까?`, 'think');
  await fask(c.alive, [bad[0], v, bad[1]], v, x=>x < v ? `${w} ${U.big}${lwJ(U.big, '은', '는')} ${w*1000} ${lwK(S, '이니까', '니까')} 천의 자리까지 있어야 해!` : `${s}${fjo(s, '이', '가')} ${s*10}${fjo(s*10, '으로', '로')} 커져 버렸어!`, x=>`${x} ${S}`, c.S.pl); if (!c.alive()) return;
  for (let i=0;i<4;i++){ P.put(i, ds[i], i === 1); SFX.write(); await fwait(260); if (!c.alive()) return; }
  c.show(`<div class=lwbig>${v} ${S}</div><div class=sm>백의 자리에 아무것도 없으니<br><b style="color:#E5484D">0</b>을 꼭 써요.</div>`);
  fsay(`백의 자리가 비었으니까 <b>0</b>을 써서 <b>${v} ${S}</b>! 0을 빠뜨리면 전혀 다른 양이 돼.`, 'explain');
}
async function lwToBoth(c, u, v){
  const U = LW_U[u], {w, s} = lwSplit(v), S = U.small, G = U.big;
  c.cap(`${v} ${S}${lwJ(S, '은', '는')} 몇 ${G} 몇 ${S}일까요?`);
  await lwTakeOut(c.svg, c.alive, u, v); if (!c.alive()) return;
  fsay(`${G} 칸에는 덩어리 수, ${S} 칸에는 남은 수를 써 봐.`, 'think');
  const r = await c.ask({kind:'conv', u, v, to:'both'}); if (!c.alive()) return;
  c.show(`<div class=mid>${v} ${S}</div><div class=sm>= ${w*1000} ${S} + ${s} ${S}</div><div class=lwbig>= ${lwTxt(u, v)}</div>`);
  fsay(`${r && r.ok ? '맞아! ' : ''}1000이 ${w}개라서 ${w} ${G}, 남은 ${s}${fjo(s, '은', '는')} ${s} ${S}. <b>${lwTxt(u, v)}</b>!`, 'explain');
}
// 1000씩 덜어 내 큰 단위 덩어리로 (원리·따라 풀기 공용)
async function lwTakeOut(svg, alive, u, v){
  const U = LW_U[u], {w} = lwSplit(v), B = LwScene.Bank(svg, u, {x:370 - (w*100 - 36)/2, y:240, tank:false, gap:100}); let left = v;
  const t = LwScene.text(svg, `${v} ${U.small}`, 370, 170, 60);
  fsay(`${v} ${U.small}에서 <b>1000 ${U.small}</b>씩 덜어 내 1 ${U.big}${lwJ(U.big, '으로', '로')} 만들어 보자!`, 'cheer');
  for (let k=1;k<=w;k++){ await fnext(alive, `1000 ${U.small} → 1 ${U.big}`); if (!alive()) return; left -= 1000; SFX.ppyong(); B.big(k, k-1); t.textContent = `${left} ${U.small}`; }
}
async function lwEstScene(c, list, tip){
  c.cap('어림해 봐요');
  for (const q of list){
    const g = FracScene.el('g', {}, c.svg); LwScene.text(g, q.icon, 370, 290, 170);
    fsay(q.item, 'think'); await fask(c.alive, q.opts, q.ans, ()=>tip, String, c.S.pl); if (!c.alive()) return;
    c.show(`<div class=lwbig>${q.icon} 약 ${q.ans}</div>`); fsay(`약 <b>${q.ans}</b>!`, 'praise');
    await fnext(c.alive, '▶'); if (!c.alive()) return; g.remove();
  }
}

/* ---------- 섬 1 · 우유갑 섬 ---------- */
LW_LESSON[1] = [
  c => lwMakeOne(c, 'L'),
  c => lwToSmall(c, 'L', 2300),
  c => lwZero(c, 'L', 4070),
  c => lwToBoth(c, 'L', 3200),
  async c => {
    await lwEstScene(c, [LW_EST_V[0], LW_EST_V[1], LW_EST_V[2]].map(([icon, item, ans, opts])=>({icon, item, ans, opts})), '작은 우유갑이 200 mL, 큰 우유갑이 1 L야. 몇 개쯤 들어갈까?'); if (!c.alive()) return;
    c.show(`<div class=sm><b>어림할 때 떠올려요</b><br>작은 우유갑 = 200 mL<br>큰 우유갑 = 1 L<br>1 L = 1000 mL</div>`);
    fsay('들이를 어림할 때는 <b>작은 우유갑 200 mL</b>, <b>큰 우유갑 1 L</b>를 떠올려 봐. 몇 개쯤인지 생각하면 쉬워!', 'explain');
  },
];
/* ---------- 섬 2 · 주스 섬 ---------- */
LW_LESSON[2] = [
  c => lwAddPic(c, 'L', 1200, 2300),
  c => lwAddPic(c, 'L', 1800, 1500),
  c => lwFormScene(c, 'L', '+', 1800, 1500),
  c => lwSubPic(c, 'L', 3200, 1500),
  c => lwFormScene(c, 'L', '-', 3200, 1500),
  c => lwCalcSum(c, 'L'),
];
/* ---------- 섬 3 · 저울 섬 ---------- */
LW_LESSON[3] = [
  // 1. 바둑돌로 비교
  async c => {
    c.cap('지우개의 무게는 바둑돌 몇 개와 같을까요?');
    const B = LwScene.Balance(c.svg, {}); B.item('지우개'); await B.tilt(-12); if (!c.alive()) return;
    fsay('왼쪽에 지우개를 올렸더니 내려갔어. 오른쪽에 바둑돌을 올려서 <b>평평하게</b> 만들어 봐!', 'cheer');
    for (let k=1;k<=5;k++){ await fnext(c.alive, '⚫ 바둑돌 올리기'); if (!c.alive()) return; B.stones(k); SFX.tap(); await B.tilt(-12 + k*2.4); if (!c.alive()) return; }
    fsay('평평해졌어! 지우개는 바둑돌 <b>5개</b>와 무게가 같아. 이번엔 풀을 재어 볼게.', 'explain');
    await fnext(c.alive, '풀 올리기'); if (!c.alive()) return; c.cap('풀은 지우개보다 얼마나 더 무거울까요?'); B.item('풀'); B.stones(0); await B.tilt(-14); if (!c.alive()) return;
    for (let k=1;k<=8;k++){ B.stones(k); SFX.tap(); await B.tilt(-14 + k*1.75, 160); if (!c.alive()) return; }
    fsay('풀은 바둑돌 <b>8개</b>! 풀은 지우개보다 바둑돌 몇 개만큼 더 무거울까?', 'think');
    await c.num(3, '8개에서 5개를 빼 봐!', '개'); if (!c.alive()) return;
    c.show(`<div class=mid>풀이 바둑돌 <b>3개</b>만큼<br>더 무거워요</div><div class=sm>저울이 내려간 쪽이 더 무거워요.</div>`);
    fsay('풀이 바둑돌 <b>3개</b>만큼 더 무거워. 저울은 <b>무거운 쪽</b>이 내려가!', 'explain');
  },
  // 2. 1 g · 1 kg · 1 t
  async c => {
    c.cap('무게의 단위: 그램, 킬로그램, 톤');
    [['🥚', '달걀 약 60 g', 130], ['🎒', '책가방 약 2 kg', 370], ['🚚', '트럭 약 5 t', 610]].forEach(([e, t, x])=>{ LwScene.text(c.svg, e, x, 280, 110); LwScene.text(c.svg, t, x, 350, 24); });
    c.show(`<div class=mid>1 g · 1 그램</div><div class=mid>1 kg · 1 킬로그램<br>= <b>1000 g</b></div><div class=mid>1 t · 1 톤<br>= <b>1000 kg</b></div>`);
    fsay('가벼운 것은 <b>g</b>, 무거운 것은 <b>kg</b>, 아주 무거운 것은 <b>t</b>으로 재.<br>1 kg = <b>1000 g</b>, 1 t = <b>1000 kg</b>!', 'explain');
    await fnext(c.alive, '알겠어 ▶'); if (!c.alive()) return;
    fsay('코끼리의 무게를 재려면 어떤 단위가 편할까?', 'think');
    await fask(c.alive, ['g', 'kg', 't'], 't', ()=>'코끼리는 자동차보다도 무거워. 가장 큰 단위가 편해!', String, c.S.pl); if (!c.alive()) return;
    fsay('코끼리는 약 4 t! 단위가 하나 커질 때마다 <b>1000배</b>야.', 'praise');
  },
  // 3. 저울 눈금
  async c => {
    c.cap('저울의 눈금을 읽어요');
    const D = LwScene.Dial(c.svg, {}); D.put('🍎'); await D.turn(300); if (!c.alive()) return;
    fsay('0부터 500 g까지 작은 눈금이 5칸이야. 작은 눈금 <b>한 칸</b>은 몇 g일까?', 'think');
    await fask(c.alive, ['1 g', '10 g', '100 g'], '100 g', ()=>'500을 5칸으로 똑같이 나누면 한 칸은?', String, c.S.pl); if (!c.alive()) return;
    fsay('한 칸은 100 g! 그럼 사과의 무게는?', 'think');
    await c.ask({kind:'read', u:'kg', v:300, form:'small'}); if (!c.alive()) return;
    D.put('🍍'); await D.turn(1300); if (!c.alive()) return;
    fsay('이번엔 바늘이 1 kg을 지났어. 파인애플의 무게는 <b>몇 kg 몇 g</b>일까?', 'think');
    await c.ask({kind:'read', u:'kg', v:1300, form:'both'}); if (!c.alive()) return;
    c.show(`<div class=lwbig>1 kg 300 g</div><div class=sm>1 kg을 지나 작은 눈금 3칸<br>→ 300 g 더</div>`);
    fsay('1 kg을 지나 3칸 더 갔으니까 <b>1 kg 300 g</b>!', 'explain');
  },
];
/* ---------- 섬 4 · 가방 섬 ---------- */
LW_LESSON[4] = [
  c => lwMakeOne(c, 'kg'),
  c => lwToSmall(c, 'kg', 2400),
  c => lwZero(c, 'kg', 3060),
  c => lwToBoth(c, 'kg', 3500),
  async c => {
    await lwToSmall(c, 't', 2500); if (!c.alive()) return;
    fsay('t과 kg도 똑같아! <b>1 t = 1000 kg</b>이니까 2 t 500 kg은 2500 kg이야.', 'explain');
  },
  async c => {
    await lwEstScene(c, [LW_EST_W[1], LW_EST_W[0], LW_EST_W[2]].map(([icon, item, ans, opts])=>({icon, item, ans, opts})), '큰 우유갑 하나가 약 1 kg이야. 그것보다 무거울까, 가벼울까?'); if (!c.alive()) return;
    c.show(`<div class=sm><b>어림할 때 떠올려요</b><br>귤 한 개 = 약 100 g<br>큰 우유갑 = 약 1 kg<br>작은 자동차 = 약 1 t</div>`);
    fsay('무게를 어림할 때는 <b>귤 한 개 100 g</b>, <b>큰 우유갑 1 kg</b>을 떠올려 봐!', 'explain');
  },
];
/* ---------- 섬 5 · 택배 섬 ---------- */
LW_LESSON[5] = [
  c => lwAddPic(c, 'kg', 1700, 2600),
  c => lwFormScene(c, 'kg', '+', 1700, 2600),
  c => lwSubPic(c, 'kg', 4300, 1800),
  c => lwFormScene(c, 'kg', '-', 4300, 1800),
  // 딱 떨어지는 kg에서 빼기 (0 g에서 빌려 오기)
  c => lwFormScene(c, 'kg', '-', 4000, 1600),
  c => lwCalcSum(c, 'kg'),
];

/* ---------- 문제 한 개 진행 (연습 · 따라 풀기) ----------
   u = {svg, pl, pad, alive, lim, guided}. 돌려줌 {ok, tries, first} */
const LW_ITEM = {};
LW_ITEM.count = async (q, u) => {
  const cup = q.tool === 'cup';
  fsetQ(cup ? `${q.names[0]}${J(q.names[0], '과', '와')} ${q.names[1]} 중 어느 쪽에 물이 몇 컵 더 들어갈까?` : `${q.names[0]}${J(q.names[0], '과', '와')} ${q.names[1]} 중 어느 것이 바둑돌 몇 개만큼 더 무거울까?`);
  const R = lwRows(u.svg, q);
  fsay(cup ? '그릇을 차례로 눌러 컵에 옮겨 담아 봐!' : '물건을 차례로 눌러 바둑돌로 무게를 재어 봐!', 'cheer');
  await lwFillRows(u.alive, R); if (!u.alive()) return null;
  fsay(cup ? '어느 쪽 물이 더 많을까?' : '어느 것이 더 무거울까?', 'think');
  const p = await lwPick(u, q.names, q.names[q.a > q.b ? 0 : 1], 'other', cup ? '컵의 수를 세어 봐!' : '바둑돌의 수를 세어 봐!'); if (!p) return null;
  fsay(cup ? '몇 컵 더 많을까?' : '바둑돌 몇 개만큼 더 무거울까?', 'think');
  const r = await lwAsk(u.alive, u.pad, q, {lim:u.lim}); if (!r) return null;
  return {ok:p.ok && r.ok, tries:p.tries + r.tries, first:p.first || r.first};
};
LW_ITEM.read = async (q, u) => {
  fsetQ(q.text);
  if (q.u === 'L'){
    const n = Math.ceil(q.v/1000), w = 170, x0 = 370 - (n*w + (n-1)*40)/2;
    await Promise.all(Array.from({length:n}, (_,k)=>LwScene.Jug(u.svg, {x:x0 + k*(w+40), y:90, w, h:360, name:'1 L 비커'}).level(Math.min(1000, q.v - k*1000))));
  } else { const D = LwScene.Dial(u.svg, {}); D.put('📦'); await D.turn(q.v); }
  if (!u.alive()) return null;
  fsay(u.guided ? lwWrongMsg('read', q) + (q.form === 'both' ? ` 가득 찬 1 ${LW_U[q.u].big}${lwJ(LW_U[q.u].big, '은', '는')} ${LW_U[q.u].big} 칸에!` : ' 몇 칸인지 세어 봐.') : '눈금을 읽어 써 봐.', 'think');
  return lwAsk(u.alive, u.pad, q, {lim:u.lim});
};
LW_ITEM.conv = async (q, u) => {
  fsetQ(q.text); const U = LW_U[q.u], {w, s} = lwSplit(q.v);
  if (q.to === 'both'){
    if (u.guided){ await lwTakeOut(u.svg, u.alive, q.u, q.v); if (!u.alive()) return null; fsay(`${U.big} 칸에는 덩어리 수, ${U.small} 칸에는 남은 수를 써 봐.`, 'think'); }
    else { LwScene.text(u.svg, `${q.v} ${U.small}`, 370, 300, 84); fsay('답을 써 봐.', 'think'); }
  } else {
    const gap = Math.min(104, 640/w), B = LwScene.Bank(u.svg, q.u, {x:370 - (w*gap - (gap-64))/2, y:110, tank:false, gap}); B.big(w);
    if (s) LwScene.text(u.svg, `${s} ${U.small}`, 370, 350, 56);
    if (u.guided){ fsay(`1 ${U.big}짜리를 눌러 1000 ${U.small}${lwJ(U.small, '으로', '로')} 바꿔 봐!`, 'cheer'); await lwTapAll(B, range(0, w-1), async i=>B.rename(i)); if (!u.alive()) return null; fsay(`1000이 ${w}개${s ? `, 거기에 ${s}` : ''}! 모두 몇 ${U.small}일까?`, 'think'); }
    else fsay('답을 써 봐.', 'think');
  }
  return lwAsk(u.alive, u.pad, q, {lim:u.lim});
};
LW_ITEM.calc = async (q, u) => {
  fsetQ(q.text);
  if (u.guided){ const r = await lwFormSteps(u.svg, u.alive, (a, why, unit)=>lwNum(u.alive, u.pad, a, why, unit), q.u, q.op, q.a, q.b); if (!r || !u.alive()) return null; u.pad.setup({form:'both', u:q.u}); u.pad.set(lwExpect(q)); return r; }
  LwScene.VForm(u.svg, q.u, q.op, q.a, q.b, {y:90}); lwInk(u.pl); fsay('그림 판에 써 가며 풀어 봐.', 'think');
  return lwAsk(u.alive, u.pad, q, {lim:u.lim});
};
LW_ITEM.cmp = async (q, u) => {
  fsetQ('○ 안에 들어갈 기호는?');
  LwScene.text(u.svg, lwTxt(q.u, q.a, q.fa), 180, 290, 42); LwScene.text(u.svg, lwTxt(q.u, q.b, q.fb), 565, 290, 42);
  FracScene.el('circle', {cx:380, cy:276, r:34, fill:'#FFFDF7', stroke:FracScene.INK, 'stroke-width':3.4}, u.svg);
  fsay('기호를 골라 봐.', 'think');
  return lwPick(u, ['>', '=', '<'], lwExpect(q).v, 'zero', '두 양을 같은 단위로 바꿔서 비교해 봐!');
};
LW_ITEM.unit = async (q, u) => {
  fsetQ(q.text); LwScene.text(u.svg, q.icon, 370, 330, 190); fsay('단위를 골라 봐.', 'think');
  return lwPick(u, q.opts, q.ans, 'unit', '실제 크기를 떠올려 봐!');
};
LW_ITEM.est = async (q, u) => {
  fsetQ(q.text); LwScene.text(u.svg, q.icon, 370, 330, 190); fsay('골라 봐.', 'think');
  return lwPick(u, q.opts, q.ans, 'est', '실제 크기를 떠올려 봐!');
};
const lwItem = (q, u) => { u.pad.clear(); return LW_ITEM[q.kind](q, u); };

/* ---------- 손으로 쓰는 펜 (계산 문제) ---------- */
let LW_INK = null;
function lwInk(pl){ lwInkOff(); pl.classList.add('board'); LW_INK = Object.create(Board.prototype); LW_INK.el = pl; LW_INK.initPen(); }
function lwInkOff(){ if (LW_INK){ LW_INK.destroy(); LW_INK = null; } }
const lwLeft = () => { lwInkOff(); return FracScene.left(); };

/* ---------- 원리 · 따라 풀기 · 연습 ---------- */
async function lwLesson(n, onDone){
  const sg = ++SG, alive = () => sg === SG; clearTimers(); setCtrls();
  const steps = LW_LESSON[n];
  for (let i=0;i<steps.length;i++){
    await steps[i](lwCtx(alive, `장면 ${i+1} / ${steps.length}`)); if (!alive()) return;
    if (i < steps.length-1){ await fnext(alive, '다음 장면 ▶'); if (!alive()) return; }
  }
  Store.mark(n, 'lesson');
  await fnext(alive, '✋ 따라 풀기 ▶'); if (alive()) onDone && onDone();
}
function lwBoard(){ screenEl.innerHTML = ''; fx.innerHTML = ''; const {pr, st} = rightPanel(); return {pr, st, pad:new LwPad(pr)}; }
async function lwGuided(isl, onDone){
  const sg = ++SG, alive = () => sg === SG; clearTimers(); setCtrls();
  const set = LW_SETS.guided[isl], B = lwBoard();
  for (let i=0;i<set.length;i++){
    setCtrls(); B.st.innerHTML = `✋ 따라 풀기 ${i+1} / ${set.length}`;
    const L = lwLeft(), r = await lwItem(set[i], {svg:L.svg, pl:L.pl, pad:B.pad, alive, lim:2, guided:true});
    if (!alive() || !r) return;
    fsay(r.ok ? `${praise()} ${lwAnsTxt(set[i])}` : '괜찮아! 다음 문제에서 다시 해 보자.', r.ok ? 'praise' : 'comfort');
    await fnext(alive, i < set.length-1 ? '다음 문제 ▶' : '다 했어 ▶'); if (!alive()) return;
  }
  Store.mark(isl, 'guided'); fsay('따라 풀기 끝! 이제 혼자서 연습해 보자.', 'cheer');
  await fnext(alive, '✏️ 연습하러 ▶'); if (alive()) onDone && onDone();
}
async function lwPractice(isl, opts={}){
  const sg = ++SG, alive = () => sg === SG; clearTimers(); setCtrls(); FQUIET = true;
  $('bottom').classList.add('pq'); setQ('');
  const base = LW_SETS.practice[isl], data = Store.isl(isl), B = lwBoard(), prog = progDots(B.pr, base.length), results = [];
  let i = 0, extra = 0;
  while (alive()){
    setCtrls();
    const inSet = i < base.length, q = inSet ? base[i] : LW_GEN[isl](); if (!inSet) extra++;
    setProg(prog, results, inSet ? i : -1);
    B.st.innerHTML = inSet ? `✏️ 연습 ${i+1} / ${base.length}` : `✏️ 더 풀기 ${extra}`; FQNO = inSet ? i + 1 : base.length + extra;
    const L = lwLeft(), r = await lwItem(q, {svg:L.svg, pl:L.pl, pad:B.pad, alive, lim:3});
    if (!alive() || !r) return;
    const outcome = r.ok ? (r.tries ? 'fix' : 'ok') : 'no';
    if (r.first) Store.mistake(r.first);
    if (inSet) results[i] = outcome;
    setProg(prog, results, -1);
    Store.ev('solve', {isl, q:q.text, r:outcome, type:r.first, help:outcome === 'no' ? 'sol' : 'none', extra:!inSet});
    if (outcome !== 'no'){ SFX.fanfare(); gemFly(1000, 200); fsay(`${praise()} ${lwAnsTxt(q)}`, 'praise'); }
    if (inSet) i++;
    const setDone = i >= base.length, okN = results.filter(x=>x === 'ok').length;
    if (setDone && !(data.practice && data.practice.done)){ data.practice = {done:true, ok:okN, total:base.length}; Store.save(); }
    if (setDone && inSet) fsay(`${base.length}문제 끝! 한 번에 맞힌 문제 <b>${okN}개</b>. 이제 <b>보물상자</b>를 열 수 있어!`, 'cheer');
    fdone();
    await new Promise(res=>setCtrls(
      setDone ? btn('pill y sm'+(inSet ? ' nudge' : ''), '🎁 보물상자', ()=>{ SG++; setCtrls(); opts.onTreasure && opts.onTreasure(); }) : null,
      btn('pill sm'+(setDone ? '' : ' nudge'), setDone ? '✏️ 더 풀기' : '다음 문제 ▶', ()=>{ setCtrls(); res(); })));
  }
}
function lwPhase(n, key){
  FQ_LOCK = false; FQUIET = false; lwInkOff();
  if (key === 'lesson')   return safe(lwLesson)(n, ()=>openPhase(n, 'guided'));
  if (key === 'guided')   return safe(lwGuided)(n, ()=>openPhase(n, 'practice'));
  if (key === 'practice') return safe(lwPractice)(n, {onTreasure:()=>openPhase(n, 'treasure')});
  if (key === 'wp')    return safe(lwWordProblems)(()=>openPhase(n, 'blank'));
  if (key === 'blank') return safe(lwBlanks)(()=>openPhase(n, 'pour'));
  if (key === 'pour')  return safe(lwPour)(()=>openPhase(n, 'est'));
  if (key === 'est')   return safe(lwEstimate)(()=>openPhase(n, 'treasure'));
}

/* ---------- 섬 6 · 들이·무게 보물섬 ---------- */
const LW_APPLY_NAME = {wp:'📖 문장제', blank:'🔍 빈칸 추리', pour:'🧪 물 옮겨 담기', est:'🎯 어림'};
function lwApplyStart(){ const sg = ++SG, alive = () => sg === SG; clearTimers(); setCtrls(); return {alive, B:lwBoard()}; }
function lwApplyDone(key, onDone){
  FQ_LOCK = false; Store.mark(6, key); SFX.fanfare(); confetti(30, 1220);
  fsay(`<b>${LW_APPLY_NAME[key]}</b> 완료! 끝까지 해냈어, {n} 대장님!`, 'praise');
  setCtrls(btn('pill nudge', '다음 활동 ▶', ()=>{ setCtrls(); onDone && onDone(); }));
}
async function lwWordProblems(onDone){
  const {alive, B} = lwApplyStart(), prog = progDots(B.pr, LW_WP.length), res = [];
  for (let i=0;i<LW_WP.length;i++){
    const w = LW_WP[i]; setProg(prog, res, i); B.st.innerHTML = `📖 문장제 ${i+1} / ${LW_WP.length}`; B.pad.clear();
    FQ_LOCK = false; fsetQ(`${w.icon} ${w.story}`, '문장제'); FQ_LOCK = true;
    const L = lwLeft(); LwScene.text(L.svg, w.icon, 80, 100, 72); lwInk(L.pl);
    fsay('더하는 이야기일까, 빼는 이야기일까? 그림 판에 식을 써 가며 풀어 봐.', 'think');
    const r = await lwAsk(alive, B.pad, w.q, {lim:3}); if (!alive() || !r) return;
    if (r.first) Store.mistake(r.first);
    res[i] = r.ok ? (r.tries ? 'fix' : 'ok') : 'no'; setProg(prog, res, -1);
    fsay(`${r.ok ? praise() : '괜찮아!'} ${w.why}`, r.ok ? 'praise' : 'comfort');
    await fnext(alive, i < LW_WP.length-1 ? '다음 문제 ▶' : '다 했어 ▶'); if (!alive()) return;
  }
  lwInkOff(); lwApplyDone('wp', onDone);
}
async function lwBlanks(onDone){
  const {alive, B} = lwApplyStart(), prog = progDots(B.pr, LW_BLANK.length), res = [];
  for (let i=0;i<LW_BLANK.length;i++){
    const b = LW_BLANK[i]; setProg(prog, res, i); B.st.innerHTML = `🔍 빈칸 추리 ${i+1} / ${LW_BLANK.length}`; B.pad.clear();
    fsetQ(b.text, '빈칸'); const L = lwLeft(); LwScene.text(L.svg, b.text, 340, 130, b.text.length > 24 ? 30 : 38); lwInk(L.pl);
    fsay('□에 들어갈 수를 찾아 써 봐!', 'think');
    const r = await lwNum(alive, B.pad, b.ans, b.hint, b.text.match(/□ (\S+)/)[1]); if (!alive() || r === null) return;
    if (r !== true) Store.mistake(b.mis);
    res[i] = r === true ? 'ok' : r ? 'fix' : 'no'; setProg(prog, res, -1);
    fsay(`${r ? praise() + ' ' : ''}${b.why}`, r ? 'praise' : 'explain');
    await fnext(alive, i < LW_BLANK.length-1 ? '다음 문제 ▶' : '다 했어 ▶'); if (!alive()) return;
  }
  lwInkOff(); lwApplyDone('blank', onDone);
}
// 5 L·3 L 통으로 원하는 양 만들기
const pourName = (m, caps) => { const i = Number(m[m.length-1]), f = Number(m[4]); return m.startsWith('fill') ? `${caps[i]} L 채우기` : m.startsWith('empty') ? `${caps[i]} L 비우기` : `${caps[f]} L → ${caps[i]} L`; };
async function lwPour(onDone){
  const {alive, B} = lwApplyStart(); B.pad.clear(); B.pad.box.style.display = 'none';
  const eq = mk('freq', null, null, '', null, B.pr);
  for (let i=0;i<LW_POUR.length;i++){
    const {caps, goal} = LW_POUR[i]; let st = caps.map(()=>0), n = 0;
    B.st.innerHTML = `🧪 물 옮겨 담기 ${i+1} / ${LW_POUR.length}`;
    fsetQ(`${caps[0]} L 통과 ${caps[1]} L 통만 써서 물 ${goal} L 만들기`, '도전');
    const L = lwLeft(), P = LwScene.Pour(L.svg, caps), row = mk('lwmoves', null, null, '', null, L.pl);
    const info = () => eq.innerHTML = `<div class=sm>만들 양</div><div class=lwbig>${goal} L</div><div class=sm>옮긴 횟수 <b>${n}번</b></div>`; info();
    fsay(`통에 눈금이 없어! 가득 채우기 · 비우기 · 옮기기만 써서 만들어 봐.<br>통 하나에 딱 <b>${goal} L</b>가 담기면 성공!`, 'think');
    while (alive() && !st.includes(goal)){
      fnow({wait:'pour', next:pourName(pourNext(st, caps, goal), caps)});
      const m = await new Promise(res=>{ row.innerHTML = ''; POUR_MOVES.forEach(k=>btn('pill opt', pourName(k, caps), ()=>res(k), row)); }); fdone();
      row.querySelectorAll('button').forEach(b=>b.disabled = true);
      st = pourDo(st, caps, m); n++; info(); SFX.swoosh(); await P.show(st); if (!alive()) return;
      if (!st.includes(goal) && n >= 6 && n % 3 === 0) fsay(`이번엔 <b>${pourName(pourNext(st, caps, goal), caps)}</b>${J(pourName(pourNext(st, caps, goal), caps), '을', '를')} 해 보면 어떨까?`, 'explain');
    }
    if (!alive()) return; row.remove(); SFX.right();
    fsay(`${praise()} ${n}번 만에 <b>${goal} L</b>를 만들었어!`, 'praise');
    await fnext(alive, i < LW_POUR.length-1 ? '다음 도전 ▶' : '다 했어 ▶'); if (!alive()) return;
  }
  lwApplyDone('pour', onDone);
}
async function lwEstimate(onDone){
  const {alive, B} = lwApplyStart(), prog = progDots(B.pr, LW_EST.length), res = []; B.pad.clear(); B.pad.box.style.display = 'none';
  const eq = mk('freq', null, null, '', null, B.pr);
  for (let i=0;i<LW_EST.length;i++){
    const q = LW_EST[i]; setProg(prog, res, i); B.st.innerHTML = `🎯 어림 ${i+1} / ${LW_EST.length}`; eq.innerHTML = '';
    fsetQ(q.text, '어림'); const L = lwLeft(); LwScene.text(L.svg, q.icon, 370, 320, 180);
    fsay('골라 봐!', 'think');
    const r = await lwPick({svg:L.svg, alive, lim:2}, q.opts, q.ans, 'est', q.hint); if (!r || !alive()) return;
    if (r.first) Store.mistake(r.first);
    res[i] = r.ok ? (r.tries ? 'fix' : 'ok') : 'no'; setProg(prog, res, -1); eq.innerHTML = `<div class=mid>${q.why}</div>`;
    fsay(`${r.ok ? praise() : '괜찮아!'} 답은 <b>${q.ans}</b>!`, r.ok ? 'praise' : 'comfort');
    await fnext(alive, i < LW_EST.length-1 ? '다음 문제 ▶' : '다 했어 ▶'); if (!alive()) return;
  }
  lwApplyDone('est', onDone);
}

/* ---------- 보물상자 보조 ---------- */
const LW_MISSION = [{kind:'read', u:'L', v:700}, {kind:'conv', u:'L', v:3050}, {kind:'calc', u:'L', op:'+', a:1700, b:2600}, {kind:'read', u:'kg', v:1400}, {kind:'conv', u:'kg', v:2080}, {kind:'calc', u:'kg', op:'-', a:5000, b:2300}, {kind:'calc', u:'L', op:'-', a:3500, b:1800}];
function lwTreasureSide(n){
  FQ_LOCK = false; const L = lwLeft(), q = LW_MISSION[n], {w, s} = lwSplit(q.v || 0);
  fsetQ(['비커의 물은 몇 mL?', '3 L 50 mL는 몇 mL?', '1 L 700 mL + 2 L 600 mL는 몇 mL?', '저울의 바늘이 가리키는 무게는 몇 g?', '2 kg 80 g은 몇 g?', '5 kg − 2 kg 300 g은 몇 g?', '주스 3 L 500 mL에서 1 L 800 mL를 마시면 남은 양은 몇 mL?'][n], '미션');
  screenEl.appendChild(L.pl);   // 보물상자 바탕 판 위에 보이게
  if (q.kind === 'read' && q.u === 'L') fire(LwScene.Jug(L.svg, {x:260, y:90, w:220, h:380, name:'1 L 비커'}).level(q.v));
  else if (q.kind === 'read'){ const D = LwScene.Dial(L.svg, {}); D.put('📦'); fire(D.turn(q.v)); }
  else if (q.kind === 'conv'){ const B = LwScene.Bank(L.svg, q.u, {x:200, y:130, tank:false, gap:110}); B.big(w); B.tappable(true); B.onTap(i=>B.rename(i)); LwScene.text(L.svg, `${s} ${LW_U[q.u].small}`, 370, 370, 56); }
  else { LwScene.VForm(L.svg, q.u, q.op, q.a, q.b, {y:90}); lwInk(L.pl); }
}
const LW_HINT = ['힌트: 작은 눈금 한 칸은 100 mL', '힌트: 1 L = 1000 mL', '힌트: 먼저 몇 L 몇 mL인지 구하고, mL로 바꿔 봐', '힌트: 1 kg = 1000 g, 작은 눈금 한 칸은 100 g', '힌트: 1 kg = 1000 g', '힌트: 먼저 몇 kg 몇 g인지 구하고, g으로 바꿔 봐', '힌트: 먼저 몇 L 몇 mL인지 구하고, mL로 바꿔 봐'];
const LW_INTRO = ['보물상자 비밀번호는 왼쪽 비커에 담긴 물의 양이야! <b>몇 mL</b>일까?', '비밀번호는 <b>3 L 50 mL</b>를 mL로 바꾼 수야!', '비밀번호는 <b>1 L 700 mL + 2 L 600 mL</b>! 답을 <b>mL로</b> 바꿔서 눌러 봐.', '비밀번호는 저울이 가리키는 무게야! <b>g으로</b> 바꿔서 눌러 봐.', '비밀번호는 <b>2 kg 80 g</b>을 g으로 바꾼 수야!', '비밀번호는 <b>5 kg − 2 kg 300 g</b>! 답을 <b>g으로</b> 바꿔서 눌러 봐.',
  '마지막 보물상자! 비밀번호는 <b>남은 주스의 양</b>이야. <b>mL로</b> 바꿔서 눌러 봐.'];
const LW_HELP = ['같이 생각해 보자! 작은 눈금 한 칸은 <b>100 mL</b>. 바닥부터 몇 칸인지 세어 봐.', '같이 생각해 보자! 1 L 통을 눌러 봐. 1000 mL가 <b>3개</b>, 거기에 50 mL를 더해. 백의 자리는 비어 있어!', '같이 생각해 보자! 700 + 600 = 1300이니까 1 L가 올라가. L 칸은 1 + 1 + 2!', '같이 생각해 보자! 바늘이 1 kg(1000 g)을 지나 <b>몇 칸</b> 더 갔을까?', '같이 생각해 보자! 1 kg 추를 눌러 봐. 1000 g이 <b>2개</b>, 거기에 80 g을 더해. 백의 자리는 비어 있어!', '같이 생각해 보자! 5 kg을 <b>4 kg 1000 g</b>으로 바꿔서 빼 봐.', '같이 생각해 보자! 3 L 500 mL를 <b>2 L 1500 mL</b>로 바꿔서 빼 봐.'];
const LW_WHY = ['(100 mL씩 7칸 = 700 mL)', '(3000 + 50 = 3050 mL)', '(4 L 300 mL = 4300 mL)', '(1 kg 400 g = 1400 g)', '(2000 + 80 = 2080 g)', '(2 kg 700 g = 2700 g)', '(1 L 700 mL = 1700 mL)'];

/* ---------- 부모님 화면 ---------- */
const PARENT_TIPS_LW = {
  0: ['같은 물병인데 컵으로 재면 왜 사람마다 수가 다를까?', '우리 집 컵 중에 200 mL쯤 되는 것은 어느 것일까?'],
  1: ['3 L 50 mL는 왜 350 mL가 아닐까?', '1 L 우유갑으로 욕조를 채우려면 몇 번쯤 부어야 할까?'],
  2: ['700 mL와 600 mL를 더하면 왜 1 L가 새로 생길까?', '200 mL에서 500 mL를 빼려면 어떻게 할까?'],
  3: ['1 g, 1 kg, 1 t은 각각 무엇을 잴 때 편할까?', '저울 바늘이 1 kg을 지나 3칸 더 가면 얼마일까?'],
  4: ['책가방은 몇 kg쯤일까? 저울로 재어 확인해 볼까?', '2500 kg은 몇 t 몇 kg일까?'],
  5: ['5 kg에서 2 kg 300 g을 뺄 때 왜 3 kg 700 g이 아닐까?', '받아내림할 때 왜 100이 아니라 1000을 빌려 올까?'],
  6: ['5 L 통과 3 L 통으로 4 L를 어떻게 만들었는지 설명해 줄래?', '문장제에서 더할지 뺄지 어떻게 알았을까?'],
};
const LW_ADVICE = {
  zero:  '단위를 바꿀 때 0을 빠뜨리거나 더 붙였어요. 우유갑 섬·가방 섬의 "자리표" 장면을 다시 보며, 3 L 50 mL는 3000 + 50이라고 소리 내어 말하게 해 주세요.',
  carry: '작은 단위끼리 더해 1000이 넘었는데 큰 단위로 올리지 않았어요. 주스 섬의 "1000 mL → 1 L" 장면을 다시 보여 주세요.',
  borrow:'받아내림에서 실수했어요. 1 L(1 kg)를 1000 mL(1000 g)로 바꾸면 큰 단위가 1 줄어든다는 점을 그림 장면으로 짚어 주세요.',
  read:  '눈금 한 칸의 크기를 잘못 읽었어요. 큰 눈금 500까지 몇 칸인지 먼저 세고 한 칸이 100인 것을 확인하게 해 주세요.',
  unit:  '알맞은 단위를 고르는 데 실수했어요. 집에 있는 물건에서 mL·L, g·kg이 적힌 것을 함께 찾아보면 좋아요.',
  est:   '어림이 많이 벗어났어요. 작은 우유갑 200 mL, 큰 우유갑 1 L(약 1 kg)를 기준으로 몇 개쯤인지 생각하게 해 주세요.',
  op:    '더할지 뺄지 거꾸로 했어요. 이야기를 끝까지 읽고 "늘어났나, 줄어들었나"를 먼저 말하게 해 주세요.',
  other: '작은 단위끼리, 큰 단위끼리 줄을 맞춰 계산하고 단위를 붙이는 습관을 함께 길러 주세요.',
};
