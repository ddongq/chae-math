/* =========================================================
   fracpractice.js — 분수 바다: 원리(직접 만지기) · 따라 풀기 · 연습 · 보물상자 보조
   모든 활동은 시작할 때 화면 세대(SG)를 올리고 아래 버튼을 비운다 → 활동을 바꾸면 지난 흐름은 멈춤
   ========================================================= */

/* ---------- 지금 기다리는 입력 (점검 도구가 읽기만 함) ---------- */
let FRAC_NOW = null, fracWaitId = 0;
const fnow = o => (FRAC_NOW = Object.assign({id:++fracWaitId}, o));
const fdone = () => { if (FRAC_NOW) FRAC_NOW.done = true; };
const fwait = ms => FracScene.wait(INSTANT ? 0 : ms);
const frHtml = (n, d) => `<span class=fr><b class=n>${n}</b><i></i><b class=d>${d}</b></span>`;
const frTxt = (n, d) => `<span class=frs><b class=n>${n}</b><b class=d>${d}</b></span>`;   // 글 속 작은 분수 (교과서처럼 위아래로)
const iya = n => fjo(n, '이야', '야');
// 분수 바다의 말: 글 속 n/d를 위아래로 쌓은 분수로 바꿔 보여 줌
const fsay = (h, f) => {
  if (FQUIET){ const H = fhead(); if (H){ const e = H.querySelector('.fhs'); e.innerHTML = stackFr(h); e.className = 'fhs ' + (f || ''); return; } }   // 연습: 루퍼드 대신 머리 아래 한 줄
  say(stackFr(h), f);
};
// 문제 줄도 n/d를 위아래 분수로
let FQ_LOCK = false;
// 연습문제(2026-12-07): 루퍼드가 풀이 방법·힌트를 말하지 않음. 틀리면 "다시 해 보자"만, 정해진 횟수가 되면 정답만 보여 줌
let FQUIET = false;
const QW = '앗, 아니야! 다시 해 보자.';
const fq = (hint, quiet) => FQUIET ? quiet : hint;   // 보물섬 문장제처럼 문제 줄에 이야기를 고정해 둘 때
let FQNO = 0;   // 연습 문제 번호 (그림 판 머리에 씀)
const stackFr = h => String(h || '').replace(/([\d□]+)\/([\d□]+)/g, (m, a, b)=>frTxt(a, b));
// 연습(FQUIET)일 때 그림 판 머리: 번호 · 문제(큰 글) + 아래 작은 한 줄(무엇을 누를지 · 맞았다/틀렸다)
function fhead(){
  const pl = screenEl.querySelector('.frscene'); if (!pl) return null;
  let h = pl.querySelector('.frhead');
  if (!h){ h = mk('frhead', null, null, `<div class=fhq><b class=fno></b><span class=fqt></span></div><div class=fhs></div>`, null, pl); pl.classList.add('pq'); }
  return h;
}
const fsetQ = (h, tag) => {
  if (FQ_LOCK) return;
  if (FQUIET){ const H = fhead(); if (H){ H.querySelector('.fno').textContent = FQNO ? `${FQNO}.` : ''; H.querySelector('.fqt').innerHTML = stackFr(h); H.querySelector('.fhs').innerHTML = ''; return; } }
  setQ(stackFr(h), tag);
};
const range = (a, b) => Array.from({length:b-a+1}, (_,i)=>a+i);
const firstK = k => range(0, k-1);

/* ---------- 2차: 값 문제(가분수·대분수) ---------- */
const VAL_KINDS = new Set(['count', 'whole', 'toMixed', 'toImproper', 'frac']);
const isValQ = q => VAL_KINDS.has(q.kind);
// 어떤 문제든 입력한 답을 판정 (보물상자도 씀)
const fracJudge = (q, v) => isValQ(q) ? fracValDiagnose(q, v) : fracDiagnose(q, v);
const formName = want => want === 'mixed' ? '대분수' : '가분수';
// 값은 같은 답에 하는 말 (연습·보물상자 공용): 분모가 다르면 분모를, 모양이 다르면 모양을 말해 줌
function fracSameMsg(q, v, sames){
  if (isValQ(q)){ const t = fracTarget(q); if (v && v.d !== t.d && sames < 2) return `맞는 말이야! 그런데 한 판을 <b>${t.d}조각</b>으로 나눴으니까 분모를 <b>${t.d}</b>${JRO(t.d)} 써 볼까?`; }
  return fracWrongMsg(sames >= 2 ? 'same2' : 'same', q);
}
// SVG 안의 대분수·가분수 라벨
function svgVal(svg, x, y, v){
  if (v.w){ const t = FracScene.el('text', {x:x-22, y:y+14, 'text-anchor':'middle', 'font-size':40, 'font-weight':900, fill:FracScene.INK}, svg); t.textContent = v.w; svgFrac(svg, x+12, y, v.n, v.d); }
  else svgFrac(svg, x, y, v.n, v.d);
}

/* ---------- 틀렸을 때 루퍼드 말 ---------- */
function fracWrongMsg(type, q){
  q = q || {};
  if (isValQ(q)){
    const t = fracTarget(q), d = t.d;
    if (type === 'same')  return `맞는 말이야! 값은 같아. 이번엔 <b>${formName(t.want)}</b>로 써 볼까?`;
    if (type === 'same2') return t.want === 'mixed' ? `<b>자연수 칸</b>에 한 판이 몇 개인지 쓰고, 남은 조각을 분수로 써 봐. 분모는 <b>${d}</b>!`
                                                    : `자연수 칸은 비워 두고, 분모 칸에 <b>${d}</b>, 분자 칸에 조각이 모두 몇 개인지 써 봐!`;
    if (type === 'mixed') return q.kind === 'toImproper' ? `한 판은 ${d}/${d}${iya(d)}. ${q.w}판이면 조각이 ${q.w} × ${d}개, 거기에 ${q.n}조각을 더해 봐!`
                                                         : `조각 <b>${d}개</b>가 모이면 한 판(1)! 한 판을 몇 개 만들 수 있는지, 남는 조각은 몇 개인지 세어 봐.`;
    if (type === 'swap')  return '아래 <b>분모</b>는 한 판을 똑같이 나눈 수, 위 <b>분자</b>는 조각의 수야.';
    if (q.kind === 'whole') return `한 판은 ${d}/${d}${iya(d)}. ${q.w}판이면 조각이 모두 몇 개일까?`;
    return `1/${d} 조각이 <b>모두 몇 개</b>인지 세어 봐.`;
  }
  switch (type){
    case 'kind':    return '분자가 분모보다 <b>작으면</b> 진분수(1보다 작아), 분모와 <b>같거나 크면</b> 가분수(1과 같거나 커)야.';
    case 'compare': return '분모가 같으면 <b>분자가 큰 쪽</b>이 커. 대분수는 <b>자연수부터</b> 비교하고, 가분수와 대분수는 한쪽으로 바꿔서 비교해!';
    case 'swap':    return '아래 <b>분모</b>는 전체를 똑같이 나눈 수, 위 <b>분자</b>는 그중 가리킨 수야.';
    case 'count':   return `사탕은 <b>${q.part}개</b>지만, 묶음으로는 몇 묶음일까? 분수는 <b>묶음</b>으로 세는 거야.`;
    case 'unequal': return '조각 크기가 <b>똑같아야</b> 분수로 말할 수 있어.';
    case 'unit':    return '나눈 수가 많을수록 한 조각은 <b>작아져</b>.';
    case 'part':    return `${q.total/q.d}${q.unit}는 <b>1/${q.d}</b>만큼이야. ${q.n}/${q.d}${fjo(q.n,'은','는')} 1/${q.d}이 <b>${q.n}개</b>!`;
    case 'same':    return q.kind === 'group' ? `맞는 말이야! 그런데 지금은 <b>${q.size}개씩</b> 묶었으니까, 묶음으로 세면 몇 분의 몇일까?`
                                              : '맞는 말이야! 그런데 지금은 그림의 <b>조각 수</b>로 세어서 써 볼까?';
    case 'same2':   { const e = fracExpect(q); return `전체는 <b>${e.d}${q.kind === 'group' ? '묶음' : '조각'}</b>${iya(e.d)}. 그중 몇 ${q.kind === 'group' ? '묶음' : '조각'}일까? 분모 칸에 <b>${e.d}</b>를 써 봐!`; }
    default:
      if (q.kind === 'group')  return '전체 <b>묶음 수</b>와 가리킨 <b>묶음 수</b>를 다시 세어 봐.';
      if (q.kind === 'amount') return `가져온 ${q.unit === 'cm' ? '칸의 길이' : '바구니의 사탕'}를 모두 세어 봐. 1/${q.d}은 <b>${q.total/q.d}${q.unit}</b>!`;
      return '전체 <b>조각 수</b>와 칠한 <b>조각 수</b>를 다시 세어 봐.';
  }
}
const fracAnsTxt = q => {
  if (isValQ(q)){ const t = fracTarget(q); return `<b>${mixTxt(t)}</b> (${t.w ? mixedRead(t.w, t.n, t.d) : fracRead(t.n, t.d)})`; }
  if (q.kind === 'kindAsk') return `${q.n}/${q.d}${fjo(q.n,'은','는')} <b>${kindOf(q.n, q.d) === 'proper' ? '진분수' : '가분수'}</b>!`;
  if (q.kind === 'classify') return '진분수와 가분수를 모두 나눠 담았어!';
  if (q.kind === 'cmp') return `<b>${mixTxt(q.a)} ${cmpAns(q)} ${mixTxt(q.b)}</b>`;
  if (q.kind === 'equal') return '조각 크기가 모두 같은 피자!';
  if (q.kind === 'unit'){ const m = Math.min(q.a, q.b); return `<b>${frTxt(1, m)}</b>이 더 커!`; }
  if (q.kind === 'amount'){ const one = q.total/q.d; return `${q.total}${q.unit}의 ${q.n}/${q.d} = <b>${one*q.n}${q.unit}</b> (${q.total} ÷ ${q.d} = ${one}, ${one} × ${q.n} = ${one*q.n})`; }
  const e = fracExpect(q); return `<b>${frTxt(e.n, e.d)}</b> (${fracRead(e.n, e.d)})`;
};

/* ---------- 기다리기 도구 ---------- */
// 다음 버튼
function fnext(alive, label){ fdone(); return new Promise(res=>setCtrls(btn('pill nudge', label, ()=>{ setCtrls(); res(); }))); }
// 보기 버튼 고르기 (두 번 틀리면 정답을 알려 주고 넘어감). 처음에 맞히면 true
// 보기가 많을 때는 말풍선이 좁아지지 않게 그림 판 아래쪽 줄(where)에 둔다
function fchips(where, opts, label=String){
  return new Promise(res=>{
    if (!where){ setCtrls(...opts.map(x=>btn('pill opt', label(x), ()=>{ setCtrls(); res(x); }))); return; }
    setCtrls(); const old = where.querySelector('.frchips'); if (old) old.remove();
    const row = mk('frchips', null, null, '', null, where);
    opts.forEach(x=>btn('pill opt', label(x), ()=>{ row.remove(); res(x); }, row));
  });
}
async function fask(alive, opts, ans, why, label=String, where=null){
  let t = 0;
  while (alive()){
    fnow({wait:'opt', ans:label(ans)});
    const v = await fchips(where, opts, label);
    fdone(); if (!alive()) return null;
    if (v === ans){ SFX.right(); return t === 0; }
    t++; SFX.wrong(); fsay(fq(why(v) + (t >= 2 ? `<br>정답은 <b>${label(ans)}</b>!` : ''), t >= 2 ? `정답은 <b>${label(ans)}</b>!` : QW), 'comfort');
    if (t >= 2){ await fwait(1400); return false; }
    await fwait(500); if (!alive()) return null;   // 두 번 빨리 눌러도 한 번만 틀린 걸로
  }
  return null;
}
// 입력판으로 분수(또는 수) 받기. lim번 틀리면 정답을 채워 보여 주고 끝
async function fpad(alive, pad, q, o={}){
  const isNum = q.kind === 'amount', isVal = isValQ(q), lim = o.lim || 2;
  pad.numberMode(isNum);
  const e = isNum ? {v:q.total/q.d*q.n} : isVal ? fracTarget(q) : fracExpect(q);
  const pw = isVal ? {mixed: e.want === 'mixed' || !!o.mixedPad, start: e.want === 'mixed' ? 'w' : 'd'} : {};
  let tries = 0, first = null, sames = 0;
  while (alive()){
    fnow({wait:'pad', ans:e, q});
    const v = await pad.wait(o.ph || (isNum ? `몇 ${q.unit}일까?` : isVal ? `${formName(e.want)}로 써요` : '분수를 써요'), pw);
    fdone(); if (!alive()) return null;
    const type = isNum ? amountDiagnose(q, v.v) : fracJudge(q, v);
    if (type === 'ok'){ pad.mark(true); SFX.right(); return {ok:true, tries, first}; }
    if (type === 'same'){ if (++sames >= 3){ fsay(`값은 맞아! 이렇게 쓰면 돼: ${fracAnsTxt(q)}`, 'explain'); isNum ? pad.set(e.v) : pad.set(e.n, e.d, e.w); await fwait(1600); return {ok:true, tries:1, first:null}; }
      fsay(fq(fracSameMsg(q, v, sames), '값은 맞아! 다른 모양으로 다시 써 볼까?'), 'think'); await fwait(600); continue; }   // 값은 맞음 → 틀렸다고 하지 않음
    tries++; if (!first) first = type; pad.mark(false); SFX.wrong();
    if (o.onWrong) o.onWrong(type, tries);
    if (tries >= lim){
      fsay(fq(`${fracWrongMsg(type, q)}<br>정답은 이거야: ${fracAnsTxt(q)} 같이 확인해 보자!`, `정답은 이거야: ${fracAnsTxt(q)}`), 'comfort');
      isNum ? pad.set(e.v) : pad.set(e.n, e.d, e.w); if (o.reveal) await o.reveal();
      await fwait(1800); return {ok:false, tries, first};
    }
    fsay(fq(fracWrongMsg(type, q) + (tries === lim-1 && lim > 2 ? ' 한 번 더 해 보자!' : ''), QW), 'comfort');
    await fwait(700); if (!alive()) return null;   // 빨간 표시와 내가 쓴 답을 잠깐 보여 줌
  }
  return null;
}
// 입력판으로 수 하나 받기 (원리 장면의 "몇 묶음?")
async function fnum(alive, pad, ans, why, lim=2, ph='몇일까?'){
  pad.numberMode(true); let t = 0;
  while (alive()){
    fnow({wait:'pad', ans:{v:ans}, q:{kind:'num'}});
    const r = await pad.wait(ph); fdone(); if (!alive()) return null;
    if (r.v === ans){ pad.mark(true); SFX.right(); return t === 0 ? true : 'fix'; }
    t++; pad.mark(false); SFX.wrong();
    if (t >= lim){ fsay(`${why(r.v)}<br>정답은 <b>${ans}</b>!`, 'comfort'); pad.set(ans); await fwait(1400); return false; }
    fsay(why(r.v), 'comfort'); await fwait(600); if (!alive()) return null;
  }
  return null;
}
// 정해진 것(good)만 칠할 수 있게: 다른 것을 누르면 이유를 말해 줌. good을 모두 칠하면 넘어감
function ftapGood(alive, obj, good, whyNot){
  fnow({wait:'tap', obj, want:good.slice()});
  return new Promise(res=>{
    obj.tappable(true);
    obj.onTap(i=>{
      if (!good.includes(i)){ SFX.wrong(); obj.flash(i); fsay(whyNot(i), 'comfort'); return; }
      if (!obj.sel.has(i)) obj.toggle(i);
      if (good.every(k=>obj.sel.has(k))){ obj.tappable(false); fdone(); fwait(250).then(res); }
    });
  });
}
// 정확히 k개가 칠해지면 저절로 넘어감 (원리 장면)
function ftapUntil(alive, obj, k){
  fnow({wait:'tap', obj, want:firstK(k)});
  return new Promise(res=>{
    obj.tappable(true);
    obj.onTap(i=>{ obj.toggle(i); if (obj.selected().length === k){ obj.tappable(false); fdone(); fwait(250).then(res); } });
  });
}
// 칠하고 '다 칠했어'를 눌러 끝냄 (연습). 칠한 번호들을 돌려줌
function ftapDone(alive, obj, want){
  const label = '✔ 다 칠했어';
  fnow({wait:'tap', obj, want, doneLabel:label});
  obj.tappable(true); obj.onTap(i=>obj.toggle(i));
  return new Promise(res=>setCtrls(btn('pill nudge', label, ()=>{ obj.tappable(false); fdone(); setCtrls(); res(obj.selected()); })));
}
// 여러 그림 중 하나를 누름 → 그 그림 번호
function ftapPick(alive, objs, ans){
  fnow({wait:'tap', obj:objs[ans], objs, want:[0], pick:true});
  return new Promise(res=>objs.forEach((o, k)=>{ o.tappable(true); o.onTap(()=>{ objs.forEach(x=>x.tappable(false)); fdone(); res(k); }); }));
}
async function fchoose(alive, objs, ans, why){
  let t = 0;
  while (alive()){
    const k = await ftapPick(alive, objs, ans); if (!alive()) return null;
    if (k === ans){ SFX.right(); objs[k].flash(0); return {ok:true, tries:t}; }
    t++; SFX.wrong(); fsay(why(k) + (t >= 2 ? ' 정답은 반짝이는 쪽이야!' : ''), 'comfort');
    if (t >= 2){ objs[ans].items.forEach((_,i)=>objs[ans].flash(i)); await fwait(1600); return {ok:false, tries:t}; }
    await fwait(500); if (!alive()) return null;
  }
  return null;
}

// SVG 안의 작은 분수 (위아래로)
function svgFrac(svg, x, y, n, d){
  const T = (t, yy, col) => { const e = FracScene.el('text', {x, y:yy, 'text-anchor':'middle', 'font-size':28, 'font-weight':900, fill:col}, svg); e.textContent = t; };
  T(n, y-6, FRAC_COL.n); FracScene.el('path', {d:`M${x-16} ${y} H${x+16}`, stroke:FracScene.INK, 'stroke-width':3, 'stroke-linecap':'round'}, svg); T(d, y+28, FRAC_COL.d);
}

/* ---------- 원리 장면 판 ---------- */
function fracCtx(alive, badge){
  const S = FracScene.open(badge);
  const eq = mk('freq', null, null, '', null, S.pr);
  const c = {S, svg:S.svg, pr:S.pr, eq, alive,
    cap(h){ fsetQ(h, ''); },   // 장면 제목은 말풍선 윗줄(문제 줄)에
    show(h){ eq.innerHTML = h; },
    // 입력판을 잠깐 꺼내 분수 받기 (설명 글은 숨김)
    async askNum(ans, why, ph){
      eq.style.display = 'none'; const pad = new FracPad(S.pr);
      const r = await fnum(alive, pad, ans, why, 2, ph);
      if (!alive()) return r; await fwait(400); pad.box.remove(); eq.style.display = ''; return r;
    },
    async askFrac(q, o={}){
      eq.style.display = 'none'; const pad = new FracPad(S.pr);
      const r = await fpad(alive, pad, q, o);
      if (!alive()) return r; await fwait(500); pad.box.remove(); eq.style.display = ''; return r;
    },
  };
  return c;
}

/* ---------- 섬 0 · 피자 섬: 원리 ---------- */
const FRAC_LESSON = {};
FRAC_LESSON[0] = [
  // 1. 공평한 피자 고르기
  async c => {
    const A = FracScene.Shape(c.svg, 'pizza', 200, 310, 270), B = FracScene.Shape(c.svg, 'pizza', 540, 310, 270);
    c.cap('피자 한 판을 <b>3명</b>이 나눠 먹어요');
    await Promise.all([A.cut(3, {unequal:true}), B.cut(3)]); if (!c.alive()) return;
    fsay('피자 한 판을 3명이 나눠 먹으려고 해.<br>어느 피자가 <b>공평하게</b> 잘렸을까? 피자를 눌러 봐!', 'think');
    const r = await fchoose(c.alive, [A, B], 1, ()=> '왼쪽 피자는 조각 크기가 달라서 누구는 많이, 누구는 조금 먹게 돼.'); if (!c.alive()) return;
    c.show(`<div class=mid>세 조각의 크기가<br><b>똑같아야</b> 공평해!</div><div class=sm>전체를 <b>똑같이</b> 나눈 것만<br>분수로 말할 수 있어.</div>`);
    fsay(`${r.ok && !r.tries ? '맞아! ' : ''}오른쪽 피자는 <b>똑같이</b> 3조각으로 나눴어. 분수는 언제나 <b>똑같이 나누기</b>에서 시작해!`, 'explain');
  },
  // 2. 몇 조각으로 자를까 → 한 조각 칠하기 → 1/4
  async c => {
    const P = FracScene.Shape(c.svg, 'pizza', 370, 300, 330);
    c.cap('피자 한 판을 <b>4명</b>이 똑같이 나눠 먹어요');
    fsay('이 피자를 <b>4명</b>이 똑같이 나눠 먹으려면 몇 조각으로 잘라야 할까?', 'think');
    await fask(c.alive, [2,3,4,5,6,7,8], 4, v => v < 4 ? `${v}조각이면 못 먹는 친구가 생겨!` : v % 4 === 0 ? `${v}조각이면 한 명이 ${v/4}조각씩 먹어. 한 명이 <b>한 조각씩</b> 먹으려면?` : `${v}조각이면 4명이 똑같이 나눌 수 없어. 한 명에 <b>한 조각씩</b>이면?`, v=>`${v}조각`, c.S.pl); if (!c.alive()) return;
    await P.cut(4); if (!c.alive()) return;
    fsay('잘 잘랐어! 이제 <b>내 조각 하나</b>를 눌러 색칠해 봐.', 'cheer');
    await ftapUntil(c.alive, P, 1); if (!c.alive()) return;
    c.show(`<div class=big>${frHtml(1, 4)}</div>
      <div class=mid>전체를 똑같이 <span class=tagd>4</span>로 나눈 것 중의 <span class=tagn>1</span></div>
      <div class=sm><span class=tagd>분모</span> = 전체를 똑같이 나눈 수<br><span class=tagn>분자</span> = 그중 가리킨 수<br>읽기: <b>4분의 1</b></div>`);
    fsay(`색칠한 조각은 전체를 똑같이 <b>4</b>로 나눈 것 중의 <b>1</b>이야.<br>이걸 <b>1/4</b>이라 쓰고 <b>4분의 1</b>이라고 읽어. 아래가 분모, 위가 분자!`, 'explain');
  },
  // 3. 세 조각 칠하기 → 3/4 쓰기
  async c => {
    const P = FracScene.Shape(c.svg, 'pizza', 370, 300, 330); await P.cut(4); if (!c.alive()) return;
    c.cap('똑같이 4조각으로 자른 피자');
    fsay('이번엔 <b>3조각</b>을 눌러 색칠해 봐.', 'cheer');
    await ftapUntil(c.alive, P, 3); if (!c.alive()) return;
    fsay('색칠한 부분을 분수로 써 볼까? <b>분모</b>(아래)부터 써 봐!', 'think');
    const r3 = await c.askFrac({kind:'shape', pieces:4, colored:3}); if (!c.alive()) return;
    c.show(`<div class=big>${frHtml(3, 4)}</div><div class=mid>4분의 3</div><div class=sm>똑같이 4로 나눈 것 중의 3</div>`);
    fsay(`${r3 && r3.ok ? '맞아! ' : ''}전체를 똑같이 4로 나눈 것 중의 3이니까 <b>3/4</b>, <b>4분의 3</b>이야.`, r3 && r3.ok ? 'praise' : 'explain');
  },
  // 4. 초콜릿 막대도 똑같다
  async c => {
    const B = FracScene.Shape(c.svg, 'bar', 370, 300, 560);
    c.cap('초콜릿 막대를 똑같이 <b>6조각</b>으로 잘라요');
    await B.cut(6); if (!c.alive()) return;
    fsay('모양이 달라도 똑같아! 초콜릿 막대를 6조각으로 잘랐어.<br><b>5조각</b>을 눌러 색칠해 봐.', 'cheer');
    await ftapUntil(c.alive, B, 5); if (!c.alive()) return;
    fsay('색칠한 부분은 분수로 얼마일까?', 'think');
    await c.askFrac({kind:'shape', pieces:6, colored:5}); if (!c.alive()) return;
    c.show(`<div class=big>${frHtml(5, 6)}</div><div class=mid>6분의 5</div><div class=sm>피자든 초콜릿이든<br>똑같이 나눈 것 중의 몇이면 분수!</div>`);
    fsay('<b>5/6</b>, 6분의 5! 피자든 초콜릿이든 <b>똑같이 나눈 것 중의 몇</b>이면 분수야.', 'praise');
  },
  // 5. 단위분수 크기 비교
  async c => {
    const A = FracScene.Shape(c.svg, 'bar', 400, 210, 520), B = FracScene.Shape(c.svg, 'bar', 400, 400, 520);
    svgFrac(c.svg, 70, 210, 1, 2); svgFrac(c.svg, 70, 400, 1, 3);
    c.cap('같은 초콜릿을 2조각, 3조각으로 나눴어요');
    await Promise.all([A.cut(2), B.cut(3)]); if (!c.alive()) return;
    A.setSelected([0]); B.setSelected([0]);
    fsay('위는 똑같이 <b>2</b>로, 아래는 똑같이 <b>3</b>으로 나눴어.<br><b>1/2</b>과 <b>1/3</b> 중 어느 조각이 더 클까? 큰 쪽 초콜릿을 눌러 봐!', 'think');
    await fchoose(c.alive, [A, B], 0, ()=> fracWrongMsg('unit') + ' 칠한 조각의 길이를 비교해 봐!'); if (!c.alive()) return;
    c.show(`<div class=mid>${frHtml(1, 2)} &nbsp;&gt;&nbsp; ${frHtml(1, 3)}</div><div class=sm>나눈 수가 <b>많을수록</b><br>한 조각은 <b>작아져</b>.<br>(분자가 1인 분수를 <b>단위분수</b>라고 해)</div>`);
    fsay('2명이 나눠 먹을 때 한 조각이 3명일 때보다 커! <b>나눈 수가 많을수록 한 조각은 작아져.</b>', 'explain');
  },
  // 6. 정리
  async c => {
    const P = FracScene.Shape(c.svg, 'pizza', 370, 300, 330); await P.cut(4); if (!c.alive()) return; P.setSelected([0,1,2]);
    c.cap('정리!');
    c.show(`<div class=big>${frHtml(3, 4)}</div>
      <div class=sm><span class=tagd>분모 4</span> = 전체를 <b>똑같이</b> 나눈 수<br><span class=tagn>분자 3</span> = 그중 가리킨 수<br>읽을 때는 분모부터: <b>4분의 3</b></div>`);
    fsay('정리! 전체를 <b>똑같이</b> 나눠서, 나눈 수는 <b>분모</b>(아래), 그중 가리킨 수는 <b>분자</b>(위)에 써.', 'explain');
  },
];

/* ---------- 섬 1 · 사탕 묶음 섬: 원리 ---------- */
const SIZE_OPTS = [2,3,4,6];
const candyBox = (c, total, red) => FracScene.Candies(c.svg, total, {x:60, y:90, w:620, red:firstK(red)});
const redGroups = q => firstK(q.part / q.size);
FRAC_LESSON[1] = [
  // 1. 3개씩 묶기 → 전체 묶음 수 = 분모
  async c => {
    c.cap('사탕 <b>12개</b>를 묶어 봐요');
    const C = candyBox(c, 12, 6);
    fsay('사탕이 <b>12개</b> 있어. 빨간 사탕은 6개야.<br>사탕을 <b>3개씩</b> 묶어 볼까? 아래에서 골라 봐!', 'think');
    await fask(c.alive, SIZE_OPTS, 3, v => `${v}개씩이 아니라 <b>3개씩</b> 묶어 보자!`, v=>`${v}개씩`, c.S.pl); if (!c.alive()) return;
    await C.group(3); if (!c.alive()) return;
    fsay('끈으로 3개씩 묶었어! <b>전체는 몇 묶음</b>일까? 세어서 써 봐.', 'think');
    await c.askNum(4, v => `끈으로 묶은 <b>묶음</b>을 세어 봐. ${v > 4 ? '사탕 개수 말고!' : ''}`, '몇 묶음일까?'); if (!c.alive()) return;
    c.show(`<div class=mid>전체 <span class=tagd>4묶음</span></div><div class=sm>사탕 12개를 3개씩 묶으면<br><b>4묶음</b>이 돼.<br>이 4가 <span class=tagd>분모</span>가 될 거야!</div>`);
    fsay('12개를 3개씩 묶으면 <b>4묶음</b>! 분수에서는 이제 사탕 한 개가 아니라 <b>한 묶음</b>이 한 조각이야.', 'explain');
  },
  // 2. 빨간 사탕 묶음 → 2/4
  async c => {
    c.cap('3개씩 묶은 사탕 12개');
    const C = candyBox(c, 12, 6); await C.group(3); if (!c.alive()) return;
    fsay('빨간 사탕 6개는 <b>몇 묶음</b>일까? 빨간 사탕 묶음을 모두 눌러 봐!', 'think');
    await ftapGood(c.alive, C, [0, 1], ()=> '그 묶음에는 빨간 사탕이 없어!'); if (!c.alive()) return;
    fsay('빨간 사탕은 4묶음 중의 <b>2묶음</b>이야. 그럼 6은 12의 몇 분의 몇일까? 분모부터 써 봐!', 'think');
    const r2 = await c.askFrac({kind:'group', total:12, size:3, part:6}); if (!c.alive()) return;
    c.show(`<div class=big>${frHtml(2, 4)}</div><div class=mid>6은 12의 ${frHtml(2, 4)}</div><div class=sm>전체 <span class=tagd>4묶음</span> 중의 <span class=tagn>2묶음</span></div>`);
    fsay(`${r2 && r2.ok ? '맞아! ' : ''}12를 3씩 묶으면 6은 12의 <b>2/4</b>야.`, r2 && r2.ok ? 'praise' : 'explain');
  },
  // 3. 왜 분자가 6이 아닐까?
  async c => {
    c.cap('6은 12의 2/4');
    const C = candyBox(c, 12, 6); await C.group(3); if (!c.alive()) return; C.setSelected([0, 1]);
    fsay('어? 빨간 사탕은 <b>6개</b>인데, 왜 분자가 6이 아니고 2일까?', 'surprise');
    const r3 = await fask(c.alive, ['묶음으로 세니까', '사탕 개수로 세니까'], '묶음으로 세니까', ()=> '분자는 사탕 개수가 아니라, 칠한 <b>묶음</b>의 수야!'); if (!c.alive()) return;
    C.flash(0); C.flash(1);
    c.show(`<div class=mid>분수는 <b>묶음</b>으로 세요</div><div class=sm>빨간 사탕 6개 = <b>2묶음</b><br>전체 12개 = <b>4묶음</b><br>그래서 <b>2/4</b></div>`);
    fsay(`${r3 ? '맞아! ' : ''}3개씩 묶었으니까 이제 <b>한 묶음이 한 조각</b>이야. 6개는 2묶음, 12개는 4묶음 → <b>2/4</b>!`, 'explain');
  },
  // 4. 6개씩 다시 묶기 → 1/2
  async c => {
    c.cap('같은 사탕을 다르게 묶어 봐요');
    const C = candyBox(c, 12, 6); await C.group(3); if (!c.alive()) return;
    fsay('이번엔 같은 사탕을 <b>6개씩</b> 묶어 볼까?', 'think');
    await fask(c.alive, SIZE_OPTS, 6, v => `<b>6개씩</b> 묶어 보자!`, v=>`${v}개씩`, c.S.pl); if (!c.alive()) return;
    await C.regroup(6); if (!c.alive()) return;
    fsay('6개씩 묶었더니 <b>2묶음</b>이 됐어. 빨간 사탕 묶음을 눌러 봐!', 'cheer');
    await ftapGood(c.alive, C, [0], ()=> '그 묶음에는 빨간 사탕이 없어!'); if (!c.alive()) return;
    fsay('이번엔 6은 12의 몇 분의 몇일까?', 'think');
    await c.askFrac({kind:'group', total:12, size:6, part:6}); if (!c.alive()) return;
    c.show(`<div class=mid>3개씩 → ${frHtml(2, 4)} &nbsp; 6개씩 → ${frHtml(1, 2)}</div><div class=sm>같은 사탕 6개라도<br><b>묶는 방법</b>이 바뀌면<br>분수도 바뀌어!</div>`);
    fsay('6개씩 묶으면 6은 12의 <b>1/2</b>! <b>묶는 방법이 바뀌면 분수도 바뀌어.</b>', 'explain');
  },
  // 5. 정리
  async c => {
    c.cap('정리!');
    const C = candyBox(c, 12, 8); await C.group(4); if (!c.alive()) return; C.setSelected([0, 1]);
    c.show(`<div class=big>${frHtml(2, 3)}</div><div class=sm><span class=tagd>분모</span> = 전체 <b>묶음</b> 수<br><span class=tagn>분자</span> = 가리킨 <b>묶음</b> 수<br>12를 4씩 묶으면 8은 12의 2/3</div>`);
    fsay('정리! 먼저 묶고, 전체 <b>묶음 수</b>는 분모, 가리킨 <b>묶음 수</b>는 분자. 사탕 개수가 아니라 <b>묶음</b>으로 세!', 'explain');
  },
];

/* ---------- 섬 2 · 분수만큼 섬: 원리 ---------- */
const dealScene = async (c, total, d) => {
  const C = FracScene.Candies(c.svg, total, {x:60, y:56, w:620});
  const B = FracScene.Baskets(c.svg, d, {x:60, y:250, w:620});
  return {C, B};
};
FRAC_LESSON[2] = [
  // 1. 12의 1/3 → 똑같이 3묶음으로 나누기
  async c => {
    c.cap(`사탕 12개의 ${frTxt(1, 3)}은 몇 개?`);
    const C = FracScene.Candies(c.svg, 12, {x:60, y:56, w:620});
    fsay('사탕 <b>12개의 1/3</b>은 몇 개일까?<br>분모가 <b>3</b>이야. 바구니 몇 개에 <b>똑같이</b> 나눠 담아야 할까?', 'think');
    await fask(c.alive, [2,3,4,6], 3, v => `분모가 <b>3</b>이야. 똑같이 3묶음으로 나눠야 해!`, v=>`바구니 ${v}개`, c.S.pl); if (!c.alive()) return;
    const B = FracScene.Baskets(c.svg, 3, {x:60, y:250, w:620, hideCount:true});
    fsay('바구니 3개에 <b>똑같이</b> 나눠 담아 보자!', 'cheer');
    await fnext(c.alive, '🍬 나눠 담기'); if (!c.alive()) return;
    await B.deal(C); if (!c.alive()) return;
    fsay('한 바구니에 사탕이 <b>몇 개</b> 있어?', 'think');
    await c.askNum(4, ()=> '바구니 하나에 든 사탕을 세어 봐!', '몇 개일까?'); if (!c.alive()) return;
    B.showCount(true); B.setSelected([0]); B.flash(0);
    c.show(`<div class=mid>12의 ${frHtml(1, 3)} = <b>4</b></div><div class=sm>똑같이 <span class=tagd>3</span>묶음으로 나눈 것 중의<br><span class=tagn>1</span>묶음 → 4개<br>(12 ÷ 3 = 4)</div>`);
    fsay('12를 똑같이 3묶음으로 나누면 한 묶음은 <b>4개</b>. 그래서 12의 1/3은 <b>4</b>야!', 'explain');
  },
  // 2. 12의 2/3 → 바구니 2개
  async c => {
    c.cap(`사탕 12개의 ${frTxt(2, 3)}는 몇 개?`);
    const {C, B} = await dealScene(c, 12, 3); await B.deal(C); if (!c.alive()) return;
    fsay('그럼 <b>2/3</b>는? 분자가 <b>2</b>니까 바구니 <b>2개</b>를 눌러 가져와 봐!', 'think');
    await ftapUntil(c.alive, B, 2); if (!c.alive()) return;
    fsay('가져온 사탕은 모두 몇 개일까?', 'think');
    await c.askNum(8, v => v === 4 ? '그건 바구니 1개야. 바구니 2개면?' : '4개씩 든 바구니가 2개야!', '몇 개일까?'); if (!c.alive()) return;
    c.show(`<div class=mid>12의 ${frHtml(2, 3)} = <b>8</b></div><div class=sm>1/3이 4니까<br>2/3는 4가 <b>2개</b><br>12 ÷ 3 = 4, 4 × 2 = 8</div>`);
    fsay('1/3이 4니까 2/3는 4가 2개, <b>8</b>이야!', 'praise');
  },
  // 3. 길이: 16cm의 3/4
  async c => {
    c.cap(`16cm 막대의 ${frTxt(3, 4)}은 몇 cm?`);
    const R = FracScene.Ruler(c.svg, 16, {x:60, y:220, w:600});
    fsay('길이도 똑같아! <b>16cm의 3/4</b>은 몇 cm일까? 막대를 몇 칸으로 똑같이 나눠야 할까?', 'think');
    await fask(c.alive, [2,3,4,8], 4, ()=> '분모가 <b>4</b>야. 똑같이 4칸으로 나눠야 해!', v=>`${v}칸`, c.S.pl); if (!c.alive()) return;
    await R.cut(4); if (!c.alive()) return; R.showLen(true);
    fsay('한 칸은 <b>4cm</b>야. 분자만큼 <b>3칸</b>을 눌러 칠해 봐!', 'cheer');
    await ftapUntil(c.alive, R, 3); if (!c.alive()) return;
    fsay('칠한 길이는 몇 cm일까?', 'think');
    await c.askNum(12, v => v === 4 ? '그건 한 칸이야. 3칸이면?' : '4cm짜리가 3칸이야!', '몇 cm일까?'); if (!c.alive()) return;
    c.show(`<div class=mid>16cm의 ${frHtml(3, 4)} = <b>12cm</b></div><div class=sm>16 ÷ 4 = 4 (한 칸)<br>4 × 3 = 12</div>`);
    fsay('16cm를 4칸으로 나누면 한 칸이 4cm, 3칸이면 <b>12cm</b>!', 'praise');
  },
  // 4. 정리
  async c => {
    c.cap('정리!');
    const {C, B} = await dealScene(c, 12, 3); await B.deal(C); if (!c.alive()) return; B.setSelected([0, 1]);
    c.show(`<div class=mid>□의 ${frHtml('분자', '분모')}</div><div class=sm>① <span class=tagd>분모</span>만큼 <b>똑같이</b> 나누고<br>② <span class=tagn>분자</span>만큼 가져와요<br>12의 2/3 → 12 ÷ 3 = 4, 4 × 2 = 8</div>`);
    fsay('정리! <b>분모</b>만큼 똑같이 나누고, <b>분자</b>만큼 가져오면 돼. 나눗셈 바다에서 배운 나눗셈이 여기서 쓰여!', 'explain');
  },
];

/* ---------- 섬 3 · 진분수·가분수 섬: 원리 ---------- */
// 자르지 않은 한 판들을 눌러 d조각으로 자르기 (자연수 → 분수). 모두 자르면 끝
function fsplitAll(alive, P, d, upto=P.cnt){
  fnow({wait:'tap', obj:P, want:range(0, upto-1), pick:false});
  let left = upto;
  return new Promise(res=>{
    P.tappable(true);
    P.onTap(p=>{ if (p >= upto || P.shapes[p].n === d) return;
      P.shapes[p].cut(d).then(()=>{ P.shapes[p].setSelected(range(0, d-1)); });
      P.paint(p, false); SFX.pop && SFX.pop();
      if (--left === 0){ P.tappable(false); fdone(); fwait(500).then(res); } });
  });
}
// 진분수·가분수 바구니로 카드 나누기 (원리·연습 공용). 돌려줌 {ok, tries, first}
async function fclassify(alive, svg, where, cards, lim){
  const INK = FracScene.INK, bx = [190, 550], by = 430;
  bx.forEach((x, k)=>{
    FracScene.el('rect', {x:x-160, y:by-60, width:320, height:150, rx:22, fill:k ? '#FDE7E4' : '#E4EFFC', stroke:INK, 'stroke-width':2.4}, svg);
    const t = FracScene.el('text', {x, y:by-28, 'text-anchor':'middle', 'font-size':22, 'font-weight':900, fill:INK}, svg);
    t.textContent = k ? '가분수 (1과 같거나 커요)' : '진분수 (1보다 작아요)';
  });
  const put = [0, 0];
  let tries = 0, first = null, revealed = false;
  for (const [n, d] of cards){
    if (!alive()) return null;
    const C = FracScene.card(svg, 370, 170, {n, d}), ans = kindOf(n, d) === 'proper' ? '진분수' : '가분수';
    fsay(`${n}/${d}${fjo(n,'은','는')} 어느 바구니에 넣을까?`, 'think');
    let t = 0;
    while (alive()){
      fnow({wait:'opt', ans});
      const v = await fchips(where, ['진분수', '가분수']); fdone(); if (!alive()) return null;
      if (v === ans){ SFX.right(); break; }
      t++; tries++; first = first || 'kind'; SFX.wrong();
      if (t >= lim){ revealed = true; fsay(fq(`${fracWrongMsg('kind')} `, '정답은 ') + `${n}/${d}${fjo(n,'은','는')} <b>${ans}</b>!`, 'comfort'); await fwait(1400); break; }
      fsay(fq(fracWrongMsg('kind'), QW), 'comfort'); await fwait(500); if (!alive()) return null;
    }
    const k = ans === '진분수' ? 0 : 1, i = put[k]++;
    await C.move(bx[k] - 105 + (i % 4) * 70, by + 40 + Math.floor(i/4)*0, .42);
  }
  return {ok: !revealed, tries, first};
}
FRAC_LESSON[3] = [
  // 1. 1/4 조각을 하나씩 담기 → 4/4 = 1 → 5/4
  async c => {
    c.cap('1/4 조각을 하나씩 피자 판에 담아요');
    const P = FracScene.Pizzas(c.svg, 2, 4, {x:60, y:280, w:620, size:230}); await P.cutAll(); if (!c.alive()) return;
    fsay('피자 판에 <b>1/4 조각</b>을 하나씩 담아 보자. <b>한 조각 담기</b>를 눌러 봐!', 'cheer');
    for (let k=1; k<=5; k++){
      await fnext(c.alive, k === 5 ? '🍕 한 조각 더!' : '🍕 한 조각 담기'); if (!c.alive()) return;
      P.fill(k); SFX.tap();
      c.show(`<div class=big>${frHtml(k, 4)}</div><div class=mid>1/4이 <b>${k}개</b></div>`.replace('1/4', frHtml(1, 4)));
      if (k < 4) fsay(`1/4이 ${k}개면 <b>${k}/4</b>!`, 'explain');
      if (k === 4){ P.badge(0, '= 1'); P.flash(0); fsay('한 판이 가득 찼어! <b>4/4</b>는 피자 한 판, 자연수 <b>1</b>과 같아.', 'surprise'); }
    }
    fsay('한 판을 넘었어! 1/4이 5개인 수를 분수로 써 볼까?', 'think');
    const r = await c.askFrac({kind:'count', d:4, k:5, want:'improper'}); if (!c.alive()) return;
    c.show(`<div class=big>${frHtml(5, 4)}</div><div class=sm>1/4이 5개 → 5/4<br>분자가 분모보다 커도 분수야!</div>`);
    fsay(`${r && r.ok ? '맞아! ' : ''}1/4이 5개면 <b>5/4</b>. 분자가 분모보다 커도 분수로 쓸 수 있어.`, 'explain');
  },
  // 2. 진분수와 가분수
  async c => {
    c.cap('진분수와 가분수');
    const A = FracScene.Pizzas(c.svg, 1, 4, {x:40, y:250, w:240, size:200}), B = FracScene.Pizzas(c.svg, 2, 4, {x:300, y:250, w:420, size:190});
    await Promise.all([A.cutAll(), B.cutAll()]); if (!c.alive()) return; A.fill(3); B.fill(5);
    svgFrac(c.svg, 160, 420, 3, 4); svgFrac(c.svg, 510, 420, 5, 4);
    c.show(`<div class=mid>${frHtml(3, 4)} 처럼 분자가 분모보다 <b>작은</b> 분수 → <b>진분수</b></div><div class=mid>${frHtml(5, 4)} ${frHtml(4, 4)} 처럼 분자가 분모와 <b>같거나 큰</b> 분수 → <b>가분수</b></div>`);
    fsay('3/4처럼 분자가 분모보다 작은 분수는 <b>진분수</b>, 1보다 작아.<br>5/4처럼 분자가 분모와 같거나 큰 분수는 <b>가분수</b>, 1과 같거나 커.', 'explain');
    await fnext(c.alive, '알겠어 ▶'); if (!c.alive()) return;
    fsay('그럼 <b>4/4</b>는 진분수일까, 가분수일까?', 'think');
    const r = await fask(c.alive, ['진분수', '가분수'], '가분수', ()=> '4/4는 분자와 분모가 <b>같아</b>. 같거나 크면 가분수!', String, c.S.pl); if (!c.alive()) return;
    fsay(`${r ? '맞아! ' : ''}4/4는 분자와 분모가 같으니까 <b>가분수</b>야. 4/4 = 1!`, 'praise');
  },
  // 3. 자연수를 분수로
  async c => {
    c.cap('피자 2판을 3조각씩 잘라요');
    const P = FracScene.Pizzas(c.svg, 2, 3, {x:80, y:270, w:580, size:240});
    await Promise.all(P.shapes.map(S=>S.cut(1))); if (!c.alive()) return; P.shapes.forEach(S=>S.setSelected([0]));
    fsay('피자가 <b>2판</b> 있어. 한 판씩 눌러서 <b>3조각</b>으로 잘라 봐!', 'cheer');
    await fsplitAll(c.alive, P, 3); if (!c.alive()) return;
    fsay('1/3 조각이 모두 몇 개일까?', 'think');
    await c.askNum(6, v => v === 3 ? '그건 한 판이야. 두 판이면?' : '한 판에 3조각씩, 두 판이야!', '몇 개일까?'); if (!c.alive()) return;
    c.show(`<div class=mid>2 = ${frHtml(6, 3)}</div><div class=sm>한 판이 3/3, 두 판은 6/3<br>자연수도 분수로 나타낼 수 있어!</div>`);
    fsay('1/3이 6개니까 <b>2 = 6/3</b>! 자연수도 가분수로 나타낼 수 있어.', 'explain');
  },
  // 4. 카드 나누기
  async c => {
    c.cap('분수 카드를 진분수와 가분수로 나눠 담아요');
    await fclassify(c.alive, c.svg, c.S.pl, [[2,5],[7,5],[5,5],[4,5]], 2); if (!c.alive()) return;
    fsay('잘 나눴어! 분자와 분모를 <b>비교</b>하면 바로 알 수 있어.', 'praise');
  },
  // 5. 정리
  async c => {
    c.cap('정리!');
    const P = FracScene.Pizzas(c.svg, 2, 4, {x:60, y:280, w:620, size:230}); await P.cutAll(); if (!c.alive()) return; P.fill(6); P.badge(0, '= 1');
    c.show(`<div class=sm><b>진분수</b>: 분자 &lt; 분모 (1보다 작아)<br><b>가분수</b>: 분자 ≥ 분모 (1과 같거나 커)<br>${frHtml(4, 4)} = 1, ${frHtml(8, 4)} = 2</div><div class=big>${frHtml(6, 4)}</div>`);
    fsay('정리! 분자가 분모보다 작으면 <b>진분수</b>, 같거나 크면 <b>가분수</b>. 1/4이 6개면 6/4야.', 'explain');
  },
];

/* ---------- 섬 4 · 대분수 섬 ---------- */
const fillOne = (P, d) => { P.fill(P.k + 1); SFX.tap(); if (P.k % d === 0){ const p = P.k/d - 1; P.badge(p, '1'); P.flash(p); SFX.pop && SFX.pop(); } };
// 흩어진 조각을 하나씩 눌러 판으로 모으기 (원리)
function fgatherTap(alive, Lo, P, d){
  fnow({wait:'tap', obj:Lo, want:range(0, Lo.p.length-1)});
  return new Promise(res=>{
    Lo.tappable(true);
    Lo.onTap(i=>{ const c = P.slotCenter(P.k); if (!c || Lo.p[i].gone) return;   // 이미 날아간 조각은 무시
      Lo.flyTo(i, c.x, c.y).then(()=>{ fillOne(P, d); if (!Lo.left()){ Lo.tappable(false); fdone(); fwait(400).then(res); } }); });
  });
}
// 버튼을 누를 때마다 한 판 분량(d조각)씩 모으기 (연습)
async function fgatherBtn(alive, Lo, P, d){
  while (alive() && Lo.left()){
    await fnext(alive, Lo.left() >= d ? '🍕 한 판 모으기' : '🍕 남은 조각 담기'); if (!alive()) return;
    const ids = Lo.p.map((P2, i)=>P2.gone ? -1 : i).filter(i=>i >= 0).slice(0, d);
    await Promise.all(ids.map((i, j)=>fwait(j*50).then(()=>{ const c = P.slotCenter(P.k + j); return Lo.flyTo(i, c.x, c.y); })));
    ids.forEach(()=>fillOne(P, d));
  }
}
FRAC_LESSON[4] = [
  // 1. 조각을 모아 한 판 만들기: 9/4 = 2와 1/4
  async c => {
    c.cap('1/4 조각 9개를 모아 피자를 만들어요');
    const Lo = FracScene.Loose(c.svg, 9, 4, {x:60, y:10, w:620, r:40});
    const P = FracScene.Pizzas(c.svg, 3, 4, {x:40, y:360, w:660, size:180}); c.svg.appendChild(Lo.g); await P.cutAll(); if (!c.alive()) return;
    fsay('1/4 조각이 <b>9개</b>, 9/4만큼 있어. 조각을 하나씩 눌러서 피자 판에 모아 봐!', 'cheer');
    await fgatherTap(c.alive, Lo, P, 4); if (!c.alive()) return;
    c.show(`<div class=mid>${frHtml(9, 4)} = <b>2</b>와 ${frHtml(1, 4)}</div><div class=sm>한 판 2개와 1/4 조각 1개<br>읽기: <b>2와 4분의 1</b></div>`);
    fsay('한 판이 <b>2개</b>, 조각이 <b>1개</b> 남았어. 이걸 <b>2와 1/4</b>이라 쓰고 <b>2와 4분의 1</b>이라고 읽어.', 'explain');
    await fnext(c.alive, '알겠어 ▶'); if (!c.alive()) return;
    c.show(`<div class=mid><b>대분수</b></div><div class=sm>2와 1/4처럼 <b>자연수</b>와 <b>진분수</b>로<br>이루어진 분수를 대분수라고 해요.</div>`);
    fsay('2와 1/4처럼 자연수와 진분수로 이루어진 분수를 <b>대분수</b>라고 해. 입력판의 <b>자연수 칸</b>에 2, 분수 칸에 1/4을 써.', 'explain');
  },
  // 2. 한 판을 조각으로 풀기: 2와 1/3 = 7/3
  async c => {
    c.cap('2와 1/3을 조각으로 풀어요');
    const P = FracScene.Pizzas(c.svg, 3, 3, {x:40, y:290, w:660, size:200});
    await Promise.all([P.shapes[0].cut(1), P.shapes[1].cut(1), P.shapes[2].cut(3)]); if (!c.alive()) return;
    P.shapes[0].setSelected([0]); P.shapes[1].setSelected([0]); P.shapes[2].setSelected([0]);
    fsay('피자 2판과 1/3 조각 1개, <b>2와 1/3</b>이야. 한 판씩 눌러서 <b>3조각</b>으로 풀어 봐!', 'cheer');
    await fsplitAll(c.alive, P, 3, 2); if (!c.alive()) return;
    fsay('1/3 조각이 모두 몇 개일까?', 'think');
    await c.askNum(7, v => v === 6 ? '남은 1조각도 세어야지!' : '한 판에 3조각씩 2판, 그리고 1조각!', '몇 개일까?'); if (!c.alive()) return;
    c.show(`<div class=mid>2와 ${frHtml(1, 3)} = ${frHtml(7, 3)}</div><div class=sm>2 × 3 + 1 = 7</div>`);
    fsay('1/3이 7개니까 <b>2와 1/3 = 7/3</b>! 한 판에 3조각씩 2판이면 2 × 3 = 6, 1조각을 더해 7이야.', 'explain');
  },
  // 3. 빠르게 바꾸기
  async c => {
    c.cap('14/5를 대분수로 바꿔요');
    const Lo = FracScene.Loose(c.svg, 14, 5, {x:60, y:10, w:620, r:32});
    const P = FracScene.Pizzas(c.svg, 3, 5, {x:40, y:360, w:660, size:180}); c.svg.appendChild(Lo.g); await P.cutAll(); if (!c.alive()) return;
    fsay('조각이 많을 때는 <b>한 판씩</b> 모아 보자! 버튼을 눌러 봐.', 'cheer');
    await fgatherBtn(c.alive, Lo, P, 5); if (!c.alive()) return;
    fsay('그럼 14/5는 대분수로 얼마일까? <b>자연수 칸</b>부터 써 봐!', 'think');
    const r = await c.askFrac({kind:'toMixed', n:14, d:5}, {mixedPad:true}); if (!c.alive()) return;
    c.show(`<div class=sm><b>가분수 → 대분수</b><br>분모 5개씩 모으면 한 판: 14 안에 5가 <b>2</b>번, 남은 <b>4</b><br>${frHtml(14, 5)} = 2와 ${frHtml(4, 5)}</div><div class=sm><b>대분수 → 가분수</b><br>자연수 × 분모 + 분자</div>`);
    fsay(`${r && r.ok ? '맞아! ' : ''}14/5 = <b>2와 4/5</b>. 거꾸로 대분수를 가분수로 바꿀 때는 <b>자연수 × 분모 + 분자</b>야.`, 'explain');
  },
  // 4. 정리
  async c => {
    c.cap('정리!');
    const P = FracScene.Pizzas(c.svg, 3, 4, {x:40, y:300, w:660, size:200}); await P.cutAll(); if (!c.alive()) return; P.fill(9); P.badge(0, '1'); P.badge(1, '1');
    c.show(`<div class=mid>${frHtml(9, 4)} = 2와 ${frHtml(1, 4)}</div><div class=sm><b>대분수</b>: 자연수 + 진분수<br>가분수 → 대분수: 분모씩 모아 한 판<br>대분수 → 가분수: 자연수 × 분모 + 분자</div>`);
    fsay('정리! 조각을 분모만큼 모으면 한 판(자연수 1). 대분수를 가분수로 바꿀 때는 <b>자연수 × 분모 + 분자</b>!', 'explain');
  },
];

/* ---------- 섬 5 · 크기 비교 섬 ---------- */
// 두 값을 같은 길이 막대로 위아래에 (라벨은 왼쪽)
async function fcmpScene(svg, a, b){
  const va = fracValue(a), vb = fracValue(b), units = Math.max(1, Math.ceil(Math.max(va.num, vb.num) / a.d));
  const A = FracScene.FracBars(svg, va.num, a.d, units, {x:180, y:200, w:520}), B = FracScene.FracBars(svg, vb.num, b.d, units, {x:180, y:380, w:520});
  svgVal(svg, 92, 200, a); svgVal(svg, 92, 380, b);
  await Promise.all([A.draw(), B.draw()]);
  return {A, B, va, vb};
}
// 부등호 고르기 (보기 줄은 그림 판 아래)
async function fsym(alive, where, q, lim, why){
  const ans = cmpAns(q); let t = 0;
  while (alive()){
    fnow({wait:'opt', ans});
    const v = await fchips(where, ['>', '=', '<'], x=>x); fdone(); if (!alive()) return null;
    if (v === ans){ SFX.right(); return {ok:true, tries:t, first:t ? 'compare' : null}; }
    t++; SFX.wrong();
    if (t >= lim){ fsay(fq(`${why || fracWrongMsg('compare')}<br>`, '') + `정답은 <b>${mixTxt(q.a)} ${ans} ${mixTxt(q.b)}</b>!`, 'comfort'); await fwait(1800); return {ok:false, tries:t, first:'compare'}; }
    fsay(fq(why || fracWrongMsg('compare'), QW), 'comfort'); await fwait(500); if (!alive()) return null;
  }
  return null;
}
const CMP = (a, b) => ({kind:'cmp', a, b});
FRAC_LESSON[5] = [
  // 1. 진분수끼리
  async c => {
    const q = CMP(V(0,3,5), V(0,4,5)); c.cap('3/5과 4/5 중 어느 것이 더 클까요?');
    const S = await fcmpScene(c.svg, q.a, q.b); if (!c.alive()) return;
    fsay('같은 초콜릿 막대를 똑같이 5로 나눴어. <b>더 긴 쪽</b>을 눌러 봐!', 'think');
    await fchoose(c.alive, [S.A, S.B], 1, ()=> '칠한 길이를 비교해 봐!'); if (!c.alive()) return;
    fsay('그럼 ○ 안에 들어갈 기호는? 아래에서 골라 봐.', 'think');
    await fsym(c.alive, c.S.pl, q, 2); if (!c.alive()) return;
    c.show(`<div class=mid>${frHtml(3, 5)} &lt; ${frHtml(4, 5)}</div><div class=sm>분모가 같으면<br><b>분자가 큰 쪽</b>이 더 커요.</div>`);
    fsay('분모가 같으면 한 조각의 크기가 같아. 그러니까 <b>분자가 큰 쪽</b>이 더 커!', 'explain');
  },
  // 2. 가분수끼리
  async c => {
    const q = CMP(V(0,9,4), V(0,7,4)); c.cap('9/4와 7/4을 비교해요');
    await fcmpScene(c.svg, q.a, q.b); if (!c.alive()) return;
    fsay('가분수도 똑같아! 9/4와 7/4, 어느 것이 클까? 기호를 골라 봐.', 'think');
    await fsym(c.alive, c.S.pl, q, 2); if (!c.alive()) return;
    fsay('9/4 &gt; 7/4! 가분수도 분모가 같으면 <b>분자가 큰 쪽</b>이 커.', 'explain');
  },
  // 3. 대분수끼리: 자연수부터
  async c => {
    const q = CMP(V(2,1,3), V(1,2,3)); c.cap('2와 1/3, 1과 2/3를 비교해요');
    await fcmpScene(c.svg, q.a, q.b); if (!c.alive()) return;
    fsay('대분수는 <b>자연수</b>부터 봐! 2와 1/3과 1과 2/3, 어느 것이 클까?', 'think');
    await fsym(c.alive, c.S.pl, q, 2, '자연수가 <b>큰 쪽</b>이 커. 분자가 커도 자연수가 작으면 작아!'); if (!c.alive()) return;
    const q2 = CMP(V(2,1,5), V(2,3,5));
    c.cap('2와 1/5, 2와 3/5을 비교해요'); fsay('그럼 자연수가 <b>같을 때</b>는? 2와 1/5과 2와 3/5!', 'think');
    await fsym(c.alive, c.S.pl, q2, 2, '자연수가 같으면 <b>분자</b>를 비교해!'); if (!c.alive()) return;
    c.show(`<div class=sm><b>대분수 비교</b><br>① 자연수가 큰 쪽이 커요<br>② 자연수가 같으면 분자가 큰 쪽이 커요</div>`);
    fsay('대분수는 ① <b>자연수</b>가 큰 쪽, ② 자연수가 같으면 <b>분자</b>가 큰 쪽이 커!', 'explain');
  },
  // 4. 가분수와 대분수
  async c => {
    const q = CMP(V(0,13,5), V(2,4,5)); c.cap('13/5과 2와 4/5를 비교해요');
    await fcmpScene(c.svg, q.a, q.b); if (!c.alive()) return;
    fsay('모양이 다르면 <b>한쪽으로 바꿔서</b> 비교해. 2와 4/5를 가분수로 바꾸면?', 'think');
    await c.askFrac({kind:'toImproper', w:2, n:4, d:5}, {mixedPad:true}); if (!c.alive()) return;
    fsay('2와 4/5 = 14/5! 그럼 13/5과 14/5, 기호는?', 'think');
    await fsym(c.alive, c.S.pl, q, 2); if (!c.alive()) return;
    c.show(`<div class=mid>${frHtml(13, 5)} &lt; 2와 ${frHtml(4, 5)}</div><div class=sm>2와 4/5 = 14/5 → 13 &lt; 14</div>`);
    fsay('2와 4/5를 14/5로 바꿔 보니 <b>13/5 &lt; 14/5</b>야. 모양이 다르면 같은 모양으로 바꿔서 비교해!', 'explain');
  },
  // 5. 정리
  async c => {
    c.cap('정리!');
    await fcmpScene(c.svg, V(0,7,4), V(1,1,4)); if (!c.alive()) return;
    c.show(`<div class=sm><b>분모가 같은 분수 비교</b><br>진분수·가분수: 분자가 큰 쪽<br>대분수: 자연수 먼저, 같으면 분자<br>모양이 다르면: 한쪽으로 바꿔서</div>`);
    fsay('정리! 분모가 같으면 <b>분자</b>, 대분수는 <b>자연수 먼저</b>, 모양이 다르면 <b>바꿔서</b> 비교해. 7/4 = 1과 3/4이야!', 'explain');
  },
];

/* ---------- 문제 한 개 진행 (연습 · 따라 풀기) ---------- */
// u = {svg, cap, pad, alive, lim, guided}. 돌려줌 {ok, tries, first}
const FRAC_ITEM = {};
FRAC_ITEM.shape = async (q, u) => {
  const big = q.shape === 'pizza' ? 340 : 580, P = FracScene.Shape(u.svg, q.shape, 370, 310, big);
  if (q.task === 'read'){
    fsetQ('색칠한 부분을 분수로 써 봐');
    await P.cut(q.pieces); if (!u.alive()) return null;
    P.setSelected(firstK(q.colored));
    fsay(u.guided ? '전체는 몇 조각으로 똑같이 나눴을까? 그게 <b>분모</b>야. 색칠한 조각 수는 <b>분자</b>!' : '분수로 써 봐.', 'think');
    return fpad(u.alive, u.pad, q, {lim:u.lim, reveal:async()=>{ firstK(q.colored).forEach(i=>P.flash(i)); }});
  }
  // paint: 몇 조각으로 자를지 고르고 → 분자만큼 칠하기
  fsetQ(`${frTxt(q.colored, q.pieces)}만큼 색칠해 봐`);
  u.pad.numberMode(false); u.pad.set(q.colored, q.pieces);
  fsay(u.guided ? `먼저 몇 조각으로 똑같이 자를까? <b>분모</b>가 전체를 똑같이 나눈 수야!` : '몇 조각으로 자를까?', 'think');
  let tries = 0, first = null, cutT = 0;
  while (u.alive()){
    fnow({wait:'opt', ans:`${q.pieces}조각`});
    const v = await fchips(u.svg.parentNode, range(2, 8), x=>`${x}조각`);
    fdone(); if (!u.alive()) return null;
    if (v === q.pieces){ SFX.right(); break; }
    tries++; cutT++; first = first || (v === q.colored ? 'swap' : 'other'); SFX.wrong();
    if (cutT >= u.lim){ fsay(fq(`분모가 <b>${q.pieces}</b>${fjo(q.pieces,'이니까','니까')} ${q.pieces}조각으로 잘라야 해!`, `정답은 <b>${q.pieces}조각</b>!`), 'comfort'); await fwait(900); break; }
    fsay(fq(v === q.colored ? fracWrongMsg('swap', q) : `분모는 <b>${q.pieces}</b>${iya(q.pieces)}. 전체를 몇 조각으로 나눠야 할까?`, QW), 'comfort');
    await fwait(500); if (!u.alive()) return null;
  }
  let paintT = 0;
  await P.cut(q.pieces); if (!u.alive()) return null;
  fsay(u.guided ? `잘랐어! 이제 <b>분자</b>만큼, ${q.colored}조각을 눌러 색칠해 봐.` : '색칠하고 <b>다 칠했어</b>를 눌러!', 'cheer');
  while (u.alive()){
    const sel = await ftapDone(u.alive, P, firstK(q.colored)); if (!u.alive()) return null;
    if (sel.length === q.colored){ SFX.right(); return {ok:true, tries, first}; }
    tries++; paintT++; first = first || (sel.length === q.pieces - q.colored ? 'swap' : 'other'); SFX.wrong();
    if (paintT >= u.lim){ P.setSelected(firstK(q.colored)); firstK(q.colored).forEach(i=>P.flash(i)); fsay(fq(`분자가 <b>${q.colored}</b>이니까 ${q.colored}조각을 칠하면 돼. 이렇게!`, '정답은 이렇게!'), 'comfort'); await fwait(1800); return {ok:false, tries, first}; }
    fsay(fq(`지금 <b>${sel.length}조각</b>을 칠했어. 분자 <b>${q.colored}</b>만큼 칠해야 해!`, QW), 'comfort'); await fwait(500); if (!u.alive()) return null;
  }
  return null;
};
FRAC_ITEM.equal = async (q, u) => {
  fsetQ('똑같이 나눈 것을 찾아 눌러 봐');
  const xs = [130, 370, 610], objs = q.cuts.map((ct, k)=>FracScene.Shape(u.svg, q.shape, xs[k], 300, 200));
  await Promise.all(q.cuts.map((ct, k)=>objs[k].cut(ct.pieces, {unequal:!ct.equal}))); if (!u.alive()) return null;
  fsay('골라 봐!', 'think');
  const ans = q.cuts.findIndex(ct=>ct.equal);
  let tries = 0, first = null;
  while (u.alive()){
    const k = await ftapPick(u.alive, objs, ans); if (!u.alive()) return null;
    if (k === ans){ SFX.right(); objs[k].items.forEach((_,i)=>objs[k].flash(i)); return {ok:true, tries, first}; }
    tries++; first = first || 'unequal'; SFX.wrong();
    if (tries >= u.lim){ objs[ans].items.forEach((_,i)=>objs[ans].flash(i)); fsay(fq('반짝이는 피자가 조각 크기가 모두 같아. 이것만 분수로 말할 수 있어!', '정답은 반짝이는 피자야!'), 'comfort'); await fwait(1800); return {ok:false, tries, first}; }
    fsay(fq(fracWrongMsg('unequal', q) + ' 조각들의 크기를 잘 봐!', QW), 'comfort'); await fwait(500); if (!u.alive()) return null;
  }
  return null;
};
FRAC_ITEM.unit = async (q, u) => {
  fsetQ(`${frTxt(1, q.a)}과 ${frTxt(1, q.b)} 중 더 큰 조각을 눌러 봐`);
  const A = FracScene.Shape(u.svg, 'bar', 400, 220, 520), B = FracScene.Shape(u.svg, 'bar', 400, 410, 520);
  svgFrac(u.svg, 70, 220, 1, q.a); svgFrac(u.svg, 70, 410, 1, q.b);
  await Promise.all([A.cut(q.a), B.cut(q.b)]); if (!u.alive()) return null;
  A.setSelected([0]); B.setSelected([0]);
  fsay('골라 봐!', 'think');
  const ans = q.a < q.b ? 0 : 1;
  let tries = 0, first = null;
  while (u.alive()){
    const k = await ftapPick(u.alive, [A, B], ans); if (!u.alive()) return null;
    if (unitDiagnose(q, k === 0 ? 'a' : 'b') === 'ok'){ SFX.right(); return {ok:true, tries, first}; }
    tries++; first = first || 'unit'; SFX.wrong();
    if (tries >= u.lim){ [A, B][ans].flash(0); fsay(fq(`${fracWrongMsg('unit', q)} 그래서 `, '정답은 ') + `<b>1/${Math.min(q.a, q.b)}</b>이 더 커!`, 'comfort'); await fwait(1800); return {ok:false, tries, first}; }
    fsay(fq(fracWrongMsg('unit', q) + ' 칠한 조각의 길이를 비교해 봐!', QW), 'comfort'); await fwait(500); if (!u.alive()) return null;
  }
  return null;
};
FRAC_ITEM.group = async (q, u) => {
  const e = fracExpect(q), read = q.task === 'read';
  const C = FracScene.Candies(u.svg, q.total, {x:60, y:90, w:620, red: read ? firstK(q.part) : []});
  fsetQ(read ? `${q.total}${fjo(q.total,'을','를')} <b>${q.size}개씩</b> 묶으면 ${q.part}${fjo(q.part,'은','는')} ${q.total}의 몇 분의 몇?`
                         : `${q.total}의 ${frTxt(e.n, e.d)}만큼 칠해 봐 (<b>${q.size}개씩</b> 묶기)`);
  if (!read){ u.pad.numberMode(false); u.pad.set(e.n, e.d); }
  fsay(u.guided ? `먼저 사탕을 <b>${q.size}개씩</b> 묶어 볼까?` : '몇 개씩 묶을까?', 'think');
  let tries = 0, first = null;
  await fask(u.alive, [...new Set([2,3,4,5,6, q.size])].filter(x=>x < q.total).sort((a,b)=>a-b), q.size, ()=> `문제에서 <b>${q.size}개씩</b> 묶으라고 했어!`, v=>`${v}개씩`, u.svg.parentNode);
  if (!u.alive()) return null;
  await C.group(q.size); if (!u.alive()) return null;
  if (read){
    if (u.guided){
      fsay('전체는 <b>몇 묶음</b>일까?', 'think');
      await fnum(u.alive, u.pad, e.d, v => `끈으로 묶은 <b>묶음</b>을 세어 봐.`); if (!u.alive()) return null;
      fsay('빨간 사탕 묶음을 모두 눌러 봐!', 'think');
      await ftapGood(u.alive, C, firstK(e.n), ()=> '그 묶음에는 빨간 사탕이 없어!'); if (!u.alive()) return null;
      fsay(`전체 <b>${e.d}묶음</b> 중 <b>${e.n}묶음</b>이야. 분수로 써 봐! 분모부터.`, 'think');
    } else fsay('분수로 써 봐.', 'think');
    return fpad(u.alive, u.pad, q, {lim:u.lim, reveal:async()=>{ C.setSelected(firstK(e.n)); firstK(e.n).forEach(i=>C.flash(i)); }});
  }
  fsay(u.guided ? `${frTxt(e.n, e.d)}만큼이면 몇 묶음을 칠해야 할까? 묶음을 눌러 칠하고 <b>다 칠했어</b>를 눌러!` : '묶음을 눌러 칠하고 <b>다 칠했어</b>를 눌러!', 'think');
  while (u.alive()){
    const sel = await ftapDone(u.alive, C, firstK(e.n)); if (!u.alive()) return null;
    if (sel.length === e.n){ SFX.right(); return {ok:true, tries, first}; }
    tries++; first = first || (sel.length * q.size === e.n ? 'count' : sel.length === e.d - e.n ? 'swap' : 'other'); SFX.wrong();
    if (tries >= u.lim){ C.setSelected(firstK(e.n)); firstK(e.n).forEach(i=>C.flash(i)); fsay(fq(`전체 ${e.d}묶음 중 <b>${e.n}묶음</b>을 칠하면 돼. 이렇게!`, '정답은 이렇게!'), 'comfort'); await fwait(1800); return {ok:false, tries, first}; }
    fsay(fq(`지금 <b>${sel.length}묶음</b>을 칠했어. 분자 <b>${e.n}</b>만큼, ${e.n}묶음을 칠해야 해!`, QW), 'comfort'); await fwait(500); if (!u.alive()) return null;
  }
  return null;
};
FRAC_ITEM.amount = async (q, u) => {
  const one = q.total / q.d, cm = q.unit === 'cm';
  fsetQ(`${q.total}${q.unit}의 ${frTxt(q.n, q.d)}${fjo(q.n,'은','는')} 몇 ${q.unit}?`);
  let obj;
  if (cm){
    obj = FracScene.Ruler(u.svg, q.total, {x:60, y:220, w:600});
    fsay(u.guided ? `분모가 <b>${q.d}</b>${iya(q.d)}. 막대를 몇 칸으로 똑같이 나눌까?` : '몇 칸으로 나눌까?', 'think');
    await fask(u.alive, [...new Set([2,3,4,5,6,8, q.d])].filter(x=>x <= q.total).sort((a,b)=>a-b), q.d, ()=> `분모가 <b>${q.d}</b>${fjo(q.d,'이니까','니까')} 똑같이 ${q.d}칸으로 나눠야 해!`, v=>`${v}칸`, u.svg.parentNode); if (!u.alive()) return null;
    await obj.cut(q.d); if (!u.alive()) return null; obj.showLen(true);
    fsay(u.guided ? `한 칸은 <b>${one}cm</b>야. 분자만큼 <b>${q.n}칸</b>을 눌러 칠해 봐!` : '칸을 눌러 칠해 봐!', 'cheer');
  } else {
    const C = FracScene.Candies(u.svg, q.total, {x:60, y:56, w:620});
    fsay(u.guided ? `분모가 <b>${q.d}</b>${iya(q.d)}. 바구니 몇 개에 똑같이 나눠 담을까?` : '바구니 몇 개에 나눠 담을까?', 'think');
    await fask(u.alive, [...new Set([2,3,4,5,6, q.d])].sort((a,b)=>a-b), q.d, ()=> `분모가 <b>${q.d}</b>${fjo(q.d,'이니까','니까')} 바구니 ${q.d}개에 똑같이 나눠 담아야 해!`, v=>`바구니 ${v}개`, u.svg.parentNode); if (!u.alive()) return null;
    obj = FracScene.Baskets(u.svg, q.d, {x:60, y:250, w:620});
    await obj.deal(C); if (!u.alive()) return null;
    fsay(u.guided ? `한 바구니에 <b>${one}개</b>씩! 분자만큼 바구니 <b>${q.n}개</b>를 눌러 가져와 봐.` : '바구니를 눌러 가져와 봐!', 'cheer');
  }
  await ftapUntil(u.alive, obj, q.n); if (!u.alive()) return null;
  fsay(cm ? '칠한 길이는 몇 cm일까?' : '가져온 사탕은 모두 몇 개일까?', 'think');
  return fpad(u.alive, u.pad, q, {lim:u.lim, reveal:async()=>{ obj.setSelected(firstK(q.n)); firstK(q.n).forEach(i=>obj.flash(i)); }});
};
// 2차: 1/d이 k개 (그림 보고 쓰기)
FRAC_ITEM.count = async (q, u) => {
  fsetQ(q.text);
  const cnt = Math.max(1, Math.ceil(q.k / q.d)), P = FracScene.Pizzas(u.svg, cnt, q.d, {x:40, y:290, w:660, size:Math.min(230, 620/cnt - 24)});
  await P.cutAll(); if (!u.alive()) return null; P.fill(q.k);
  fsay(u.guided ? `칠한 1/${q.d} 조각이 몇 개인지 세어 봐. 그 수가 <b>분자</b>, 한 판을 나눈 수 ${q.d}${fjo(q.d,'이','가')} <b>분모</b>야.` : `칠한 부분을 ${formName(q.want)}로 써 봐.`, 'think');
  return fpad(u.alive, u.pad, q, {lim:u.lim, mixedPad:u.mixedPad, reveal:async()=>P.shapes.forEach((_,p)=>P.flash(p))});
};
FRAC_ITEM.whole = async (q, u) => {
  fsetQ(q.text);
  const P = FracScene.Pizzas(u.svg, q.w, q.d, {x:40, y:290, w:660, size:Math.min(240, 620/q.w - 24)});
  await Promise.all(P.shapes.map(S=>S.cut(1))); if (!u.alive()) return null; P.shapes.forEach(S=>S.setSelected([0]));
  fsay(u.guided ? `피자 <b>${q.w}판</b>이야. 한 판씩 눌러서 <b>${q.d}조각</b>으로 잘라 봐!` : '한 판씩 눌러 잘라 봐!', 'cheer');
  await fsplitAll(u.alive, P, q.d); if (!u.alive()) return null;
  fsay(u.guided ? `1/${q.d} 조각이 모두 몇 개일까? 분수로 써 봐.` : '분수로 써 봐.', 'think');
  return fpad(u.alive, u.pad, q, {lim:u.lim, mixedPad:u.mixedPad});
};
FRAC_ITEM.kindAsk = async (q, u) => {
  fsetQ(q.text);
  const units = Math.max(1, Math.ceil(q.n / q.d)), B = FracScene.FracBars(u.svg, q.n, q.d, units, {x:140, y:250, w:540});
  svgFrac(u.svg, 70, 250, q.n, q.d);
  await B.draw(); if (!u.alive()) return null;
  fsay(u.guided ? '분자와 분모를 비교해 봐. 진분수일까, 가분수일까?' : '진분수일까, 가분수일까?', 'think');
  const ans = kindOf(q.n, q.d) === 'proper' ? '진분수' : '가분수';
  let tries = 0, first = null;
  while (u.alive()){
    fnow({wait:'opt', ans});
    const v = await fchips(u.svg.parentNode, ['진분수', '가분수']); fdone(); if (!u.alive()) return null;
    if (v === ans){ SFX.right(); return {ok:true, tries, first}; }
    tries++; first = first || 'kind'; SFX.wrong();
    if (tries >= u.lim){ fsay(fq(`${fracWrongMsg('kind')} `, '정답은 ') + `${q.n}/${q.d}${fjo(q.n,'은','는')} <b>${ans}</b>!`, 'comfort'); await fwait(1800); return {ok:false, tries, first}; }
    fsay(fq(fracWrongMsg('kind'), QW), 'comfort'); await fwait(500); if (!u.alive()) return null;
  }
  return null;
};
FRAC_ITEM.classify = async (q, u) => { fsetQ(q.text); return fclassify(u.alive, u.svg, u.svg.parentNode, q.cards, Math.min(2, u.lim)); };
FRAC_ITEM.toMixed = async (q, u) => {
  fsetQ(q.text);
  const cnt = Math.ceil(q.n / q.d), Lo = FracScene.Loose(u.svg, q.n, q.d, {x:60, y:10, w:620, r:q.n > 12 ? 28 : 34});
  const P = FracScene.Pizzas(u.svg, cnt, q.d, {x:40, y:370, w:660, size:Math.min(180, 620/cnt - 24)}); u.svg.appendChild(Lo.g); await P.cutAll(); if (!u.alive()) return null;
  fsay(u.guided ? `1/${q.d} 조각 ${q.n}개를 한 판씩 모아 봐. 한 판에 <b>${q.d}조각</b>!` : '조각을 한 판씩 모아 봐!', 'cheer');
  await fgatherBtn(u.alive, Lo, P, q.d); if (!u.alive()) return null;
  fsay(u.guided ? `한 판이 몇 개, 남은 조각은 몇 개야? <b>자연수 칸</b>부터 써 봐.` : '대분수로 써 봐.', 'think');
  return fpad(u.alive, u.pad, q, {lim:u.lim, mixedPad:true, reveal:async()=>P.shapes.forEach((_,p)=>P.flash(p))});
};
FRAC_ITEM.toImproper = async (q, u) => {
  fsetQ(q.text);
  const P = FracScene.Pizzas(u.svg, q.w + 1, q.d, {x:40, y:290, w:660, size:Math.min(210, 620/(q.w+1) - 24)});
  await Promise.all(P.shapes.map((S, p)=>S.cut(p < q.w ? 1 : q.d))); if (!u.alive()) return null;
  P.shapes.forEach((S, p)=>S.setSelected(p < q.w ? [0] : firstK(q.n)));
  fsay(u.guided ? `한 판씩 눌러서 <b>${q.d}조각</b>으로 풀어 봐! 그다음 조각이 모두 몇 개인지 세어 봐.` : '한 판씩 눌러 풀어 봐!', 'cheer');
  await fsplitAll(u.alive, P, q.d, q.w); if (!u.alive()) return null;
  fsay(u.guided ? `1/${q.d} 조각이 모두 몇 개야? ${q.w} × ${q.d} + ${q.n}! 가분수로 써 봐.` : '가분수로 써 봐.', 'think');
  return fpad(u.alive, u.pad, q, {lim:u.lim, mixedPad:true});
};
FRAC_ITEM.cmp = async (q, u) => {
  fsetQ(q.text);
  const S = await fcmpScene(u.svg, q.a, q.b); if (!u.alive()) return null;
  const ans = cmpAns(q);
  if (u.guided && ans !== '='){
    fsay('어느 막대가 더 길까? 긴 쪽을 눌러 봐!', 'think');
    await fchoose(u.alive, [S.A, S.B], ans === '>' ? 0 : 1, ()=> '칠한 길이를 비교해 봐!'); if (!u.alive()) return null;
  }
  fsay(u.guided ? (q.a.w || q.b.w ? '대분수는 자연수부터! 모양이 다르면 바꿔서 비교해. 기호를 골라 봐.' : '분모가 같으면 분자를 비교해! 기호를 골라 봐.') : '○ 안에 들어갈 기호를 골라 봐.', 'think');
  return fsym(u.alive, u.svg.parentNode, q, u.lim);
};
const fracItem = (q, u) => { u.pad.clear(); return FRAC_ITEM[q.kind](q, u); };

/* ---------- 원리 · 따라 풀기 · 연습 ---------- */
async function fracLesson(n, onDone){
  const sg = ++SG, alive = () => sg === SG; clearTimers(); setCtrls();
  const steps = FRAC_LESSON[n];
  for (let i=0;i<steps.length;i++){
    const c = fracCtx(alive, `장면 ${i+1} / ${steps.length}`);
    await steps[i](c); if (!alive()) return;
    if (i < steps.length-1){ await fnext(alive, '다음 장면 ▶'); if (!alive()) return; }
  }
  Store.mark(n, 'lesson');
  await fnext(alive, '✋ 따라 풀기 ▶');
  if (alive()) onDone && onDone();
}
function fracBoard(){
  screenEl.innerHTML = ''; fx.innerHTML = '';
  const {pr, st} = rightPanel(); const pad = new FracPad(pr);
  return {pr, st, pad};
}
async function fracGuided(isl, onDone){
  const sg = ++SG, alive = () => sg === SG; clearTimers(); setCtrls();
  const set = FRAC_SETS.guided[isl], B = fracBoard();
  for (let i=0;i<set.length;i++){
    setCtrls(); B.st.innerHTML = `✋ 따라 풀기 ${i+1} / ${set.length}`;
    const L = FracScene.left();
    const r = await fracItem(set[i], {svg:L.svg, pad:B.pad, alive, lim:2, guided:true, mixedPad:isl >= 4});
    if (!alive() || !r) return;
    fsay(r.ok ? `${praise()} ${fracAnsTxt(set[i])}` : `괜찮아! 다음 문제에서 다시 해 보자.`, r.ok ? 'praise' : 'comfort');
    await fnext(alive, i < set.length-1 ? '다음 문제 ▶' : '다 했어 ▶'); if (!alive()) return;
  }
  Store.mark(isl, 'guided');
  fsay('따라 풀기 끝! 이제 혼자서 연습해 보자.', 'cheer');
  await fnext(alive, '✏️ 연습하러 ▶');
  if (alive()) onDone && onDone();
}
async function fracPractice(isl, opts={}){
  const sg = ++SG, alive = () => sg === SG; clearTimers(); setCtrls(); FQUIET = true;
  $('bottom').classList.add('pq'); setQ('');   // 루퍼드 자리를 비움 (버튼만 남김)
  const base = FRAC_SETS.practice[isl], data = Store.isl(isl), B = fracBoard(), prog = progDots(B.pr, base.length);
  const results = []; let i = 0, extra = 0;
  while (alive()){
    setCtrls();
    const inSet = i < base.length, q = inSet ? base[i] : FRAC_GEN[isl]();
    if (!inSet) extra++;
    setProg(prog, results, inSet ? i : -1);
    B.st.innerHTML = inSet ? `✏️ 연습 ${i+1} / ${base.length}` : `✏️ 더 풀기 ${extra}`; FQNO = inSet ? i + 1 : base.length + extra;
    const L = FracScene.left();
    const r = await fracItem(q, {svg:L.svg, pad:B.pad, alive, lim:3, mixedPad:isl >= 4});
    if (!alive() || !r) return;
    const outcome = r.ok ? (r.tries ? 'fix' : 'ok') : 'no';
    if (r.first) Store.mistake(r.first);
    if (inSet) results[i] = outcome;
    setProg(prog, results, -1);
    Store.ev('solve', {isl, q:q.text, r:outcome, type:r.first, help:outcome === 'no' ? 'sol' : 'none', extra:!inSet});
    if (outcome !== 'no'){ SFX.fanfare(); gemFly(1000, 200); fsay(`${praise()} ${fracAnsTxt(q)}`, 'praise'); }
    if (inSet) i++;
    const setDone = i >= base.length;
    if (setDone && !(data.practice && data.practice.done)){ data.practice = {done:true, ok:results.filter(x=>x==='ok').length, total:base.length}; Store.save(); }
    if (setDone && inSet) fsay(`${base.length}문제 끝! 한 번에 맞힌 문제 <b>${results.filter(x=>x==='ok').length}개</b>. 이제 <b>보물상자</b>를 열 수 있어!`, 'cheer');
    fdone();
    await new Promise(res=>setCtrls(
      setDone ? btn('pill y sm'+(inSet ? ' nudge' : ''), '🎁 보물상자', ()=>{ SG++; setCtrls(); opts.onTreasure && opts.onTreasure(); }) : null,
      btn('pill sm'+(setDone ? '' : ' nudge'), setDone ? '✏️ 더 풀기' : '다음 문제 ▶', ()=>{ setCtrls(); res(); })));
    if (!alive()) return;
  }
}

/* ---------- 분수 바다 단계 연결 ---------- */
function fracPhase(n, key){
  FQ_LOCK = false; FQUIET = false;
  if (key === 'lesson')   return safe(fracLesson)(n, ()=>openPhase(n, 'guided'));
  if (key === 'guided')   return safe(fracGuided)(n, ()=>openPhase(n, 'practice'));
  if (key === 'practice') return safe(fracPractice)(n, {onTreasure:()=>openPhase(n, 'treasure')});
  if (key === 'wp')    return safe(fracWordProblems)(()=>openPhase(n, 'blank'));
  if (key === 'blank') return safe(fracBlanks)(()=>openPhase(n, 'cards'));
  if (key === 'cards') return safe(fracCards)(()=>openPhase(n, 'est'));
  if (key === 'est')   return safe(fracLine)(()=>openPhase(n, 'treasure'));
}

/* ---------- 섬 6 · 분수 보물섬: 문장제 · 빈칸 추리 · 숫자카드 · 수직선 ---------- */
const FRAC_APPLY_NAME = {wp:'📖 문장제', blank:'🔍 빈칸 추리', cards:'🃏 숫자카드', est:'📏 수직선'};
function fracApplyDone(key, onDone){
  FQ_LOCK = false; Store.mark(6, key); SFX.fanfare(); confetti(30, 1220);
  fsay(`<b>${FRAC_APPLY_NAME[key]}</b> 완료! 끝까지 해냈어, {n} 대장님!`, 'praise');
  setCtrls(btn('pill nudge', '다음 활동 ▶', ()=>{ setCtrls(); onDone && onDone(); }));
}
function fracApplyStart(){ const sg = ++SG, alive = () => sg === SG; clearTimers(); setCtrls(); const B = fracBoard(); return {alive, B}; }
async function fracWordProblems(onDone){
  const {alive, B} = fracApplyStart(), prog = progDots(B.pr, FRAC_WP.length), res = [];
  for (let i=0;i<FRAC_WP.length;i++){
    const w = FRAC_WP[i]; setProg(prog, res, i); B.st.innerHTML = `📖 문장제 ${i+1} / ${FRAC_WP.length}`;
    FQ_LOCK = false; fsetQ(`${w.icon} ${w.story}`, '문장제'); FQ_LOCK = true;
    const L = FracScene.left(); B.pad.clear(); let r;
    const u = {svg:L.svg, pad:B.pad, alive, lim:3, mixedPad:true};
    if (w.ans.type === 'num') r = await FRAC_ITEM.amount({kind:'amount', total:20, n:3, d:4, unit:'cm'}, u);
    else if (w.ans.type === 'frac'){
      const q = {kind:'frac', w:w.ans.w, n:w.ans.n, d:w.ans.d, want:w.ans.want}, num = fracValue(q).num, cnt = Math.ceil(num / q.d);
      if (q.d === 6){ const P = FracScene.Pizzas(L.svg, cnt, q.d, {x:40, y:290, w:660, size:200}); await P.cutAll(); if (!alive()) return; P.fill(num); }
      else { const Bx = FracScene.FracBars(L.svg, num, q.d, cnt, {x:120, y:280, w:560}); await Bx.draw(); if (!alive()) return; FracScene.el('text', {x:400, y:370, 'text-anchor':'middle', 'font-size':24, 'font-weight':900, fill:FracScene.INK}, L.svg).textContent = '한 칸 = 1/5 L · 한 막대 = 1 L'; }
      fsay(`이야기를 읽고 <b>${formName(q.want)}</b>로 써 봐.`, 'think');
      r = await fpad(alive, B.pad, q, {lim:3, mixedPad:true});
    } else {
      const q = CMP(V(2,3,8), V(0,21,8)); await fcmpScene(L.svg, q.a, q.b); if (!alive()) return;
      fsay('어느 털실이 더 길까? 막대를 보고 골라 봐.', 'think');
      const ok = await fask(alive, w.ans.opts, w.ans.opts[w.ans.ok], ()=> '2와 3/8을 가분수로 바꾸면 19/8야. 21/8과 비교해 봐!', String, L.pl);
      r = ok === null ? null : {ok:!!ok, tries:ok ? 0 : 1, first:ok ? null : 'compare'};
    }
    if (!alive() || !r) return;
    if (r.first && r.first !== 'same') Store.mistake(r.first);
    res[i] = r.ok ? (r.tries ? 'fix' : 'ok') : 'no'; setProg(prog, res, -1);
    fsay(`${r.ok ? praise() : '괜찮아!'} ${w.why}`, r.ok ? 'praise' : 'comfort');
    await fnext(alive, i < FRAC_WP.length-1 ? '다음 문제 ▶' : '다 했어 ▶'); if (!alive()) return;
  }
  fracApplyDone('wp', onDone);
}
async function fracBlanks(onDone){
  const {alive, B} = fracApplyStart(), prog = progDots(B.pr, FRAC_BLANK.length), res = [];
  for (let i=0;i<FRAC_BLANK.length;i++){
    const b = FRAC_BLANK[i]; setProg(prog, res, i); B.st.innerHTML = `🔍 빈칸 추리 ${i+1} / ${FRAC_BLANK.length}`;
    fsetQ(b.text, '빈칸');
    const L = FracScene.left(), t = FracScene.el('text', {x:370, y:290, 'text-anchor':'middle', 'font-size':56, 'font-weight':900, fill:FracScene.INK}, L.svg);
    t.textContent = b.text.split(' 에서')[0];
    fsay('□에 들어갈 수를 찾아 써 봐!', 'think');
    const r = await fnum(alive, B.pad, b.ans, ()=> b.hint, 2, '□는?'); if (!alive() || r === null) return;
    if (r !== true) Store.mistake(b.mis);
    res[i] = r === true ? 'ok' : r ? 'fix' : 'no'; setProg(prog, res, -1);
    fsay(`${r ? praise() + ' ' : ''}${b.why}`, r ? 'praise' : 'explain');
    await fnext(alive, i < FRAC_BLANK.length-1 ? '다음 문제 ▶' : '다 했어 ▶'); if (!alive()) return;
  }
  fracApplyDone('blank', onDone);
}
// 숫자카드 3장을 눌러 [자연수][분자/분모] 자리에 차례로 놓기
async function fracCards(onDone){
  const {alive, B} = fracApplyStart(); B.pad.clear();
  for (let i=0;i<FRAC_CARDS.length;i++){
    const R = FRAC_CARDS[i], goal = R.goal === 'max' ? '가장 큰' : '가장 작은';
    B.st.innerHTML = `🃏 숫자카드 ${i+1} / ${FRAC_CARDS.length}`;
    fsetQ(`숫자카드 ${R.cards.join(', ')}${fjo(R.cards[R.cards.length-1],'을','를')} 한 번씩 써서 ${goal} 대분수 만들기`, '카드');
    const L = FracScene.left(), INK = FracScene.INK, svg = L.svg;
    // 자리: 자연수 · 분자 · 분모
    const slots = [{x:300, y:300, w:96, h:130}, {x:430, y:370, w:84, h:96}, {x:430, y:230, w:84, h:96}];   // 자연수 · 분모 · 분자
    slots.forEach(sl=>FracScene.el('rect', {x:sl.x-sl.w/2, y:sl.y-sl.h/2, width:sl.w, height:sl.h, rx:14, fill:'#FFF6E0', stroke:'#C9A04A', 'stroke-width':3, 'stroke-dasharray':'8 6'}, svg));
    FracScene.el('path', {d:'M380 300 H480', stroke:INK, 'stroke-width':5, 'stroke-linecap':'round'}, svg);
    [['자연수', 300, 390], ['분자', 530, 236], ['분모', 530, 376]].forEach(([t, x, y])=>{ const e = FracScene.el('text', {x, y, 'text-anchor':'middle', 'font-size':20, 'font-weight':800, fill:'#9A6A3A'}, svg); e.textContent = t; });
    let tries = 0;
    while (alive()){
      const cards = R.cards.map((v, k)=>{
        const x = 200 + k*170, y = 90, g = FracScene.el('g', {transform:`translate(${x},${y})`}, svg);
        FracScene.el('rect', {x:-44, y:-56, width:88, height:112, rx:14, fill:'#FFFDF7', stroke:INK, 'stroke-width':3}, g);
        const t = FracScene.el('text', {x:0, y:18, 'text-anchor':'middle', 'font-size':52, 'font-weight':900, fill:INK}, g); t.textContent = v;
        return {v, g, x, y, used:false};
      });
      const placed = [];
      const T = {sel:new Set(), busy:0, _tap(k){ const c = cards[k]; if (!c || c.used || placed.length >= 3) return;
        c.used = true; this.sel.add(k); const sl = slots[placed.length]; placed.push(c.v); SFX.tap();
        FracScene.tw(260, q=>c.g.setAttribute('transform', `translate(${c.x + (sl.x-c.x)*q},${c.y + (sl.y-c.y)*q}) scale(${1 - .15*q})`)); }};
      cards.forEach((c, k)=>{ c.g.style.cursor = 'pointer'; c.g.addEventListener('pointerdown', e=>{ e.preventDefault(); T._tap(k); }); });
      const order = [R.ans.w, R.ans.d, R.ans.n].map(v=>R.cards.indexOf(v));
      fsay(`카드를 눌러 <b>자연수 → 분모 → 분자</b> 차례로 놓아 봐. ${goal} 대분수를 만들어!`, 'think');
      fnow({wait:'tap', obj:T, want:order, doneLabel:'✔ 다 만들었어'});
      const act = await new Promise(res=>setCtrls(btn('pill nudge', '✔ 다 만들었어', ()=>{ if (placed.length < 3){ fsay('카드 3장을 모두 놓아 줘!', 'comfort'); return; } setCtrls(); res('done'); }), keep(btn('pill w sm', '↺ 다시', ()=>{ cards.forEach(c=>c.g.remove()); res('again'); })) ));
      fdone(); if (!alive()) return;
      if (act === 'again') continue;
      if (placed.length === 3 && cards.every(c=>c.used) && placed.join() === [R.ans.w, R.ans.d, R.ans.n].join()){ SFX.right(); fsay(`${praise()} ${goal} 대분수는 <b>${mixTxt(R.ans)}</b>!`, 'praise'); break; }
      tries++; SFX.wrong();
      const [w, d, n] = placed, msg = n >= d ? '대분수의 분수 부분은 <b>진분수</b>여야 해. 분자가 분모보다 작아야 하지!'
        : R.goal === 'max' ? '더 큰 수를 만들 수 있어! <b>가장 큰 카드</b>를 자연수에 놓아 봐.' : '더 작은 수를 만들 수 있어! <b>가장 작은 카드</b>를 자연수에 놓아 봐.';
      if (tries >= 2){ fsay(`${msg}<br>정답은 <b>${mixTxt(R.ans)}</b>!`, 'comfort'); Store.mistake('compare'); await fwait(1800); break; }
      fsay(msg, 'comfort'); await fwait(900); if (!alive()) return;
      cards.forEach(c=>c.g.remove());
    }
    await fnext(alive, i < FRAC_CARDS.length-1 ? '다음 문제 ▶' : '다 했어 ▶'); if (!alive()) return;
  }
  fracApplyDone('cards', onDone);
}
async function fracLine(onDone){
  const {alive, B} = fracApplyStart(), prog = progDots(B.pr, FRAC_LINE.length), res = []; B.pad.clear();
  for (let i=0;i<FRAC_LINE.length;i++){
    const l = FRAC_LINE[i], v = l.mixed ? asMixed(l.k, l.d) : {w:0, n:l.k, d:l.d};
    setProg(prog, res, i); B.st.innerHTML = `📏 수직선 ${i+1} / ${FRAC_LINE.length}`;
    fsetQ(`${mixTxt(v)}${fjo(v.n,'은','는')} 수직선의 어디일까?`, '수직선');
    const L = FracScene.left(), NL = FracScene.NumberLine(L.svg, l.max, l.d, {x:80, y:300, w:580});
    svgVal(L.svg, 370, 130, v);
    fsay(`작은 눈금 한 칸은 <b>1/${l.d}</b>이야. ${mixTxt(v)}의 자리를 눌러 봐!`, 'think');
    let t = 0, ok = false;
    while (alive()){
      fnow({wait:'tap', obj:NL, want:[l.k], pick:true});
      const k = await new Promise(rs=>{ NL.tappable(true); NL.onTap(x=>{ NL.tappable(false); rs(x); }); }); fdone(); if (!alive()) return;
      NL.setSelected([k]);
      if (k === l.k){ SFX.right(); ok = t === 0; break; }
      t++; SFX.wrong();
      if (t >= 2){ NL.setSelected([l.k]); fsay(`0에서부터 1/${l.d} 눈금을 <b>${l.k}칸</b> 가면 돼!`, 'comfort'); Store.mistake('other'); await fwait(1600); break; }
      fsay(`눈금 한 칸이 1/${l.d}이야. 0에서부터 몇 칸 가야 할까? ${l.mixed ? `${v.w}${fjo(v.w,'을','를')} 지나서 ${v.n}칸 더!` : ''}`, 'comfort'); await fwait(500); if (!alive()) return;
    }
    res[i] = ok ? 'ok' : t < 2 ? 'fix' : 'no'; setProg(prog, res, -1);
    fsay(`${ok || t < 2 ? praise() : '괜찮아!'} ${mixTxt(v)}${fjo(v.n,'은','는')} 1/${l.d}이 <b>${l.k}개</b>인 자리야.`, 'praise');
    await fnext(alive, i < FRAC_LINE.length-1 ? '다음 문제 ▶' : '다 했어 ▶'); if (!alive()) return;
  }
  fracApplyDone('est', onDone);
}

/* ---------- 보물상자 보조 ---------- */
// 왼쪽: 미션 그림 (아이가 직접 만져 볼 수 있음)
function fracTreasureSide(n){
  FQ_LOCK = false; const L = FracScene.left();
  fsetQ(['피자 8조각 중 3조각을 칠하면 전체의 몇 분의 몇?', '12를 3개씩 묶으면 빨간 사탕 9개는 12의 몇 분의 몇?', `12의 ${frTxt(2, 3)}는 몇 개?`,
         '1/4이 7개인 수를 가분수로', '11/4을 대분수로', '3과 1/5과 17/5 중 큰 수를 가분수로', '숫자카드 2, 5, 7로 만든 가장 큰 대분수'][n], '미션');
  screenEl.appendChild(L.pl);   // 보물상자 바탕 판 위에 보이게
  const sg = SG, alive = () => sg === SG;
  (async ()=>{
    if (n === 0){ const P = FracScene.Shape(L.svg, 'pizza', 370, 300, 340); await P.cut(8); if (!alive()) return; P.tappable(true); P.onTap(i=>P.toggle(i)); }
    else if (n === 1){ const C = FracScene.Candies(L.svg, 12, {x:60, y:90, w:620, red:firstK(9)}); await C.group(3); if (!alive()) return; C.tappable(true); C.onTap(i=>C.toggle(i)); }
    else if (n === 2){ const C = FracScene.Candies(L.svg, 12, {x:60, y:56, w:620}), B = FracScene.Baskets(L.svg, 3, {x:60, y:250, w:620}); await B.deal(C); if (!alive()) return; B.tappable(true); B.onTap(i=>B.toggle(i)); }
    else if (n === 3){ const P = FracScene.Pizzas(L.svg, 2, 4, {x:60, y:290, w:620, size:220}); await P.cutAll(); if (!alive()) return; P.shapes.forEach(S=>{ S.tappable(true); S.onTap(i=>S.toggle(i)); }); P.svg.appendChild(P.shapes[0].g); P.svg.appendChild(P.shapes[1].g); }
    else if (n === 4){ const Lo = FracScene.Loose(L.svg, 11, 4, {x:60, y:10, w:620, r:34}), P = FracScene.Pizzas(L.svg, 3, 4, {x:40, y:360, w:660, size:180}); L.svg.appendChild(Lo.g); await P.cutAll(); if (!alive()) return; fgatherTap(alive, Lo, P, 4).catch(()=>{}); fdone(); }
    else if (n === 5){ await fcmpScene(L.svg, V(3,1,5), V(0,17,5)); }
    else { [2,5,7].forEach((v, k)=>{ const g = FracScene.el('g', {transform:`translate(${220 + k*150},290)`}, L.svg);
      FracScene.el('rect', {x:-50, y:-64, width:100, height:128, rx:14, fill:'#FFFDF7', stroke:FracScene.INK, 'stroke-width':3}, g);
      const t = FracScene.el('text', {x:0, y:20, 'text-anchor':'middle', 'font-size':60, 'font-weight':900, fill:FracScene.INK}, g); t.textContent = v; }); }
  })().catch(()=>{});
}
// 보물 미션을 문제 모양으로 (같은 값의 다른 분수도 알아보려고)
const fracMissionQ = n => [{kind:'shape', pieces:8, colored:3}, {kind:'group', total:12, size:3, part:9}, null,
  {kind:'count', d:4, k:7, want:'improper'}, {kind:'toMixed', n:11, d:4}, {kind:'frac', w:0, n:17, d:5, want:'improper'}, {kind:'frac', w:7, n:2, d:5, want:'mixed'}][n];
function fracHelpTogether(n){
  fsay([`같이 생각해 보자! 피자를 똑같이 <b>8</b>조각으로 나눴으니 분모는 <b>8</b>. 칠한 조각 수가 분자야.`,
       `같이 생각해 보자! 3개씩 묶으면 전체는 <b>4묶음</b>, 빨간 사탕 9개는 <b>몇 묶음</b>일까? 묶음을 눌러 세어 봐.`,
       `같이 생각해 보자! 12를 바구니 3개에 나누면 한 바구니에 <b>4개</b>. 바구니 <b>2개</b>를 눌러 세어 봐.`,
       `같이 생각해 보자! 피자 판에 1/4 조각을 7개 칠해 봐. 분모는 <b>4</b>, 분자는 조각 수!`,
       `같이 생각해 보자! 조각을 눌러 4개씩 모으면 한 판. 한 판이 몇 개, 남은 조각은 몇 개야? <b>자연수 칸</b>부터 써.`,
       `같이 생각해 보자! 3과 1/5을 가분수로 바꾸면 3 × 5 + 1 = <b>16/5</b>. 17/5과 비교해 봐!`,
       `같이 생각해 보자! 가장 큰 카드 <b>7</b>을 자연수에, 남은 2와 5로 <b>진분수</b>를 만들어 봐.`][n], 'think');
}
const fracCodeWhy = n => ['(전체 8조각 중 3조각 = 3/8)', '(전체 4묶음 중 3묶음 = 3/4)', '(12 ÷ 3 = 4, 4 × 2 = 8)',
  '(1/4이 7개 = 7/4)', '(4조각씩 2판, 남은 3조각 = 2와 3/4)', '(3과 1/5 = 16/5 < 17/5)', '(가장 큰 7을 자연수에, 2/5는 진분수)'][n] || '';

/* ---------- 부모님 화면 ---------- */
const PARENT_TIPS_FRAC = {
  0: ['피자를 다르게(크기가 다르게) 자르면 왜 분수라고 할 수 없을까?', '1/2과 1/3 중 왜 1/2 조각이 더 클까?'],
  1: ['사탕 6개는 왜 12의 6/12이 아니라 2/4라고 했을까?', '같은 사탕을 6개씩 묶으면 분수가 어떻게 바뀔까?'],
  2: ['12의 1/3을 알면 2/3는 어떻게 구할까?', '나눗셈 바다에서 배운 나눗셈이 어디에 쓰였을까?'],
  3: ['4/4는 왜 1과 같을까?', '진분수와 가분수는 어떻게 구별할까? 2 = □/3에서 □는?'],
  4: ['11/4을 피자로 그리면 몇 판과 몇 조각일까?', '2와 1/3을 가분수로 바꿀 때 왜 2 × 3을 할까?'],
  5: ['분모가 같으면 왜 분자만 비교해도 될까?', '13/5과 2와 4/5는 어떻게 비교할까?'],
  6: ['숫자카드로 가장 큰 대분수를 만들려면 어떤 카드를 자연수에 놓을까?', '수직선에서 7/4은 1과 2 사이 어디쯤일까?'],
};
const FRAC_ADVICE = {
  swap:    '분자와 분모를 바꿔 썼어요. "아래는 똑같이 나눈 수, 위는 그중 가리킨 수"를 피자 섬 원리 장면으로 다시 보여 주세요. 읽을 때도 분모부터(4분의 3) 읽게 해 주세요.',
  count:   '묶음 대신 사탕 개수로 셌어요. 사탕 묶음 섬 3번 장면("왜 분자가 6이 아닐까?")을 다시 보며, 끈으로 묶은 한 묶음이 한 조각이라는 점을 짚어 주세요.',
  unequal: '똑같이 나누지 않은 것도 분수로 보았어요. 크기가 다른 조각으로 나눈 피자를 함께 보며 "공평한가?"를 물어봐 주세요.',
  unit:    '단위분수 크기를 거꾸로 생각했어요. 같은 막대를 2명, 3명이 나눠 먹는 이야기로 "나눈 수가 많을수록 한 조각은 작다"를 확인해 주세요.',
  part:    '분수만큼을 구할 때 한 묶음(1/분모)만 구하고 멈췄어요. "분모만큼 나누고, 분자만큼 가져오기" 두 단계를 소리 내어 말하게 해 주세요.',
  mixed:   '대분수와 가분수를 바꿀 때 실수했어요. 대분수 섬의 "조각 모으기·한 판 풀기" 장면을 다시 보며, 가분수 → 대분수는 분모씩 모으기, 대분수 → 가분수는 "자연수 × 분모 + 분자"를 소리 내어 말하게 해 주세요.',
  kind:    '진분수와 가분수를 헷갈렸어요. "분자가 분모보다 작으면 1보다 작다(진분수)"를 4/4 = 1 피자 그림과 함께 확인해 주세요.',
  compare: '분수 크기 비교에서 실수했어요. 분모가 같으면 분자, 대분수는 자연수부터, 모양이 다르면 한쪽으로 바꿔서 비교한다는 순서를 함께 짚어 주세요.',
  other:   '그림을 보며 전체(분모)와 부분(분자)을 먼저 말로 확인하는 습관을 길러 주세요.',
};
