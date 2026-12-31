// The welcome quiz: choose hobbies, say how far along you are, pick one main branch.
function makeQuiz(root,{onDone,onSkip}){
 const e=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),$q=s=>root.querySelector(s);
 let pick=new Map(),main=null,opts={};
 const total=new Set(HOBBIES.flatMap(h=>h.l)).size,LV=[['New',0],['Learning',2],['Skilled',4]];
 const chip=n=>`<button class="chip" data-h="${e(n)}" aria-pressed="${pick.has(n)}">${e(n)}</button>`;
 const show=(h,c)=>{root.innerHTML=h;root.className=c;root.hidden=false;root.scrollTop=0;document.body.classList.add('quizzing')};
 const close=()=>{root.hidden=true;root.innerHTML='';document.body.classList.remove('quizzing')};
 function welcome(){show(`<h2>Welcome to Skill Tree</h2><p>Tell us everything you love, or want to get good at. Your answers grow a tree that looks like you.</p><button class="go" data-q="pick">Start the quiz</button><button class="quiet" data-q="skip">Look at a sample tree</button>`,'hello')}
 function choose(){show(`<div class="qh"><h2>What are you into?</h2><p>Open a question or search. Choose as many as you like.</p><input id="qs" type="search" placeholder="Search ${total} hobbies" aria-label="Search hobbies" autocomplete="off" maxlength="24"></div>
  <div class="qb"><div id="qr" hidden></div><div id="qc">${HOBBIES.map((h,i)=>`<details data-i="${i}"><summary><span>${e(h.q)}</span><small></small></summary><div class="chips">${h.l.map(chip).join('')}</div></details>`).join('')}</div></div>
  <div class="qf"><div id="qt" aria-label="Your choices"></div><button class="go" data-q="level">Next</button></div>`,'choose');
  $q('#qs').oninput=search;sync()}
 function search(){const v=$q('#qs').value.trim().replace(/\s+/g,' '),r=$q('#qr'),l=v.toLowerCase();r.hidden=!v;$q('#qc').hidden=!!v;if(!v)return;
  const hit=[...new Set(HOBBIES.flatMap(h=>h.n.toLowerCase().includes(l)?h.l:h.l.filter(n=>n.toLowerCase().includes(l))))].sort((a,b)=>b.toLowerCase().startsWith(l)-a.toLowerCase().startsWith(l));
  const own=!hit.some(n=>n.toLowerCase()==l)&&![...pick.keys()].some(n=>n.toLowerCase()==l),nm=v[0].toUpperCase()+v.slice(1);
  r.innerHTML=`<div class="chips">${hit.map(chip).join('')}${own?`<button class="chip add" data-h="${e(nm)}" aria-pressed="false">Add ${e(nm)}</button>`:''}</div>`}
 function sync(){root.querySelectorAll('.chip[data-h]').forEach(b=>b.setAttribute('aria-pressed',pick.has(b.dataset.h)));
  root.querySelectorAll('details').forEach(d=>{const n=HOBBIES[d.dataset.i].l.filter(h=>pick.has(h)).length;d.querySelector('small').textContent=n?`${n} chosen`:''});
  const t=$q('#qt');if(t){t.innerHTML=[...pick.keys()].reverse().map(n=>`<button data-x="${e(n)}" aria-label="Remove ${e(n)}">${e(n)} <span aria-hidden="true">×</span></button>`).join('')||'<span>Nothing chosen yet</span>';const b=$q('.qf .go');b.disabled=!pick.size;b.textContent=pick.size?`Next with ${pick.size}`:'Next'}}
 function level(){show(`<div class="qh"><h2>How far along are you?</h2><p>A guess is fine. This sets how grown each branch starts, and you can show what you know later.</p></div><div class="qb">${[...pick].map(([n,d])=>`<div class="lv" role="group" aria-label="${e(n)}"><b>${e(n)}</b><div>${LV.map(([t,v])=>`<button data-l="${v}" data-n="${e(n)}" aria-pressed="${(d>=4?4:d>=1?2:0)==v}">${t}</button>`).join('')}</div></div>`).join('')}</div><div class="qf two"><button class="quiet" data-q="pick">Back</button><button class="go" data-q="main">Next</button></div>`,'choose')}
 function mainQ(){if(!pick.has(main))main=null;const more=pick.size-9;show(`<div class="qh"><h2>Pick one main branch</h2><p>Going deep on one makes your tree tall. The others make it full, and they rest without dying.${more>0?` Nine branches fit on the tree, so ${more} will wait as ${more>1?'seeds':'a seed'}.`:''}</p></div><div class="qb"><div class="chips">${[...pick.keys()].map(n=>`<button class="chip" data-m="${e(n)}" aria-pressed="${n==main}">${e(n)}</button>`).join('')}</div></div><div class="qf two"><button class="quiet" data-q="level">Back</button><button class="go" data-q="grow" ${main?'':'disabled'}>Grow my tree</button></div>`,'choose')}
 root.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.h){if(pick.has(d.h))pick.delete(d.h);else pick.set(d.h,0);if(b.classList.contains('add')){$q('#qs').value='';search()}sync()}
  if(d.x){pick.delete(d.x);sync()}
  if(d.l){pick.set(d.n,+d.l);b.parentElement.querySelectorAll('button').forEach(o=>o.setAttribute('aria-pressed',o==b))}
  if(d.m){main=d.m;root.querySelectorAll('[data-m]').forEach(o=>o.setAttribute('aria-pressed',o==b));$q('.go').disabled=false}
  if(d.q=='pick')choose();if(d.q=='level'&&pick.size)level();if(d.q=='main')mainQ();
  if(d.q=='skip'){close();onSkip()}
  if(d.q=='grow'&&main){close();onDone([...pick].map(([n,done])=>({n,done})),main)}});
 return {open(cur,m){pick=new Map(cur||[]);main=m||null;cur?choose():welcome()},close,get on(){return !root.hidden}}}
