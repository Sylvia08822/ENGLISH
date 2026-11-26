import { words, sections, contexts } from './vocabulary.js';
const app = document.querySelector('#app'), modal = document.querySelector('#modal');
const byId = new Map(words.map(w=>[w.id,w]));
const paths = {home:'<path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z"/>',book:'<path d="M3 4h6l3 2 3-2h6v15h-6l-3 2-3-2H3zM12 6v15"/>',history:'<rect x="3" y="5" width="18" height="16" rx="1"/><path d="M7 3v5m10-5v5M3 11h18m-13 5 2 2 4-4"/>',user:'<circle cx="12" cy="8" r="3.5"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>',arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',up:'<path d="M5 19 19 5M6 5h13v13"/>',back:'<path d="M20 12H5m6-6-6 6 6 6"/>',edit:'<path d="m4 16-1 5 5-1L20 8l-4-4zM13 7l4 4"/>',check:'<path d="m3 12 6 6L21 6"/>',repeat:'<path d="M3 10a9 9 0 1 1 1 8M3 4v6h6"/>'};
const icon = n => '<svg aria-hidden="true" class="icon" viewBox="0 0 24 24">'+paths[n]+'</svg>';
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2,'0');
const dayOf = d => d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today = () => dayOf(new Date());
const deltaDay = (day, n) => {const d=new Date(day+'T12:00:00');d.setDate(d.getDate()+n);return dayOf(d)};
const uid = () => {const b=crypto.getRandomValues(new Uint8Array(16));b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;const s=Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');return [s.slice(0,8),s.slice(8,12),s.slice(12,16),s.slice(16,20),s.slice(20)].join('-')};
const read = (k, fallback=null) => {try{return JSON.parse(localStorage.getItem(k))??fallback}catch{return fallback}};
const put = (k,v) => localStorage.setItem(k,JSON.stringify(v));
const profileKey='wordlog.profile';
let user=read(profileKey), events=[], deck=null, revealed=false, busy=false, syncText='', noticeTimer;
let section='all', kind='全部', search='', onlyMissed=false;
const scope=()=> user?.id || 'guest';
const key=(part,owner=scope())=>'wordlog.'+owner+'.'+part;
function reload(){
  const prefix=key('event.');
  events=Object.keys(localStorage).filter(k=>k.startsWith(prefix)).map(k=>read(k)).filter(Boolean).sort((a,b)=>a.at-b.at || a.id.localeCompare(b.id));
  deck=read(key('deck'));
}
function append(event){put(key('event.'+event.id),event);events.push(event);if(user) queueMicrotask(sync)}
function note(message){const el=document.querySelector('#notice');el.textContent=message;el.classList.add('notice-show');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.classList.remove('notice-show'),2600)}
const goal = () => events.filter(e=>e.type==='goal').at(-1)?.goal || 10;
const marks = () => events.filter(e=>e.type==='mark');
function stats(){
  const days=new Map(), latest=new Map(), hits=new Map(), checked=new Set();
  let target=10;
  for(const e of events){
    if(e.type==='goal')target=e.goal;
    const seen=days.get(e.day)||new Set();
    if(e.type==='mark'){
      seen.add(e.word);days.set(e.day,seen);latest.set(e.word,e);
      hits.set(e.word,e.mark==='again'?0:(hits.get(e.word)||0)+1);
    }
    if(seen.size >= e.goal)checked.add(e.day);
  }
  return {days,latest,hits,checked,target};
}
const route=()=>location.hash.slice(1).split('?')[0]||'home';
function go(to){if(route()===to){render();window.scrollTo(0,0)}else location.hash=to}
function topLine(name,en){const d=new Date();return '<div class="topline"><span class="kicker">'+en+' / '+name+'</span><span class="date">'+d.getFullYear()+'.'+pad(d.getMonth()+1)+'.'+pad(d.getDate())+' '+['SUN','MON','TUE','WED','THU','FRI','SAT'][d.getDay()]+'</span></div>'}
function drawHeader(){
  const active=route();
  document.querySelector('nav').innerHTML=[['home','学习台'],['book','词库'],['history','打卡记录']].map(([id,label])=>'<a href="#'+id+'" '+(active===id?'aria-current="page" class="active"':'')+'>'+icon(id)+label+'</a>').join('');
  document.querySelector('#account').innerHTML=icon('user')+'<span>'+esc(user?.name||'登录同步')+'</span>';
}
function week(s){
  const date=today(), monday=deltaDay(date,-((new Date().getDay()+6)%7));
  return '<div class="week">'+['一','二','三','四','五','六','日'].map((label,i)=>{
    const at=deltaDay(monday,i),done=s.checked.has(at);
    return '<div class="'+(at===date?'today ':'')+(done?'done':'')+'" title="'+at+' · '+(done?'已打卡':(s.days.get(at)?.size||0)+' 词')+'"><small>周'+label+'</small><b>'+ (done?icon('check'):at.slice(-2))+'</b></div>';
  }).join('')+'</div>';
}
function streak(s){let date=today(),n=0;if(!s.checked.has(date)) date=deltaDay(date,-1);while(s.checked.has(date)){n++;date=deltaDay(date,-1)}return n}
function dashboard(){
  const s=stats(),count=s.days.get(today())?.size||0, g=goal();
  return topLine('学习台','DASHBOARD')+`<section class="hero"><div class="hero-copy"><div class="eyebrow"><span class="unit-chip">UNIT 01</span><span>单元词库</span></div><h1 lang="en"><span>YOUTH</span><span>ON THE RISE.</span></h1><p class="subtitle">《理解当代中国·大学英语综合教程 1》</p><div class="hero-actions"><button class="primary" data-act="daily">${deck?.queue[deck.index]?'继续背词':'开始背词'} ${icon('arrow')}</button><a class="ghost" href="#book">${icon('book')} 浏览词库</a></div></div>
  <figure class="poster"><img src="/mountain.png" alt="海子山课文主题插画，月光下的高原等高线山景"><div class="poster-top"><span>UNIT 01 / READING</span><span>FIG. 01</span></div><figcaption><div><small>海子山 · 海拔 4,410 米</small><strong>HAIZI MOUNTAIN</strong></div><span class="cross" aria-hidden="true">⌖</span></figcaption></figure></section>
  <div class="blocks"><section class="panel"><div class="panel-head"><h2>今日进度 <small class="section-tag">DAILY GOAL</small></h2><button class="link" data-act="goal">${icon('edit')} 调整目标</button></div><div class="meterline"><b class="big">${pad(count)}</b><small>/ ${g} 词</small><span class="meta">${s.checked.has(today())?'今日已打卡':'还差 '+Math.max(0,g-count)+' 词打卡'}</span></div><div class="meter" aria-label="已背 ${count} 个词"><i style="width:${Math.min(100,count/g*100)}%"></i></div></section>
  <section class="panel"><div class="panel-head"><h2>本周打卡 <small class="section-tag">THIS WEEK</small></h2><a class="link" href="#history">记录 ${icon('up')}</a></div>${week(s)}</section></div>
  <div class="section-head"><h2>按板块背词 <small class="section-tag">WORD SETS</small></h2><span class="meta">${words.length} 词条</span></div><div class="rows">${sections.map((n,i)=>'<button class="rowbtn" data-act="section" data-n="'+i+'"><span class="index">0'+(i+1)+'</span><span class="name">'+esc(n)+'</span><span class="meta">'+words.filter(w=>w.section===i).length+' 词</span>'+icon('up')+'</button>').join('')}</div>`;
}
function filtered(){
  const latest=stats().latest,q=search.trim().toLowerCase();
  return words.filter(w=>(section==='all'||w.section===Number(section)) && (kind==='全部'||w.kind===kind) && (!onlyMissed||latest.get(w.id)?.mark==='again') && (!q||(w.word+' '+w.meaning).toLowerCase().includes(q)));
}
function wordRows(){
  const list=filtered(), s=stats();
  return '<div class="library-tools"><span class="meta">'+list.length+' 个词条</span><button class="primary" data-act="start-set" '+(!list.length?'disabled':'')+'>背这组词 '+icon('arrow')+'</button></div><div class="rows">'+(list.length?list.map(w=>{
    const m=s.latest.get(w.id)?.mark;
    return '<button class="rowbtn" data-act="detail" data-w="'+esc(w.id)+'"><span class="name">'+esc(w.word)+'<small>'+esc(w.meaning)+'</small></span><span class="status '+(m||'')+'">'+(m==='known'?'记住了':m==='again'?'待复习':w.kind)+'</span>'+icon('up')+'</button>';
  }).join(''):'<p class="empt">这里还没有符合条件的词条。</p>')+'</div>';
}
function library(){return topLine('词库','VOCABULARY')+'<h1 class="page-title">单元词库</h1><p class="page-sub">Unit 01 · Youth on the rise</p><div class="filters"><select id="section" aria-label="教材板块"><option value="all">全部板块</option>'+sections.map((s,i)=>'<option value="'+i+'" '+(String(section)===String(i)?'selected':'')+'>'+esc(s)+'</option>').join('')+'</select><input class="search" id="search" aria-label="查找英文或中文" placeholder="查找英文或中文…" value="'+esc(search)+'"></div><div class="filters">'+['全部','单词','短语','专名'].map(k=>'<button data-act="kind" data-val="'+k+'" class="'+(k===kind?'selected':'')+'">'+k+'</button>').join('')+'<button data-act="missed" aria-pressed="'+onlyMissed+'" class="'+(onlyMissed?'selected':'')+'">待复习</button></div><div id="word-list">'+wordRows()+'</div>'}
function context(w){
  const ctx=contexts[w.id];
  return ctx?'<details class="context"><summary>查看教材原句</summary><p lang="en">'+esc(ctx.sentence)+'</p><small>'+esc(ctx.source)+'</small></details>':'';
}
function history(){
  const s=stats(),list=marks(),days=[...s.days.keys()].reverse();
  return topLine('打卡记录','LOGBOOK')+'<h1 class="page-title">打卡记录</h1><p class="page-sub">累计打卡 '+s.checked.size+' 天 · 连续 '+streak(s)+' 天 · 背过 '+s.latest.size+' 个不同词条</p><section class="panel"><div class="panel-head"><h2>本周打卡</h2><span class="meta">'+(user?esc(syncText||'个人记录'):'保存在此浏览器')+'</span></div>'+week(s)+'</section><div class="section-head"><h2>背词足迹</h2><button class="link" data-act="mistakes">复习生词 '+icon('arrow')+'</button></div>'+
  (days.length?days.map((day,i)=>{
    const sessions=new Map();list.filter(e=>e.day===day).forEach(e=>{if(!sessions.has(e.session))sessions.set(e.session,[]);sessions.get(e.session).push(e)});
    return '<details class="daygroup" '+(!i?'open':'')+'><summary>'+day+' <span class="meta">'+s.days.get(day).size+' 词 · '+sessions.size+' 次背词'+(s.checked.has(day)?' · 已打卡':'')+'</span></summary>'+[...sessions.values()].reverse().map(arr=>'<p class="session-title">'+new Date(arr[0].at).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false})+' 开始 · '+arr.length+' 次标记</p>'+arr.map(e=>'<div class="attempt"><button class="link" data-act="detail" data-w="'+esc(e.word)+'">'+esc(byId.get(e.word)?.word||e.word)+'</button><span class="status '+e.mark+'">'+(e.mark==='known'?'记住了':'再背一次')+'</span></div>').join('')).join('')+'</details>';
  }).join(''):'<div class="empt">翻开第一张词卡并标记，这里就会留下你的第一条记录。<div class="card-actions"><button class="primary" data-act="daily">开始背词 '+icon('arrow')+'</button></div></div>');
}
function makeDeck(ids,label){
  if(!ids.length)return;
  deck={session:uid(),label,queue:ids,initial:ids.length,index:0};put(key('deck'),deck);revealed=false;go('study');
}
function daily(){
  if(deck && deck.queue[deck.index]){revealed=false;go('study');return}
  const s=stats(),date=today(),seen=s.days.get(date)||new Set();
  function rank(w){
    const e=s.latest.get(w.id);
    if(seen.has(w.id))return 5;
    if(e?.mark==='again')return 0;
    if(!e)return 2;
    const gap=[1,2,4,7,14,30][Math.min(5,Math.max(0,s.hits.get(w.id)-1))];
    return deltaDay(e.day,gap)<=date?1:3;
  }
  const ids=[...words].sort((a,b)=>rank(a)-rank(b)).slice(0,Math.max(1,goal()-seen.size>0?goal()-seen.size:goal())).map(w=>w.id);
  makeDeck(ids,'今日背词');
}
function study(){
  if(!deck)return topLine('背词','FLASHCARDS')+'<div class="empt">选择一组词开始背诵。</div><button class="primary" data-act="daily">开始背词</button>';
  const w=byId.get(deck.queue[deck.index]);
  if(!w)return topLine('背词','FLASHCARDS')+'<div class="study"><div class="card"><span class="eyebrow"><span class="unit-chip">SESSION COMPLETE</span></span><h1 class="page-title">这组背完了。</h1><p class="subtitle">本次背了 '+deck.initial+' 个不同词条，共标记 '+deck.index+' 次。'+(stats().checked.has(today())?'今天已打卡。':'今天的进度已保存。')+'</p></div><div class="study-actions"><a class="ghost" href="#history">查看记录</a><button class="primary" data-act="daily">再背一组 '+icon('arrow')+'</button></div></div>';
  return topLine('背词','FLASHCARDS')+'<div class="study"><div class="study-top between"><a href="#home" class="link">'+icon('back')+' 返回学习台</a><span class="meta">'+esc(deck.label)+' · '+(deck.index+1)+' / '+deck.queue.length+'</span></div><div class="meter"><i style="width:'+deck.index/deck.queue.length*100+'%"></i></div><article class="card"><div class="eyebrow"><span class="unit-chip">UNIT 01</span><span>'+w.kind+' / P.'+w.page+'</span></div><h1 class="term" lang="en">'+esc(w.word)+'</h1>'+(revealed?'<p class="meaning"><i class="part">'+w.part+'</i>'+esc(w.meaning)+'</p>'+context(w):'<p class="recall">回想一下，这个'+(w.kind==='短语'?'短语':'词')+'是什么意思？</p>')+'</article><div class="study-actions">'+(revealed?'<button class="ghost" data-act="again">'+icon('repeat')+' 再背一次</button><button class="primary" data-act="known">'+icon('check')+' 记住了</button>':'<button class="primary" data-act="reveal">查看释义 '+icon('arrow')+'</button>')+'</div></div>';
}
function render(){drawHeader();const page=route();app.innerHTML=page==='book'?library():page==='history'?history():page==='study'?study():dashboard()}
function mark(value){
  if(!revealed||!deck||!deck.queue[deck.index])return;
  const word=deck.queue[deck.index],date=today(),was=stats().checked.has(date);
  append({id:uid(),type:'mark',word,mark:value,at:Date.now(),day:date,goal:goal(),session:deck.session});
  if(value==='again')deck.queue.splice(Math.min(deck.index+4,deck.queue.length),0,word);
  deck.index++;put(key('deck'),deck);revealed=false;render();
  if(!was&&stats().checked.has(date))note('今日目标达成，已自动打卡');
}
function dialog(title,html){
  document.querySelector('#dialog-body').innerHTML='<div class="between"><h2>'+esc(title)+'</h2><button class="close" data-act="close" aria-label="关闭">×</button></div>'+html;
  if(!modal.open)modal.showModal();
}
function goalDialog(){dialog('每日背词目标','<p class="subtitle">每天按不同词条累计，达到目标自动打卡。</p><form id="goal-form"><label>每天背几个词<input name="goal" type="number" min="1" max="'+words.length+'" required value="'+goal()+'"></label><button class="primary">保存目标</button></form>')}
function account(register=false,msg=''){
  if(user){dialog('个人账号','<p class="subtitle">'+esc(user.name)+' · '+esc(syncText||'已登录')+'</p><button class="primary" data-act="sync">立即同步</button> <button class="ghost" data-act="logout">退出登录</button><p class="error" role="alert">'+esc(msg)+'</p>');return}
  dialog(register?'注册并同步':'登录同步','<p class="subtitle">登录后，这台设备上的游客记录会并入账号。</p><form id="auth" data-register="'+register+'"><label>用户名<input name="name" autocomplete="username" minlength="2" maxlength="32" required></label><label>密码<input name="password" type="password" autocomplete="'+(register?'new-password':'current-password')+'" minlength="8" maxlength="128" required placeholder="至少 8 位"></label><p role="alert" class="error">'+esc(msg)+'</p><button class="primary">'+(register?'创建账号并同步':'登录并同步')+'</button></form><button class="link auth-switch" data-act="'+(register?'login':'register')+'">'+(register?'已有账号？登录':'第一次使用？创建账号')+'</button>');
}
async function api(path,data){
  const response=await fetch('/api/'+path,{method:data?'POST':'GET',headers:data?{'Content-Type':'application/json'}:{},body:data?JSON.stringify(data):undefined});
  const result=await response.json();if(!response.ok)throw Error(result.error||'网络请求失败');return result;
}
function importGuest(){
  const prefix=key('event.','guest');
  for(const k of Object.keys(localStorage).filter(k=>k.startsWith(prefix))){const e=read(k);if(e){put(key('event.'+e.id),e);localStorage.removeItem(k)}}
  const old=read(key('deck','guest'));if(old){put(key('deck'),old);localStorage.removeItem(key('deck','guest'))}
}
let rerun=false;
async function sync(){
  if(!user)return;
  if(busy){rerun=true;return}busy=true;
  const owner=scope(),prefix=key('event.',owner),ackKey=key('acked',owner);
  try{
    const ack=new Set(read(ackKey,[]));
    const pending=Object.keys(localStorage).filter(k=>k.startsWith(prefix)).map(k=>read(k)).filter(e=>e&&!ack.has(e.id));
    for(let i=0;i<Math.max(1,pending.length);i+=450){
      const result=await api('sync',{owner,events:pending.slice(i,i+450)});
      for(const e of result.events){if(!localStorage.getItem(prefix+e.id))put(prefix+e.id,e);ack.add(e.id)}
      put(ackKey,[...ack]);
    }
    if(scope()===owner){syncText='已同步';reload();if(route()==='history'||route()==='home')render()}
  }catch(err){if(scope()===owner)syncText=err.message.includes('登录')?'登录已过期，需重新登录':'已保存在本机，等待同步'}
  finally{busy=false;if(rerun){rerun=false;queueMicrotask(sync)}}
}
function showDetail(id){
  const w=byId.get(id);if(!w)return;
  dialog(w.kind+'详情','<p class="meta" style="margin-top:15px">Unit 01 · '+esc(sections[w.section])+' · 词表 p.'+w.page+'</p><h3 class="dialog-term">'+esc(w.word)+'</h3><p class="meaning"><i class="part">'+w.part+'</i>'+esc(w.meaning)+'</p>'+context(w)+'<div class="card-actions"><button class="primary" data-act="single" data-w="'+esc(id)+'">背这个词 '+icon('arrow')+'</button></div>');
}
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-act]');
  if(!b){if(route()==='study' && !revealed && e.target.closest('.card') && app.querySelector('[data-act=reveal]')){revealed=true;render()}return}
  const a=b.dataset.act;
  if(a==='daily')daily();
  else if(a==='section'){section=b.dataset.n;kind='全部';search='';onlyMissed=false;go('book')}
  else if(a==='start-set')makeDeck(filtered().map(w=>w.id),section==='all'?'自由背词':sections[Number(section)]);
  else if(a==='single'){modal.close();makeDeck([b.dataset.w],'自由背词')}
  else if(a==='detail')showDetail(b.dataset.w);
  else if(a==='reveal'){revealed=true;render();app.querySelector('[data-act="known"]')?.focus({preventScroll:true})}
  else if(a==='known'||a==='again')mark(a);
  else if(a==='goal')goalDialog();
  else if(a==='kind'){kind=b.dataset.val;render()}
  else if(a==='missed'){onlyMissed=!onlyMissed;render()}
  else if(a==='mistakes'){section='all';kind='全部';search='';onlyMissed=true;go('book')}
  else if(a==='close')modal.close();
  else if(a==='register'||a==='login')account(a==='register');
  else if(a==='sync'){await sync();account()}
  else if(a==='logout'){
    try{await api('logout',{});user=null;localStorage.removeItem(profileKey);syncText='';reload();revealed=false;modal.close();go('home');note('已退出账号')}catch{note('暂时无法退出，请检查连接')}
  }
});
document.addEventListener('input',e=>{if(e.target.id==='search'){search=e.target.value;document.querySelector('#word-list').innerHTML=wordRows()}});
document.addEventListener('change',e=>{if(e.target.id==='section'){section=e.target.value;render()}});
document.addEventListener('submit',async e=>{
  e.preventDefault();const form=e.target, data=new FormData(form);
  if(form.id==='goal-form'){const g=Number(data.get('goal'));if(!Number.isInteger(g)||g<1||g>words.length)return;append({id:uid(),type:'goal',day:today(),at:Date.now(),goal:g});modal.close();render();note('每日目标已保存')}
  if(form.id==='auth'){
    const button=form.querySelector('button');button.disabled=true;
    try{
      const result=await api(form.dataset.register==='true'?'register':'login',Object.fromEntries(data));
      user=result.user;put(profileKey,user);importGuest();reload();modal.close();render();await sync();note(syncText);
    }catch(err){form.querySelector('.error').textContent=err.message||'连接失败，请重试'}finally{button.disabled=false}
  }
});
document.querySelector('#account').addEventListener('click',()=>account());
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});
window.addEventListener('hashchange',()=>{revealed=false;render();window.scrollTo(0,0)});
window.addEventListener('storage',e=>{
  if(e.key===profileKey){user=read(profileKey);revealed=false;syncText='';if(modal.open)modal.close();reload();render()}
  else if(e.key?.startsWith(key('event.'))||e.key===key('deck')){reload();if(route()!=='study'||e.key===key('deck')){revealed=false;render()}}
});
window.addEventListener('online',sync);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){reload();render();sync()}});
reload();render();
async function initialize(){
  try{
    const result=await api('me');
    if(result.user){user=result.user;put(profileKey,user);importGuest();reload();render();await sync()}
    else if(user){user=null;localStorage.removeItem(profileKey);reload();render();note('请重新登录以查看账号记录')}
  }catch{syncText='已保存在本机，等待同步'}
}
initialize();
