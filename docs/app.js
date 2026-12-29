{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],T=Tombola,{pick,rnd,RIVALS}=T,ABORT=Symbol(),PRICE=5,MAXC=60;
const NIGHT=new Set([25,47,48,62,72,74,79,90]),COL=['#c9302f','#23707b','#5a4a9a','#b8701e','#8d3a72','#3f7a48'];
const por=id=>`art/p-${id}.webp`,coin='<i class="coin"></i>',S=n=>SMORFIA[n-1],cap=s=>s.replace(/^(’?)(.)/,(m,a,b)=>a+b.toUpperCase());
const mini=n=>`<i style="background-position:${(n-1)%10/9*100}% ${Math.floor((n-1)/10)/8*100}%"></i>`;
const cardH=(n,dn='')=>`<div class="card ${dn}" data-n="${n}"><div class="in"><div class="f ${NIGHT.has(n)?'night':''}"><i style="background-image:url(${FILE(n)})"></i><em>${n}</em><b style="--fs:${Math.min(9.6,142/S(n)[0].length).toFixed(1)}cqw">${S(n)[0]}</b></div><div class="k"><i></i></div></div></div>`;
const el=h=>{const t=document.createElement('template');t.innerHTML=h;return t.content.firstElementChild};
const LS={get(k,d){try{return JSON.parse(localStorage.getItem('tb-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('tb-'+k,JSON.stringify(v))}catch{}}};
const cfg={n:3,board:false,riv:4,man:false,bis:true,voce:true,...LS.get('cfg',{})};cfg.n=Math.max(1,cfg.n);
let G,mark=new Set(),phase='',auto=false,lev=Math.min(2,LS.get('lev',0)),boost=1,rej=new Set(),wallet=LS.get('w',500),zoom=0,tab='mine';
const SP=[1,1.7,4],GAP=[1500,700,160],LEV=['Calma','Svelta','Lampo'],spd=()=>SP[lev]*boost;
window.TB={set boost(v){boost=v},get state(){return{G,phase,auto,wallet,mark}}};
const live=p=>{let me;return Promise.race([p,new Promise((_,r)=>{me=r;rej.add(r)})]).finally(()=>rej.delete(me))};
const sleep=ms=>live(new Promise(r=>setTimeout(r,ms/spd())));
const an=(e,k,d,o={})=>live(e.animate(k,{duration:RM?1:d/spd(),easing:'cubic-bezier(.3,.7,.2,1)',fill:'both',...o}).finished.catch(()=>{}));
const P=id=>G.pl.find(p=>p.id==id),me=()=>P('tu'),riv=()=>G.pl.slice(1),box=e=>e.getBoundingClientRect(),mid=e=>{const b=box(e);return[b.left+b.width/2,b.top+b.height/2]};
const has=n=>G.cfg.man?mark.has(n):G.out.includes(n),mine=()=>G.cfg.man?mark:null;
const save=()=>LS.set('save',G&&{...G,marks:[...mark]});
const setW=v=>{wallet=v;LS.set('w',v);num($('#wal b'),v)};
const shown=new WeakMap();
function num(e,v){const a=shown.get(e)??v;shown.set(e,v);if(a==v||RM){e.textContent=v;return}const t0=performance.now();const f=t=>{if(shown.get(e)!=v)return;const k=Math.min(1,(t-t0)/500);e.textContent=Math.round(a+(v-a)*k);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}

// ---------- finestre
let shR=null;
const close=v=>{$('#sheet').hidden=true;const r=shR;shR=null;r?.(v)};
const sheet=(h,wire)=>live(new Promise(r=>{shR=r;const s=$('#sheet');s.innerHTML=`<div role="dialog" aria-modal="true">${h}</div>`;s.hidden=false;wire?.(s)}));
$('#sheet').onclick=e=>{const b=e.target.closest('[data-a]');if(b){Snd.pop();close(b.dataset.a)}else if(e.target.id=='sheet'&&!$('#sheet [data-must]'))close(null)};
addEventListener('keydown',e=>{if(e.key=='Escape'){if(bigR)bigR();else if(!$('#sheet').hidden&&!$('#sheet [data-must]'))close(null)}});
// una carta della smorfia in grande
let bigR=null;
function big(n){if(bigR||$('#spot').innerHTML)return;Snd.init();Snd.flip();const s=$('#spot');$('#dim').classList.add('on');s.style.pointerEvents='auto';s.style.zIndex=22;$('#dim').style.zIndex=21;s.innerHTML=`${cardH(n,'dn')}<p>${cap(S(n)[1])}</p><p style="font-size:18px;font-weight:500;max-width:22em">${S(n)[2]}</p>`;requestAnimationFrame(()=>requestAnimationFrame(()=>s.querySelector('.card')?.classList.remove('dn')));Voce.num(n);
  bigR=()=>{bigR=null;s.innerHTML='';s.style.cssText='';s.onclick=null;$('#dim').style.zIndex='';$('#dim').classList.remove('on')};s.onclick=()=>bigR?.()}

// ---------- tavolo
const cell=n=>`<button class="c" data-n="${n}"><b>${n}</b></button>`;
let IX={};
function table(){
  $('#riv').innerHTML=riv().map(p=>`<div class="rv" data-p="${p.id}"><img src="${por(p.id)}" alt=""><span>${p.name.split(' ').pop()}<small></small></span></div>`).join('');$('#riv').className='r'+G.cfg.riv;
  $('#mine').innerHTML=me().cards.map((c,i)=>`<div class="ct" data-i="${i}" style="--c:${COL[Math.floor(i/6)%6]}"><header><span>${i+1}</span><em></em></header><div class="g">${c.flat().map(n=>n?cell(n):'<u></u>').join('')}</div></div>`).join('');$('#game').classList.toggle('solo',!me().cards.length);
  $('#board').innerHTML=T.BOARD.map((q,i)=>`<div class="bd" data-i="${i}">${q.flat().map(n=>`<button data-n="${n}" aria-label="${n}, ${S(n)[1]}">${mini(n)}<b>${n}</b></button>`).join('')}</div>`).join('');
  IX={};$$('#mine .c').forEach(e=>(IX[e.dataset.n]??=[]).push(e));
  $('#tabs [data-t=mine]').textContent=`Cartelle (${me().cards.length})`;$('#tabs [data-t=board]').textContent=me().board?'Il tuo cartellone':'Cartellone';
  zoom=G.cfg.n>3?2:1;view(G.cfg.n?'mine':'board');
  for(const n of G.out){$(`#board [data-n="${n}"]`).classList.add('m');if(has(n))stamp(n)}
  $('.slot').innerHTML=G.out.length?cardH(G.out.at(-1)):'';refresh()}
const WIDE=matchMedia('(min-width:1100px) and (min-height:540px) and (min-aspect-ratio:11/10)'),LAND=matchMedia('(min-aspect-ratio:11/10)');
// Sceglie quante cartelle per riga: le piu' grandi che entrano senza scorrere, mai troppo piccole.
function density(){if(!G)return;const m=$('#mine'),n=G.cfg.n,auto=WIDE.matches||LAND.matches||innerWidth>=700;$('#game').style.setProperty('--b',n<=3?'1fr':n<=12?'1.150fr':'1.500fr');let k=Math.min(zoom,2),ar=k>1?1:.8,small=k>1;
  if(auto&&n){const st=getComputedStyle(m),pad=parseFloat(st.paddingLeft)*2,W=m.clientWidth-pad,H=m.clientHeight-pad,g=parseFloat(st.rowGap)||8;if(W<50)return;
    const hd=w=>Math.max(12,w*.042)*1.1+15,min=WIDE.matches?Math.max(205,innerWidth*.135):235,cols=Math.max(1,Math.floor((W+g)/(min+g)));let bw=0;
    // per ogni numero di colonne, la cartella piu' larga che sta in altezza
    for(let q=1;q<=cols;q++){const R=Math.ceil(n/q),row=(H-g*(R-1))/R,w=Math.min((W-g*(q-1))/q,(row-15+3.5)/(.0462+.76/3));if(w>=min&&w>bw+4){bw=w;k=q}}
    if(bw){const R=Math.ceil(n/k),row=(H-g*(R-1))/R;ar=Math.max(.7,Math.min(1.12,(row-hd(bw))/((bw-14)/3)))}else{k=!WIDE.matches&&zoom==1?Math.min(cols,2):cols;bw=(W-g*(k-1))/k;ar=.85}
    m.style.setProperty('--cwid',Math.floor(bw)+'px');small=bw<225}else m.style.removeProperty('--cwid');
  m.style.setProperty('--k',k);m.style.setProperty('--ar',ar.toFixed(3));m.className=(tab=='mine'?'on ':'')+(small?'k2':'')+(n>12?' lot':'')}
$('#zoom').onclick=()=>{zoom=3-Math.min(2,zoom);Snd.pop();density()};
function view(t){tab=t;$$('#tabs [data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t==t));$('#mine').classList.toggle('on',t=='mine');$('#board').classList.toggle('on',t=='board');$('#zoom').style.visibility=t=='mine'&&G.cfg.n?'':'hidden';density()}
$('#tabs').onclick=e=>{const t=e.target.dataset.t;if(t){Snd.pop();view(t)}};
function stamp(n,fx){(IX[n]||[]).forEach((e,i)=>{if(e.classList.contains('m'))return;e.classList.add('m');e.insertAdjacentHTML('afterbegin',mini(n));if(fx){e.classList.add('lt');if(i<6)setTimeout(()=>Snd.bean(i),i*60)}})}
function refresh(){
  num($('#pot b'),G.pot);num($('#wal b'),wallet);$('#pan u').textContent=90-G.out.length;
  $('#prz').innerHTML=G.prz.map(z=>`<div class="pz ${z.win?'won':z.k==G.step?'now':''}"><span>${z.name}</span><b>${z.win?[...new Set(z.win.map(w=>w.id))].slice(0,3).map(id=>`<img src="${por(id)}" alt="${P(id).name}">`).join(''):z.val}</b></div>`).join('');
  $('#last').innerHTML=G.out.slice(-9,-1).reverse().map(n=>`<span class="tk">${n}</span>`).join('');
  const out=n=>G.out.includes(n);for(const p of riv()){const e=$(`.rv[data-p="${p.id}"]`),m=T.best(G,p,out);e.classList.toggle('near',m==1);e.querySelector('small').textContent=m==1?'manca 1!':p.board&&!p.cards.length?'cartellone':`${p.cards.length} cart.${p.board&&WIDE.matches?' e cartellone':''}`}
  // le tue: quanto manca e quali numeri aspetti
  const k=G.step,over=k>=G.prz.length;$$('.c.nx').forEach(e=>e.classList.remove('nx'));
  $$('.ct').forEach(e=>{const i=+e.dataset.i,c=me().cards[i],out5=k==5&&G.prz[4].win.some(w=>w.id=='tu'&&!w.b&&w.i==i);if(over||out5){e.classList.remove('near');e.querySelector('em').textContent=out5?'tombola fatta':'';e.dataset.m=99;return}const m=T.miss(c,k,has);e.dataset.m=m;e.classList.toggle('near',m==1);e.querySelector('em').textContent=m<=0?'Segnala!':m==1?'manca 1!':`mancano ${m}`;
    if(m==1){const rs=k<4?T.rows(c).filter(r=>r.filter(has).length>=T.NEED[k]-1):T.rows(c);rs.flat().filter(n=>!has(n)&&!(G.cfg.man&&G.out.includes(n))).forEach(n=>e.querySelector(`[data-n="${n}"]`)?.classList.add('nx'))}});
  $$('.bd').forEach((e,i)=>e.classList.toggle('near',!over&&!!me().board&&!(k==5&&G.prz[4].win.some(w=>w.id=='tu'&&w.b&&w.i==i))&&T.miss(T.BOARD[i],k,out)==1))}
// con tante cartelle, le più vicine al premio salgono in cima
async function sortCards(){if(G.cfg.man||G.cfg.n<5)return;const m=$('#mine'),es=[...m.children],to=[...es].sort((a,b)=>a.dataset.m-b.dataset.m||a.dataset.i-b.dataset.i);if(to.every((e,i)=>e==es[i]))return;
  const vis=G.cfg.n<=24&&tab=='mine'||G.cfg.n<=24&&WIDE.matches,A=vis&&!RM&&lev<2?new Map(es.map(e=>[e,box(e)])):null;m.append(...to);if(!A)return;const h=innerHeight;for(const e of to){const a=A.get(e),b=box(e),dx=a.left-b.left,dy=a.top-b.top;if((dx||dy)&&(a.top<h&&b.top<h))e.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],{duration:450/spd(),easing:'cubic-bezier(.3,.8,.2,1)'})}}
function say(t,b=''){$('#say').innerHTML=(b?`<b>${b}</b>`:'')+t;const m=$('#merc');m.classList.remove('talk');void m.offsetWidth;m.classList.add('talk')}
function bub(id,t,ms=2100){const e=$(`.rv[data-p="${id}"]`);if(!e)return;e.querySelector('.bub')?.remove();const b=el('<div class="bub"></div>');b.textContent=t;e.append(b);Snd.pop();setTimeout(()=>b.remove(),ms/Math.min(spd(),2))}
const hot=ids=>$$('.rv').forEach(e=>e.classList.toggle('hot',ids.includes(e.dataset.p)));
async function coins(A,B,n){const[ax,ay]=A,[bx,by]=B,k=Math.min(12,3+Math.ceil(n/12));await Promise.all([...Array(k)].map(async(_,i)=>{const e=el('<i class="coin cn"></i>');document.body.append(e);const x0=ax-9+rnd(-14,14),y0=ay-9;try{await an(e,[{transform:`translate(${x0}px,${y0}px) scale(.4)`},{transform:`translate(${(x0+bx)/2+rnd(-50,50)}px,${Math.min(y0,by)-rnd(10,60)}px) scale(1.2)`,offset:.5},{transform:`translate(${bx-9}px,${by-9}px) scale(.7)`}],620,{delay:i*45/spd(),easing:'ease-in-out'});Snd.coin(i)}finally{e.remove()}}))}
const seat=id=>id=='tu'?$('#wal'):$(`.rv[data-p="${id}"] img`);

// ---------- comandi
let actR=null;
const fire=v=>{if(actR){const r=actR;actR=null;r(v);return true}};
function bar(){const o=me().board;$('#act').innerHTML=phase=='deal'?(o?'':'<button class="b s" data-a="new">Cambia cartelle</button>')+'<button class="b w" data-a="go">Cominciamo</button>':phase=='play'?`<button class="b ${auto?'s':'w'}" data-a="go" ${auto?'disabled':''}>Estrai</button><button class="b ${auto?'on w':'s'}" data-a="auto">${auto?'Ferma':'Automatico'}</button><button class="b s" data-a="lev" aria-label="Velocità: ${LEV[lev]}">${LEV[lev]}</button>`:''}
$('#act').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;Snd.init();Snd.pop();const a=b.dataset.a;if(a=='lev'){lev=(lev+1)%3;LS.set('lev',lev);bar()}else if(a=='auto'){auto=!auto;bar();fire(auto?'go':'idle')}else fire(a)};
$('#pan').onclick=()=>{Snd.init();if(phase=='play'&&!auto)fire('go')};
const wait=()=>{const a=live(new Promise(r=>actR=r));return auto?Promise.race([a,sleep(GAP[lev]+(G.cfg.man?1700:0)).then(()=>auto?'go':'idle')]):a};
const tapCell=e=>{const c=e.target.closest('.c');if(!c)return;const n=+c.dataset.n;if(!G.cfg.man||has(n))return has(n)?big(n):0;
  if(!shownN.has(n)){c.classList.remove('no');void c.offsetWidth;c.classList.add('no');Snd.no();return}mark.add(n);stamp(n,true);save();refresh();fire('mark')};
$('#mine').onclick=tapCell;$('#board').onclick=e=>{const b=e.target.closest('[data-n]');if(b)big(+b.dataset.n)};$('.slot').onclick=()=>{if(G.out.length&&phase!='draw')big(G.out.at(-1))};
let shownN=new Set();

// ---------- estrazione
async function extract(){phase='draw';const n=G.bag.pop();G.out.push(n);save();Voce.prep(n);const pan=$('#pan'),fast=lev==2,[d,it,bt]=S(n);
  Snd.rattle(.5/spd());await an(pan,[0,-9,8,-7,8,-5,0].map((r,i)=>({transform:`rotate(${r}deg) translateY(${i%2?-5:0}px)`})),fast?300:560,{fill:'none',easing:'linear'});
  const[px,py]=mid(pan),sl=$('.slot'),B=box(sl),tk=el(`<div class="big-tk">${n}</div>`);document.body.append(tk);
  const at=(x,y,s,r)=>`translate(${x-32}px,${y-32}px) scale(${s}) rotate(${r}deg)`,cx=innerWidth/2,cy=innerHeight*.43;
  try{if(fast){Snd.wood();await an(tk,[{transform:at(px,py,.4,0)},{transform:at((px+B.left)/2,py-50,1,-90),offset:.5},{transform:at(B.left+B.width/2,B.top+B.height/2,.9,-360)}],520)}
    else{Snd.wood();await an(tk,[{transform:at(px,py-10,.35,0)},{transform:at(px-20,py-90,1,90),offset:.4},{transform:at(cx,cy,2.1,360)}],620);Voce.num(n);FX.sparks(cx,cy,14);await an(tk,[{transform:at(cx,cy,2.1,0)},{transform:at(cx,cy,2.3,0)}],lev?90:260)}
  }finally{tk.remove()}
  if(!fast){const w=LAND.matches?Math.min(innerWidth*.4,innerHeight*.46):Math.min(innerWidth*.6,innerHeight*.33,420),h=w/.645,x=cx-w/2,y=cy-h/2,e=el(cardH(n,'dn'));e.classList.add('fly');e.style.cssText+=`;--w:${w}px;left:${x}px;top:${y}px`;document.body.append(e);Snd.flip();requestAnimationFrame(()=>requestAnimationFrame(()=>e.classList.remove('dn')));
    say(bt,`${n}, ${d}`);
    try{await an(e,[{transform:`scale(${120/w})`},{transform:'scale(1.05) rotate(-2deg)'}],430,{easing:'cubic-bezier(.2,.9,.3,1.1)'});FX.sparks(cx,cy,16);await an(e,[{transform:'scale(1.05) rotate(-2deg)'},{transform:'scale(1) rotate(1deg)'}],1000,{easing:'ease-out'});await an(e,[{transform:'scale(1) rotate(1deg)'},{transform:`translate(${B.left+B.width/2-cx}px,${B.top+B.height/2-cy}px) scale(${B.width/w})`}],320)}finally{e.remove()}}
  else{say(bt,`${n}, ${d}`);Voce.num(n,true)}
  sl.innerHTML=cardH(n);shownN.add(n);const bc=$(`#board [data-n="${n}"]`);$$('#board .lt').forEach(e=>e.classList.remove('lt'));bc.classList.add('m','lt');
  if(!G.cfg.man)stamp(n,true);else if(!G.bag.length)G.out.forEach(q=>{mark.add(q);stamp(q)});
  const was={};riv().forEach(p=>was[p.id]=$(`.rv[data-p="${p.id}"]`).classList.contains('near'));refresh();sortCards();phase='play';
  const nw=riv().filter(p=>!was[p.id]&&$(`.rv[data-p="${p.id}"]`).classList.contains('near'));if(nw.length&&G.step>1&&Math.random()<.6){const p=pick(nw);bub(p.id,pick(RIVALS[p.id].near))}
  await sleep(fast?60:280)}

// a mano: se il numero ti farebbe vincere e non l'hai segnato, il banditore aspetta un attimo
async function grace(){if(!G.cfg.man)return;const full=new Set(G.out),w=T.winners(G,full);if(!w.some(x=>x.id=='tu'&&!x.b)||T.winners(G,mark).some(x=>x.id=='tu'))return;
  say('Fermi tutti! Controllate bene le vostre cartelle…');const t=performance.now()+7000/boost;while(performance.now()<t){const r=await Promise.race([live(new Promise(r=>actR=r)),sleep(900*SP[lev]).then(()=>'t')]);if(r=='mark'&&T.winners(G,mark).some(x=>x.id=='tu'))return}}
async function settle(){let w;while((w=T.winners(G,mine())).length)await win(w)}

async function win(w){phase='win';const z=T.award(G,w);const mineW=w.filter(x=>x.id=='tu').reduce((a,x)=>a+x.val,0);wallet+=mineW;LS.set('w',wallet);save();
  const ids=[...new Set(w.map(x=>x.id))],tu=ids.includes('tu'),top=z.k>3,x=w.find(x=>x.id=='tu')||w[0],s=$('#spot');Voce.stop();$('#dim').classList.add('on');s.style.pointerEvents='auto';
  s.innerHTML=`${top?'<div class="ry"></div>':''}<h2>${z.name}!</h2><div class="who">${ids.map(id=>`<div><img src="${por(id)}" alt="">${id=='tu'?'Tu':P(id).name}</div>`).join('')}</div><div class="wr ${x.nums.length>5?'all':''}" style="--n:${x.nums.length}">${x.nums.map((n,i)=>`<span class="c m" style="animation-delay:${i*(top?60:110)}ms">${mini(n)}<b>${n}</b></span>`).join('')}</div><p>${tu?`Incassi ${mineW} gettoni`:ids.length>1?`Si dividono ${z.val} gettoni`:`Incassa ${z.val} gettoni`}</p>`;
  $(`.rv`)&&hot(ids);if(tu){const r=x.b?$(`.bd[data-i="${x.i}"]`):$(`.ct[data-i="${x.i}"]`);r?.classList.add('win');setTimeout(()=>r?.classList.remove('win'),1800)}
  an(s,[{transform:'scale(.6)',opacity:0},{transform:'none',opacity:1}],380,{easing:'cubic-bezier(.2,1.5,.4,1)'}).catch(()=>{});Snd.win(top);setTimeout(()=>Voce.premio(z.k),RM?0:350/spd());
  if(tu)FX.confetti();else FX.sparks(innerWidth/2,innerHeight*.3,30);if(top)for(let f=0;f<(tu?9:4);f++)setTimeout(()=>FX.firework(rnd(.1,.9)*innerWidth,rnd(.08,.5)*innerHeight),f*300);
  coins(mid($('#pot')),mid(seat(x.id)),z.val).catch(()=>{});
  const tap=new Promise(r=>s.onclick=r);try{await sleep(400);await Promise.race([live(tap),sleep((top?4200:2500)*Math.min(SP[lev],2))])}finally{s.innerHTML='';s.style.cssText='';s.onclick=null;s.getAnimations().forEach(a=>a.cancel());$('#dim').classList.remove('on')}
  hot([]);refresh();sortCards();phase='play';const nx=G.prz[G.step];if(nx)say(`Adesso si va per ${nx.k==0||nx.k==1||nx.k>3?(nx.k==4?'la':'il'):'la'} ${nx.name.toLowerCase()}: ${nx.val} gettoni!`);
  if(!tu){bub(ids[0],pick(RIVALS[ids[0]].win))}else{const p=pick(riv());bub(p.id,pick(RIVALS[p.id].lose))}await sleep(500)}

async function results(){phase='end';bar();LS.set('save',null);const won=id=>G.prz.flatMap(z=>z.win.filter(w=>w.id==id)).reduce((a,w)=>a+w.val,0),mineW=won('tu'),cost=G.cfg.price*(me().cards.length+(me().board?6:0)),net=mineW-cost;
  const st=LS.get('st',{g:0,t:0});st.g++;if(G.prz[4].win.some(w=>w.id=='tu'))st.t++;LS.set('st',st);
  return sheet(`<h2 data-must>${net>0?`Hai guadagnato ${net} gettoni`:net==0?'Sei andato in pari':mineW?`Incassi ${mineW}, ma ne avevi spesi ${cost}`:'Niente premi, stavolta'}</h2><p>${G.out.length} numeri estratti. Tombole tue: ${st.t} su ${st.g} ${st.g==1?'partita':'partite'}.</p>${G.prz.map(z=>{const ids=[...new Set(z.win.map(w=>w.id))];return`<div class="of ${ids.includes('tu')?'me':''}">${ids.slice(0,2).map(id=>`<img src="${por(id)}" alt="">`).join('')}<span>${z.name}<br><i style="font-style:normal;font-weight:500;font-size:15px">${ids.map(id=>P(id).name).join(', ')}</i></span><b>${coin} ${z.val}</b></div>`}).join('')}<div class="btns"><button class="b s" data-a="menu">Menu</button><button class="b" data-a="again">Un’altra!</button></div>`)}

// ---------- partita
const price=()=>PRICE*(cfg.board?6:cfg.n);
async function play(old){stop();$('#home').hidden=true;$('#game').hidden=false;
  try{if(old){G=old;mark=new Set(G.marks);shownN=new Set(G.out);auto=false;table();bar();say('Si riprende da dove eravamo rimasti. Occhi aperti!')}
    else{let loan='';if(wallet<price()){loan=' Zia Carmela vi ha prestato qualche gettone: non fateglielo rimpiangere.';wallet=Math.max(500,price()+100)}
      const c={...cfg,n:cfg.board?0:cfg.n,price:PRICE};G=T.newGame(c);mark=new Set();shownN=new Set();auto=!cfg.board;phase='deal';table();bar();setW(wallet);const h=P(G.holder);
      say((h.id=='tu'?'Il cartellone è vostro: il panariello lo scuotete voi!':`Il cartellone lo tiene ${h.name}.`)+loan);dealAnim();
      let a;while(true){a=await live(new Promise(r=>actR=r));if(a!='new')break;G.pl[0].cards=T.cards(G.cfg.n);Snd.flip();table();dealAnim()}
      setW(wallet-price());Snd.coin(3);phase='play';save();coins(mid($('#wal')),mid($('#pot')),price()).catch(()=>{});say(`Si comincia dall’ambo: ${G.prz[0].val} gettoni!`);await sleep(700)}
    phase='play';bar();
    if(!G.cfg.man||G.out.length)await settle();
    while(G.step<G.prz.length){bar();const a=await wait();if(a=='go'){actR=null;await extract();await grace()}if(a!='idle')await settle();if(!G.bag.length&&G.step<G.prz.length){G.out.forEach(q=>{mark.add(q);stamp(q)});await settle()}}
    say('Tombola finita! Chi sparecchia?');await sleep(500);const r=await results();if(r=='again')return play();home()}
  catch(e){if(e!==ABORT)throw e}}
function dealAnim(){Snd.deal();$$('#mine .ct').slice(0,14).forEach((e,i)=>{if(!RM)e.animate([{transform:`translateY(60vh) rotate(${i%2?9:-9}deg)`,opacity:0},{transform:'none',opacity:1}],{duration:520,delay:i*70,easing:'cubic-bezier(.2,1.2,.4,1)',fill:'backwards'})})}
function stop(){[...rej].forEach(r=>r(ABORT));rej.clear();actR=shR=null;bigR?.();$('#sheet').hidden=true;$('#dim').classList.remove('on');$('#spot').innerHTML='';$('#spot').style.cssText='';Voce.stop();Snd.duck(false);$$('.fly,.big-tk,.cn').forEach(e=>e.remove());phase=''}

// ---------- copertina
function home(){stop();G=null;$('#game').hidden=true;$('#home').hidden=false;$('#cont').hidden=!LS.get('save');setup();const cs=T.shuffle([...Array(90).keys()]).slice(0,5);$('#fan').innerHTML=cs.map(c=>cardH(c+1,'dn')).join('');
  [...$('#fan').children].forEach((e,i)=>{e.style.zIndex=i;setTimeout(()=>e.style.transform=`rotate(${(i-2)*13}deg)`,250);setTimeout(()=>e.classList.remove('dn'),900+i*170)})}
$('#fan').onclick=e=>{const k=e.target.closest('.card');if(!k)return;Snd.init();Snd.flip();k.classList.add('dn');setTimeout(()=>{const n=el(cardH(T.int(1,90),'dn'));n.style.cssText=k.style.cssText;k.replaceWith(n);requestAnimationFrame(()=>requestAnimationFrame(()=>n.classList.remove('dn')))},520)};
function setup(){LS.set('cfg',cfg);$('#nc').textContent=cfg.n;$('#oc').classList.toggle('off',cfg.board);$$('#qk button').forEach(b=>b.classList.toggle('on',!cfg.board&&+b.dataset.n==cfg.n));$('#ob').classList.toggle('on',cfg.board);$('#ob').setAttribute('aria-pressed',cfg.board);$('#ob small').textContent=cfg.board?'Tieni il banco':'Tocca per tenerlo';$$('#nr button').forEach(b=>{b.classList.toggle('on',+b.dataset.n==cfg.riv);b.setAttribute('aria-pressed',+b.dataset.n==cfg.riv)});
  $('#cost').textContent=`Costa ${price()} gettoni, ne hai ${wallet}`;Voce.set(cfg.voce)}
const setN=n=>{cfg.board=false;cfg.n=Math.max(1,Math.min(MAXC,n));Snd.init();Snd.bean(cfg.n%8);setup()};
for(const[id,d]of[['#lo',-1],['#hi',1]]){let t;const b=$(id),off=()=>clearTimeout(t);b.onclick=()=>setN(cfg.n+d);b.onpointerdown=()=>{off();const r=()=>{setN(cfg.n+d);t=setTimeout(r,90)};t=setTimeout(r,450)};for(const k of['pointerup','pointerleave','pointercancel'])b.addEventListener(k,off)}
$('#qk').onclick=e=>{if(e.target.dataset.n)setN(+e.target.dataset.n)};
$('#ob').onclick=()=>{cfg.board=!cfg.board;Snd.init();Snd.wood();setup()};
$('#nr').onclick=e=>{if(e.target.dataset.n){Snd.init();Snd.pop();cfg.riv=+e.target.dataset.n;setup()}};
$('#go').onclick=()=>{Snd.init();play()};$('#cont').onclick=()=>{Snd.init();const s=LS.get('save');if(s)play(s)};
const info=(h,w)=>sheet(h,w).catch(()=>{});
const OPT=[['man','Segno io i numeri','Tocca le caselle quando escono. Se ti distrai, perdi il premio.'],['bis','Tombolino','Un premio in più per chi fa tombola dopo il primo.'],['voce','Voce del banditore','Chiama i numeri e i premi a voce alta. Senti una prova quando la accendi.']];
$('#opts').onclick=()=>info(`<h2>Opzioni</h2>${OPT.map(([k,t,d])=>`<button class="sw" data-k="${k}" aria-pressed="${cfg[k]}"><span>${t}<small>${d}</small></span></button>`).join('')}<div class="btns"><button class="b" data-a="x">Fatto</button></div>`,s=>s.querySelectorAll('.sw').forEach(b=>b.onclick=()=>{const k=b.dataset.k;cfg[k]=!cfg[k];b.setAttribute('aria-pressed',cfg[k]);Snd.init();Snd.pop();setup();if(k=='voce'&&cfg.voce)Voce.num(77)}));
$('#rules').onclick=()=>info(`<h2>Come si gioca</h2><ol><li><b>Scegli.</b> Prendi da 1 a ${MAXC} cartelle oppure il cartellone: chi lo tiene fa il banco e non ha cartelle. Ogni cartella costa ${PRICE} gettoni, il cartellone ${PRICE*6} perché vale come sei.</li><li><b>Si estrae.</b> Se tieni il cartellone scuoti tu il panariello, altrimenti ci pensa un avversario. Puoi sempre passare all’automatico e cambiare velocità.</li><li><b>I premi.</b> Ambo, terno, quaterna e cinquina sono 2, 3, 4 o 5 numeri sulla stessa riga. Tombola è tutta la cartella, o un intero quadro del cartellone. Il tombolino va alla tombola successiva.</li><li><b>Pari merito.</b> Se in più d’uno completano con lo stesso numero, il premio si divide.</li><li><b>La smorfia.</b> Tocca un numero segnato per vedere la figura in grande.</li><li><b>Da tastiera.</b> Spazio estrae, A accende l’automatico, V cambia velocità, M spegne l’audio.</li></ol><div class="btns"><button class="b" data-a="x">Ho capito</button></div>`);
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g,'');
const album=()=>info(`<h2>La smorfia</h2><input type="search" id="q" placeholder="Che hai sognato?" aria-label="Cerca nella smorfia"><div class="al">${SMORFIA.map((s,i)=>`<button data-n="${i+1}">${cardH(i+1)}<b>${i+1}</b><span>${cap(s[1])}</span></button>`).join('')}</div><p id="nq" hidden>Questo nella smorfia non c’è. Prova con un’altra parola.</p><div class="btns"><button class="b" data-a="x">Chiudi</button></div>`,s=>{s.querySelectorAll('.al i').forEach(e=>{const u=e.style.backgroundImage;if(u){e.style.backgroundImage='';e.dataset.u=u}});const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.style.backgroundImage=x.target.dataset.u;io.unobserve(x.target)}}),{rootMargin:'300px'});s.querySelectorAll('[data-u]').forEach(e=>io.observe(e));
  s.querySelector('.al').onclick=e=>{const b=e.target.closest('button');if(b)big(+b.dataset.n)};s.querySelector('#q').oninput=e=>{const q=norm(e.target.value.trim());let k=0;s.querySelectorAll('.al button').forEach((b,i)=>{const ok=!q||String(i+1)==q||norm(SMORFIA[i][0]+' '+SMORFIA[i][1]).includes(q);b.hidden=!ok;k+=ok});s.querySelector('#nq').hidden=k>0}});
$('#album').onclick=album;$('#reg').onclick=()=>{if(!shR){const a=auto;auto=false;bar();album().finally(()=>{if(a&&phase&&phase!='end'){auto=true;bar();fire('go')}})}};
$('#quit').onclick=async()=>{if(shR)return;const a=auto;auto=false;bar();let r;try{r=await sheet(`<h2>Ti alzi da tavola?</h2><p>${phase=='deal'?'Non hai ancora pagato le cartelle.':'La partita resta salvata: la riprendi quando vuoi.'}</p><div class="btns"><button class="b s" data-a="no">Resto</button><button class="b" data-a="si">Torna al menu</button></div>`)}catch{return}if(r=='si')home();else if(a){auto=true;bar();fire('go')}};
Snd.set(LS.get('snd',true));const sn=()=>$('#snd').classList.toggle('off',!Snd.on);sn();$('#snd').onclick=()=>{Snd.init();LS.set('snd',Snd.toggle());if(!Snd.on)Voce.stop();sn()};
let rq=0;new ResizeObserver(()=>{cancelAnimationFrame(rq);rq=requestAnimationFrame(density)}).observe($('#views'));addEventListener('resize',()=>{cancelAnimationFrame(rq);rq=requestAnimationFrame(density)});
// tastiera: Spazio estrae, A automatico, V velocita', M audio
addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||/INPUT/.test(e.target.tagName)||$('#game').hidden||!$('#sheet').hidden)return;const k=e.key.toLowerCase();if(k==' '){e.preventDefault();if(bigR)bigR();else if(phase=='win')$('#spot').click();else $('#act [data-a=go]:not(:disabled)')?.click()}else if(k=='a')$('#act [data-a=auto]')?.click();else if(k=='v')$('#act [data-a=lev]')?.click();else if(k=='m')$('#snd').click()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&auto){auto=false;Voce.stop();if(G)bar()}});
{let i=0;const nx=()=>{if(i<90){const m=new Image();m.onload=m.onerror=nx;m.src=FILE(++i)}};nx();nx();nx();Voce.all()}
home();
}
