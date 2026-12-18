/* ============ ambiente sonoro: el barrio suena distinto según la hora y el clima; y la radio, si la prendés ============ */
/* Todo pasa por un solo volumen (AMS.bus) que cuelga del volumen general: respeta «Sonido: no» y el volumen de Opciones.
   Adentro de la casa se escucha apagado (filtro), afuera abierto. En pausa se baja todo. */
{
const AMS={on:0,bus:null,lp:null,traf:null,wind:null,nx:{bird:2,crick:1,dog:25,bus:40,horn:30,rad:0},rb:0,beat:0};
window.__amb=AMS;
function noiseBuf(){ const sr=AC.sampleRate, n=sr*3, b=AC.createBuffer(1,n,sr), d=b.getChannelData(0); let br=0; for(let i=0;i<n;i++){ const w=Math.random()*2-1; br=(br+.02*w)/1.02; d[i]=br*3.5; } return b; }
function loop(buf,type,f,q){ const s=AC.createBufferSource(); s.buffer=buf; s.loop=true; s.loopStart=Math.random(); const fl=AC.createBiquadFilter(); fl.type=type; fl.frequency.value=f; fl.Q.value=q||.7; const g=AC.createGain(); g.gain.value=0;
  s.connect(fl); fl.connect(g); g.connect(AMS.lp); s.start(0,Math.random()*2); return {g,fl}; }
function init(){ if(AMS.on||!AC) return; AMS.on=1; AMS.bus=AC.createGain(); AMS.bus.gain.value=0; AMS.lp=AC.createBiquadFilter(); AMS.lp.type='lowpass'; AMS.lp.frequency.value=900;
  AMS.lp.connect(AMS.bus); AMS.bus.connect(master); const nb=noiseBuf(); AMS.traf=loop(nb,'lowpass',260,.5); AMS.wind=loop(nb,'bandpass',420,.6);
  AMS.rbus=AC.createGain(); AMS.rbus.gain.value=0; const rl=AC.createBiquadFilter(); rl.type='lowpass'; rl.frequency.value=2400; AMS.rbus.connect(rl); rl.connect(master); }
/* un sonido corto: oscilador con su envolvente, al bus del ambiente o al de la radio */
function blip(f,d,type,vol,f2,when,out){ const t=AC.currentTime+(when||0), o=AC.createOscillator(), g=AC.createGain(); o.type=type||'sine'; o.frequency.setValueAtTime(f,t); if(f2) o.frequency.exponentialRampToValueAtTime(Math.max(30,f2),t+d);
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+Math.min(.02,d/4)); g.gain.exponentialRampToValueAtTime(.0006,t+d); o.connect(g); g.connect(out||AMS.lp); o.start(t); o.stop(t+d+.05); }
const R=(a,b)=>a+Math.random()*(b-a);
function bird(){ const k=Math.random(), n=2+Math.floor(Math.random()*4), b0=R(2600,4200); let w=0;
  for(let i=0;i<n;i++){ if(k<.5) blip(b0*R(.95,1.1),R(.05,.09),'sine',.05,b0*R(1.2,1.5),w); else blip(b0*R(1.1,1.3),R(.1,.16),'sine',.04,b0*R(.7,.85),w); w+=R(.08,.16); } }
function cricket(){ const f=R(4300,4800); for(let i=0;i<3;i++) blip(f,.035,'sine',.018,f*.98,i*.06); }
/* un lugar del barrio a d metros, para que lo lejano suene de un lado */
function lejos(a,b){ const t=Math.random()*Math.PI*2, d=R(a,b); return [cam.p[0]+Math.cos(t)*d,1,cam.p[2]+Math.sin(t)*d]; }
function dog(){ const at=lejos(14,45), n=1+Math.floor(Math.random()*3), i0=Math.floor(Math.random()*4); for(let i=0;i<n;i++) sPlay('ladrido',{at,i:(i0+i%2)%4,d:i*R(.28,.4),out:AMS.lp,v:.8,air:30,ref:5}); }
function bus(){ blip(95,2.6,'sawtooth',.06,70); blip(140,2.2,'square',.015,95,.2); sPlay('freno_aire',{at:lejos(12,30),out:AMS.lp,d:2.1,v:.7,ref:5}); }
function horn(){ sPlay('bocina',{at:lejos(15,50),out:AMS.lp,r:R(.8,1.15),v:.6,ref:6}); }

/* ---------- la radio: música tranquila hecha en el momento (acordes, bajo, platillo suave) ---------- */
const PROG=[[57,60,64,67],[53,57,60,64],[50,53,57,60],[52,55,59,62]], mf=n=>440*Math.pow(2,(n-69)/12);
const MEL=[69,72,74,76,79,76,74,72];
function radioBeat(t,b){ const bar=Math.floor(b/8)%4, st=b%8, ch=PROG[bar], o=AMS.rbus, w=t-AC.currentTime;
  if(st===0) ch.forEach((n,i)=>blip(mf(n),2.6,'triangle',.025,0,w+i*.012,o));
  if(st===0||st===5) blip(mf(ch[0]-12),.5,'sine',.09,0,w,o); if(st===3) blip(mf(ch[2]-12),.4,'sine',.07,0,w,o);
  if(st%2===1) blip(6000,.03,'square',.006,4000,w,o);
  if(st===2||st===6) blip(110,.12,'sine',.06,55,w,o);
  if(Math.random()<.35&&st%2===0) blip(mf(MEL[Math.floor(Math.random()*MEL.length)]),.35,'sine',.03,0,w+.02,o); }

const ins=()=>!ZONE||!!(BARRIO.inShop&&BARRIO.inShop(cam.p[0]-CX,cam.p[2]));
setInterval(()=>{ if(!AC||!started) return; init(); const t=AC.currentTime, paused=!!(window.__menu&&window.__menu.MNU.paused);
  const h=CLK.min/60%24, day=h>=7&&h<21, night=h>=21||h<5.5, rain=WX.r, wind=Math.min(1,WX.c*.6+(WX.storm?.6:0)+rain*.3), inside=ins();
  AMS.bus.gain.setTargetAtTime(paused?0:1,t,.25); AMS.lp.frequency.setTargetAtTime(inside?650:8000,t,.3);
  const busy=h<6?.1:h<8?.6:h<20?1:h<23?.45:.15;
  AMS.traf.g.gain.setTargetAtTime(.018*busy*(inside?1.4:1),t,.6); AMS.wind.g.gain.setTargetAtTime(.012+.05*wind,t,.8); AMS.wind.fl.frequency.setTargetAtTime(320+380*wind+90*Math.sin(t*.37),t,.6);
  const N=AMS.nx, dt=.12;
  for(const k in N) N[k]-=dt;
  if(N.bird<=0){ N.bird=R(1.5,6)/(h<10?1.8:1); if(day&&rain<.2) bird(); }
  if(N.crick<=0){ N.crick=R(.35,1.2); if(night&&rain<.3) cricket(); }
  if(N.dog<=0){ N.dog=R(25,70); dog(); }
  if(N.bus<=0){ N.bus=R(35,90); if(h>=6&&h<23) bus(); }
  if(N.horn<=0){ N.horn=R(20,60); if(h>=7&&h<21) horn(); }
  /* la radio: cerca suena más fuerte; afuera de la casa no se escucha */
  const rp=window.__radio; let rv=0; if(rp&&!paused){ const d=Math.hypot(cam.p[0]-rp[0],cam.p[2]-rp[1]); rv=.75/(1+d*d*.25); }
  AMS.rbus.gain.setTargetAtTime(rv,t,.3);
  if(rv>.01){ const sp=60/78/2; if(AMS.beat<t) AMS.beat=t+.05; while(AMS.beat<t+.3){ radioBeat(AMS.beat,AMS.rb++); AMS.beat+=sp; } } else AMS.beat=0;
},120);
}
