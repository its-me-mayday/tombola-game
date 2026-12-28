// Regole della tombola: nessun accesso alla pagina, così il motore è riusabile (es. multigiocatore).
const Tombola=(()=>{
  const rnd=(a,b)=>a+Math.random()*(b-a),int=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
  const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const RIVALS={
    carmela:{name:'Zia Carmela',near:['Me ne manca uno solo, uno!','San Gennaro, pensaci tu.'],win:['Lo sapevo, lo sapevo!','Preparate i gettoni, tesori.'],lose:['Mannaggia!','Ma chi ha mischiato?']},
    pigna:{name:'Dottor Pigna',near:['La probabilità è dalla mia.','Un numero. Statisticamente vicino.'],win:['Come da previsioni.','I conti tornano.'],lose:['Un’anomalia.','Rifarò i calcoli.']},
    nico:{name:'Nico',near:['Uno! Uno! Uno!','Dai dai dai dai!'],win:['Siiì! Visto? Visto?','Evvai!'],lose:['Nooo, stavo a uno!','Non vale!']},
    contessa:{name:'La Contessa',near:['Il mio numero, prego.','Attendo. Ma non a lungo.'],win:['Naturalmente.','Il maggiordomo ritirerà il premio.'],lose:['Che volgarità.','Mi offende.']},
    barba:{name:'Capitan Barba',near:['Terra in vista, me ne manca uno!','Vento in poppa!'],win:['Tesoro in vista!','All’arrembaggio!'],lose:['Uomo in mare!','Corpo di mille balene!']}
  };
  // Una serie: sei cartelle che insieme contengono i 90 numeri, ognuno una volta sola.
  function series(){
    const size=[9,10,10,10,10,10,10,10,11];
    for(;;){
      const c=Array.from({length:6},()=>Array(9).fill(1)),left=size.map(s=>s-6);let ok=true;
      for(const j of shuffle([0,1,2,3,4,5,6,7,8]))while(left[j]&&ok){const f=c.map((r,i)=>[i,r[j],r.reduce((a,b)=>a+b)]).filter(x=>x[1]<3&&x[2]<15);if(!f.length){ok=false;break}const m=Math.min(...f.map(x=>x[2]+x[1]*.7+Math.random()));const w=f.find(x=>x[2]+x[1]*.7<=m)||pick(f);c[w[0]][j]++;left[j]--}
      if(!ok||c.some(r=>r.reduce((a,b)=>a+b)!=15))continue;
      const pool=size.map((s,j)=>shuffle(Array.from({length:s},(_,k)=>(j?j*10:1)+k))),out=[];
      for(const r of c){const g=layout(r);if(!g){ok=false;break}r.forEach((k,j)=>{const ns=pool[j].splice(0,k).sort((a,b)=>a-b);for(let y=0;y<3;y++)if(g[y][j])g[y][j]=ns.shift()});out.push(g)}
      if(ok)return shuffle(out);
    }
  }
  function layout(cnt){for(let t=0;t<60;t++){const g=[0,1,2].map(()=>Array(9).fill(0)),cap=[5,5,5];let ok=true;
    for(const j of shuffle([0,1,2,3,4,5,6,7,8]).sort((a,b)=>cnt[b]-cnt[a])){const ys=[0,1,2].map(y=>[y,cap[y]+Math.random()*.9]).sort((a,b)=>b[1]-a[1]).slice(0,cnt[j]);for(const[y]of ys){if(!cap[y]){ok=false;break}g[y][j]=1;cap[y]--}}
    if(ok&&cap.every(x=>!x))return g}return null}
  const cards=n=>{const o=[];while(o.length<n)o.push(...series());return o.slice(0,n)};
  // Il cartellone vale come sei cartelle: tre righe da cinque ciascuna.
  const BOARD=[0,1,2].flatMap(v=>[0,1].map(h=>[0,1,2].map(r=>[1,2,3,4,5].map(k=>v*30+r*10+h*5+k))));
  const NAMES=['Ambo','Terno','Quaterna','Cinquina','Tombola','Tombolino'],NEED=[2,3,4,5,15,15];
  function newGame(cfg){
    const N=Object.keys(RIVALS),ids=shuffle(N).slice(0,cfg.riv);
    const G={cfg,out:[],step:0,marks:[],bag:shuffle(Array.from({length:90},(_,i)=>i+1)),holder:cfg.board?'tu':pick(ids),
      pl:[{id:'tu',name:'Tu',cards:cards(cfg.n)},...ids.map(id=>({id,name:RIVALS[id].name,cards:cards(int(2,6)+Math.floor(cfg.n/12))}))]};
    // chi tiene il cartellone fa il banco: gioca solo con quello
    G.pl.forEach(p=>{p.board=p.id==G.holder;if(p.board)p.cards=[]});
    G.pot=cfg.price*G.pl.reduce((a,p)=>a+p.cards.length+(p.board?6:0),0);
    const sh=cfg.bis?[.08,.12,.16,.2,.3]:[.1,.15,.2,.25],v=sh.map(s=>Math.max(1,Math.round(G.pot*s)));v.push(G.pot-v.reduce((a,b)=>a+b,0));
    G.prz=v.map((val,k)=>({k,name:NAMES[k],val,win:null}));return G;
  }
  const rows=c=>c.map(r=>r.filter(Boolean));
  // quanto manca a una cartella (o a un quadro del cartellone) per il premio k
  const miss=(c,k,has)=>{const h=rows(c).map(r=>r.reduce((a,n)=>a+(has(n)?1:0),0));return NEED[k]-(k<4?Math.max(...h):h[0]+h[1]+h[2])};
  const all=(G,p)=>[...p.cards.map((c,i)=>({c,i,b:false})),...(p.board?BOARD.map((c,i)=>({c,i,b:true})):[])];
  const done=(G,p,x)=>G.step>4&&G.prz[4].win?.some(w=>w.id==p.id&&w.i==x.i&&w.b==x.b);
  function best(G,p,has){const k=G.step;if(k>=G.prz.length)return 99;return Math.min(99,...all(G,p).filter(x=>!done(G,p,x)).map(x=>miss(x.c,k,x.b?n=>G.out.includes(n):has)))}
  // mine: numeri segnati da te (se segni a mano)
  function winners(G,mine){const out=new Set(G.out),k=G.step,w=[];if(k>=G.prz.length)return w;
    for(const p of G.pl)for(const x of all(G,p)){if(done(G,p,x))continue;const has=p.id=='tu'&&!x.b&&mine?n=>mine.has(n):n=>out.has(n);if(miss(x.c,k,has)<=0){const r=k<4?rows(x.c).find(r=>r.filter(has).length>=NEED[k]):null;w.push({id:p.id,i:x.i,b:x.b,nums:r?r.filter(has):rows(x.c).flat()})}}
    return w}
  function award(G,w){const z=G.prz[G.step],q=Math.floor(z.val/w.length);let e=z.val-q*w.length;w.forEach(x=>x.val=q+(e-->0?1:0));z.win=w;G.pot-=z.val;G.step++;return z}
  return{RIVALS,BOARD,NAMES,NEED,rnd,int,pick,shuffle,series,cards,newGame,rows,miss,best,winners,award};
})();
if(typeof module!='undefined')module.exports=Tombola;
