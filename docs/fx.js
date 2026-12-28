// Effetti: particelle, suoni, tarantella e voce del banditore (tutto generato, nessun file audio).
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const FX=(()=>{
  const cv=document.getElementById('fx'),c=cv.getContext('2d');let W,H,D,ps=[],fl=[],last=0;
  const rs=()=>{D=Math.min(devicePixelRatio||1,1.5);W=innerWidth;H=innerHeight;cv.width=W*D;cv.height=H*D};rs();addEventListener('resize',rs);
  const r=(a,b)=>a+Math.random()*(b-a);
  if(!RM)for(let i=0;i<16;i++)fl.push({x:Math.random(),y:r(.15,.85),a:r(0,6),s:r(.3,1)});
  function tick(t){requestAnimationFrame(tick);const dt=Math.min(.04,(t-last)/1000||.016);last=t;c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,W,H);
    for(const f of fl){f.a+=dt*f.s;const x=f.x*W+Math.sin(f.a)*40,y=f.y*H+Math.cos(f.a*.7)*30,o=.25+.35*Math.sin(f.a*3);if(o>0){c.globalAlpha=o;c.fillStyle='#ffe29a';c.beginPath();c.arc(x,y,1.8,0,7);c.fill();c.globalAlpha=o*.25;c.beginPath();c.arc(x,y,6,0,7);c.fill()}}
    ps=ps.filter(p=>(p.t+=dt)<p.l&&p.y<H+40);
    for(const p of ps){if(p.t<0)continue;p.vy+=p.g*dt;p.vx*=1-p.d*dt;p.vy*=1-p.d*dt;p.x+=p.vx*dt+(p.w?Math.sin(p.t*p.w+p.r)*1.1:0);p.y+=p.vy*dt;const k=1-p.t/p.l;c.globalAlpha=Math.min(1,k*2.2);c.fillStyle=p.c;
      if(p.k=='c'){c.save();c.translate(p.x,p.y);c.rotate(p.r+p.t*p.v);c.scale(1,Math.cos(p.t*p.v*1.7+p.r));c.fillRect(-p.s,-p.s*.6,p.s*2,p.s*1.2);c.restore()}
      else if(p.k=='s'){const q=p.s*k;c.beginPath();c.moveTo(p.x,p.y-q*2);c.lineTo(p.x+q*.4,p.y-q*.4);c.lineTo(p.x+q*2,p.y);c.lineTo(p.x+q*.4,p.y+q*.4);c.lineTo(p.x,p.y+q*2);c.lineTo(p.x-q*.4,p.y+q*.4);c.lineTo(p.x-q*2,p.y);c.lineTo(p.x-q*.4,p.y-q*.4);c.fill()}
      else{c.beginPath();c.arc(p.x,p.y,p.s*(.4+k*.6),0,7);c.fill()}}
    c.globalAlpha=1}
  requestAnimationFrame(tick);
  const add=(n,f)=>{if(!RM&&ps.length<700)for(let i=0;i<n;i++)ps.push({t:0,l:1,g:0,d:0,s:3,r:r(0,6),v:r(3,9),vx:0,vy:0,...f(i)})};
  const COL=['#e2483f','#f6b93a','#2f8a94','#fff4d6','#d678a0','#8f79d6'];
  const sparks=(x,y,n=18,c='#ffe08a')=>add(n,()=>{const a=r(0,6.28),v=r(40,190);return{k:'s',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,d:2.5,l:r(.5,1.1),s:r(2,5),c}});
  const confetti=()=>add(170,i=>({k:'c',x:i%2?-10:W+10,y:r(H*.35,H*.7),vx:(i%2?1:-1)*r(120,620),vy:-r(260,760),g:560,d:.9,l:r(2.4,4.4),s:r(4,7),c:COL[i%6],w:r(2,5)}));
  const firework=(x,y)=>{const c=COL[Math.floor(r(0,6))];add(46,i=>{const a=i/46*6.28,v=r(150,210);return{x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:90,d:1.6,l:r(.9,1.5),s:3,c:i%3?c:'#fff4d6'}})};
  return{sparks,confetti,firework,add};
})();
const Snd=(()=>{
  let A,out,mus,on=true,nb,timer,nx=0,bar=0;const init=()=>{if(A){A.resume();return}try{A=new(window.AudioContext||webkitAudioContext)()}catch{return}out=A.createGain();out.gain.value=on?.8:0;out.connect(A.destination);mus=A.createGain();mus.gain.value=.16;const lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2100;mus.connect(lp);lp.connect(out);
    nb=A.createBuffer(1,A.sampleRate,A.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;nx=A.currentTime+.2;timer=setInterval(sched,200)};
  const env=(g,t,a,v,d)=>{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0008,t+a+d)};
  const tone=(f,t,d,v,ty='sine',to=out,f2)=>{if(!A)return;const o=A.createOscillator(),g=A.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);env(g,t,.008,v,d);o.connect(g);g.connect(to);o.start(t);o.stop(t+d+.1)};
  const ns=(t,d,v,f,q=1,ty='bandpass',f2)=>{if(!A)return;const s=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain();s.buffer=nb;s.loop=true;b.type=ty;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);b.Q.value=q;env(g,t,.004,v,d);s.connect(b);b.connect(g);g.connect(out);s.start(t,Math.random()*.5);s.stop(t+d+.1)};
  const hz=m=>440*2**((m-69)/12);
  // tarantella in 6/8 composta al volo: basso, battere d'accordi, mandolino e tamburello
  const CH={a:[45,[57,60,64]],d:[50,[57,62,65]],E:[40,[56,59,64]],C:[48,[55,60,64]],G:[43,[55,59,62]],F:[41,[57,60,65]]},PR=['aaEEEEaa','aaddaEaa','CCGGEEaa','ddaaEEaa','FFCCEEaa'],SC=[69,71,72,74,76,77,80,81,83,84];let pr=PR[0],ix=4;
  function sched(){if(!A||document.hidden)return;if(nx<A.currentTime)nx=A.currentTime+.1;const q=.158;while(nx<A.currentTime+.7){if(bar%8==0)pr=PR[bar%16?Math.floor(Math.random()*5):0];const k=pr[bar%8],[b,ch]=CH[k];
      tone(hz(b),nx,.28,.5,'triangle',mus);tone(hz(b+7),nx+3*q,.24,.36,'triangle',mus);for(const j of[2,5])ch.forEach(n=>tone(hz(n),nx+j*q,.09,.1,'square',mus));
      const P6=bar%8==7?[3,3]:[[1,1,1,1,1,1],[2,1,2,1],[1,1,1,3],[2,1,1,1,1],[3,1,1,1]][Math.floor(Math.random()*5)];let t=nx;P6.forEach((d,i)=>{if(i==0){const c=SC.map((n,j)=>[j,n]).filter(x=>ch.some(m=>(m-x[1])%12==0)).sort((u,v)=>Math.abs(u[0]-ix)-Math.abs(v[0]-ix));ix=c[Math.floor(Math.random()*Math.min(2,c.length))][0]}else ix=Math.max(0,Math.min(SC.length-1,ix+[-1,-1,1,1,2,-2][Math.floor(Math.random()*6)]));
        const n=d>2?6:1;for(let r=0;r<n;r++){const u=t+r*d*q/n;tone(hz(SC[ix]),u,.16,.2,'sawtooth',mus);tone(hz(SC[ix])*2,u,.1,.07,'triangle',mus)}t+=d*q});nx+=q*6;bar++}}
  const P=f=>(...a)=>{if(A&&on)f(A.currentTime,...a)};
  return{init,get on(){return on},toggle(){on=!on;if(out)out.gain.linearRampToValueAtTime(on?.8:0,A.currentTime+.1);return on},set(v){on=v},duck(v){if(mus)mus.gain.linearRampToValueAtTime(v?.04:.16,A.currentTime+.4)},
    flip:P(t=>{ns(t,.09,.5,1400,.8,'bandpass',3600);ns(t+.1,.05,.4,900)}),deal:P(t=>ns(t,.07,.3,2600,.7,'bandpass',1200)),coin:P((t,k=0)=>{const f=1500+k*90;tone(f,t,.18,.12);tone(f*1.5,t+.05,.3,.1)}),
    rattle:P((t,d)=>{for(let i=0;i<d*34;i++){const u=t+Math.random()*d;tone(700+Math.random()*900,u,.035,.16,'triangle');ns(u,.03,.22,1800+Math.random()*1500,2)}}),
    wood:P(t=>{tone(620,t,.07,.4,'triangle',out,380);ns(t,.04,.4,1500)}),bean:P((t,k=0)=>{tone(300+k*30,t,.05,.35,'triangle',out,190);ns(t,.025,.3,2400)}),no:P(t=>tone(190,t,.16,.25,'square',out,130)),
    lose:P(t=>[67,63,60,55].forEach((n,i)=>tone(hz(n),t+i*.13,.3,.2,'triangle'))),tick:P((t,k)=>tone(520+k*110,t,.12,.25,'triangle')),pop:P(t=>tone(420,t,.1,.2,'sine',out,760)),
    roll:P((t,d)=>{for(let i=0;i<d*22;i++)ns(t+i/22,.05,.1+.25*i/(d*22),260+Math.random()*60,1.2)}),win:P((t,big)=>{(big?[60,64,67,72,76,79,84]:[67,72,76]).forEach((n,i)=>{tone(hz(n),t+i*.1,.5,.2,'square');tone(hz(n+12),t+i*.1,.6,.15)});ns(t+(big?.7:.3),1.2,.25,7000,.5,'highpass')})};
})();
// Il banditore: usa la voce italiana del dispositivo, se c'è.
const Voce=(()=>{const S=window.speechSynthesis;let v=null,on=true;const find=()=>{try{const a=S.getVoices().filter(x=>/^it/i.test(x.lang));v=a.find(x=>/luca|cosimo|diego|giorgio|google/i.test(x.name))||a[0]||null}catch{}};if(S){find();try{S.addEventListener('voiceschanged',find)}catch{}}
  return{get ok(){return!!S},set(x){on=x;if(!x)try{S?.cancel()}catch{}},say(t,rate=1){if(!S||!on||!Snd.on)return;try{S.cancel();const u=new SpeechSynthesisUtterance(t.replace(/’’/g,'’').replace(/(^|\s)’/g,'$1'));u.lang='it-IT';if(v)u.voice=v;u.rate=rate;u.pitch=.95;u.onstart=()=>Snd.duck(true);u.onend=u.onerror=()=>Snd.duck(false);S.speak(u)}catch{}},stop(){try{S?.cancel()}catch{}}}})();
