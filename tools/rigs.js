/* ============ la mesa de la impresora y la estantería se mueven como cualquier mueble ============ */
/* Pedido de Facu (diciembre 2026): «la mesa con la impresora se debe poder mover también, al igual que los estantes».
   Antes eran parte fija de la pieza (dibujadas una sola vez con la casa). Ahora son muebles (FDEF `mesaimp` y `estanteria`,
   fijos: no se venden ni se guardan) y lo que vive en ellos los sigue: la impresora, las bobinas, las piezas terminadas, el cartel
   y la caja registradora. Todo lo demás del juego sigue pensando en sus lugares de siempre («lógicos»); RIGW(id,x,y,z) pasa uno
   de esos lugares a donde está el mueble ahora. Las zonas libres de adelante (KEEP 0 y 1) se mueven con ellos. */
{
const A={mesa:[0,-1.6],est:[1.73,-2.035]};
const RG=window.__rigs={o:{}};
const W='#e0a03a', WD='#b9782a';
/* la mesa torcida con libros bajo una pata y sus cosas encima (las medidas de siempre, alrededor de su centro) */
function mesaParts(){ let sd=7; const r=()=>{ sd=(sd*16807)%2147483647; return sd/2147483647; };
  const P=[['box',[0,.78,0],[1.75,.07,.82],W,[0,0,.012]],
    ['box',[-.78,.375,-.32],[.07,.75,.07],WD,[.03,0,.02]],['box',[.78,.39,-.32],[.07,.76,.07],WD,[.02,0,-.03]],
    ['box',[-.78,.375,.33],[.07,.75,.07],WD,[-.03,0,.03]],['box',[.78,.42,.33],[.07,.68,.07],WD,[-.02,0,-.02]],
    ['box',[.78,.025,.33],[.24,.05,.17],'#ff4d6d',[0,.3,0]],['box',[.78,.065,.33],[.2,.035,.15],'#2ec4b6',[0,-.2,0]],
    ['box',[0,.3,-.35],[1.5,.05,.05],WD,[0,0,.01]],
    ['cyl',[-.62,.865,.18],[.1,.11,.1],'#f4f0dc'],['box',[-.555,.865,.18],[.05,.06,.02],'#f4f0dc'],['cyl',[-.62,.917,.18],[.08,.008,.08],'#5a3320'],
    ['box',[-.5,.826,.33],[.2,.012,.05],'#b8c0d8',[0,.5,0]],['box',[-.38,.83,.265],[.12,.03,.035],'#ff4d6d',[0,.5,0]],
    ['box',[.62,.868,.3],[.26,.1,.18],'#e4572e',[0,.12,0]],['box',[.62,.926,.3],[.28,.022,.2],'#ffd23f',[0,.12,0]],
    ['cyl',[.62,.875,-.15],[.045,.13,.045],'#b388eb'],['cyl',[.62,.95,-.15],[.05,.025,.05],'#f4f0dc']];
  for(let i=0;i<14;i++){ const a=r()*PI*2, b=r()*PI, q=.045; P.push(['cyl',[-.6+cos(a)*q*r(),.85+r()*.05,-.22+sin(a)*q*r()],[.012,.1+r()*.07,.012],'#9be564',[b,a,r()*PI]]); }
  return P; }
/* la estantería: abajo las piezas terminadas, arriba las bobinas (ahora es un solo mueble, parado en el piso) */
function estParts(){ const P=[];
  for(const sx of [-.63,.63]) for(const sz of [-.135,.135]) P.push(['box',[sx,1.15,sz],[.05,2.3,.05],'#2b2d42']);
  for(const sy of [.14,.52,.9]) P.push(['box',[0,sy,0],[1.31,.035,.33],W,[0,0,sy===.52?.004:0]]);
  P.push(['box',[0,.52,-.155],[1.26,.8,.012],WD],['box',[0,.9,.169],[1.21,.1,.014],'#f4f0dc']);
  P.push(['box',[.0625,1.56,-.025],[1.335,.045,.27],WD,[0,0,-.015]],['box',[.0625,2.08,-.025],[1.335,.045,.27],WD,[0,0,.02]]);
  P.push(['box',[0,1.8,-.155],[1.26,.62,.012],WD],['box',[0,2.3,0],[1.33,.035,.33],WD]);
  return P; }
FDEF.push({id:'mesaimp',short:'la mesa de la impresora',name:'Mesa de la impresora',desc:'La mesa torcida de Marta, con la impresora encima.',price:0,w:1.75,d:.82,comfort:0,start:1,fixed:1,rig:'mesa',col:W,parts:mesaParts},
          {id:'estanteria',short:'la estantería',name:'Estantería de bobinas y piezas',desc:'Arriba las bobinas, abajo las piezas terminadas.',price:0,w:1.46,d:.36,comfort:0,start:1,fixed:1,rig:'est',col:WD,parts:estParts});
const DM=FDEF.find(d=>d.id==='mesaimp'), DE=FDEF.find(d=>d.id==='estanteria');
/* lo que antes estaba fijo ya no bloquea: lo bloquea el mueble */
const K0=KEEP[0].slice(), K1=KEEP[1].slice(); for(const b of [BLOCK[0],BLOCK[5]]) b[0]=b[1]=b[2]=b[3]=99;
window.__RIGS=1; restatic();

/* lugar lógico → lugar de ahora */
function rigW(id,x,y,z){ const o=RG.o[id]; if(!o||!o.g.w) return [x,y,z]; const a=A[id], m=o.g.w, lx=x-a[0], lz=z-a[1];
  return [m[0]*lx+m[4]*y+m[8]*lz+m[12], m[1]*lx+m[5]*y+m[9]*lz+m[13], m[2]*lx+m[6]*y+m[10]*lz+m[14]]; }
window.RIGW=rigW;
window.RIGK=(x,z,fx,fz)=>{ const p=rigW('est',x,0,z), f=rigW('est',fx,0,fz); return {x:p[0],z:p[2],fx:f[0],fz:f[2]}; };
/* las cosas que viven en cada mueble: se cuelgan de él (su posición pasa a ser relativa al mueble) */
const LIVE={mesa:[],est:[]}, QD={mesa:[],est:[]};
function inVol(n,id){ const p=n.p; if(!p) return false; if(id==='est') return p[0]>1.0&&p[0]<2.62&&p[1]>.05&&p[1]<2.6&&p[2]>-2.26&&p[2]<-1.8; return false; }
function collect(){ LIVE.mesa=[PR]; LIVE.est=scene.kids.filter(n=>!FURN.some(f=>f.g===n)&&inVol(n,'est'));
  for(const q of quads){ if(q.tex===T.cash) QD.mesa.push({q,m0:q.m.slice()}); else if(q.tex===T.listas) QD.est.push({q,m0:q.m.slice()}); } }
function attach(o){ const id=o.def.rig, a=A[id]; for(const n of LIVE[id]){ const k=scene.kids.indexOf(n); if(k>=0) scene.kids.splice(k,1); if(n.par!==o.g){ if(n.par){ const j=n.par.kids.indexOf(n); if(j>=0) n.par.kids.splice(j,1); } else { n.p[0]-=a[0]; n.p[2]-=a[1]; } o.g.kids.push(n); n.par=o.g; } } }
collect();
function sync(){ for(const id of ['mesa','est']){ let o=FURN.find(f=>f.def.rig===id);
    if(!o){ const d=id==='mesa'?DM:DE; o=mkFurn(d,A[id][0],A[id][1],0); }
    RG.o[id]=o; attach(o); } }
sync();
/* los muebles nuevos o cargados de una partida: que vuelvan a tener su impresora y sus bobinas */
{ const ap=TYC.apply; TYC.apply=function(s){ for(const id in LIVE) for(const n of LIVE[id]) if(n.par){ const j=n.par.kids.indexOf(n); if(j>=0) n.par.kids.splice(j,1); } ap.call(TYC,s);
    for(const id in LIVE) for(const n of LIVE[id]) if(n.par&&!FURN.some(f=>f.g===n.par)){ const k=FURN.find(f=>f.def.rig===id); if(k){ k.g.kids.push(n); n.par=k.g; } } sync(); }; }
/* cerca de la impresora, de la estantería y de las piezas: donde están ahora */
nearPrinter=function(){ const q=rigW('mesa',-.05,0,-1.0); return Math.hypot(cam.p[0]-q[0],cam.p[2]-q[2])<1.35; };
nearShelf=function(){ const q=rigW('est',1.75,0,-2.06); return Math.hypot(cam.p[0]-q[0],cam.p[2]-q[2])<1.55; };
aimSpool=function(){ if(ZONE||!nearShelf()) return null; const cx=innerWidth/2, cy=innerHeight/2; let best=null, bd=Math.min(innerWidth,innerHeight)*.16;
  for(const sp of SPOOLS){ if(!colOn(sp.c)) continue; const w=rigW('est',sp.p[0],sp.p[1],sp.p[2]), q=proj(w[0],w[1],w[2]); if(!q) continue; const d=Math.hypot(q[0]-cx,q[1]-cy); if(d<bd){ bd=d; best=sp; } } return best; };
aimPiece=function(){ if(ZONE||!nearPS()) return null; const cx=innerWidth/2, cy=innerHeight/2; let best=null, bd=Math.min(innerWidth,innerHeight)*.2;
  for(let i=0;i<PSN.length;i++){ const o=PSLOT[i]; if(!o) continue; const w=PSN[i].w, n=w?[w[12],w[13],w[14]]:PSN[i].p, q=proj(n[0],n[1]+.09,n[2]); if(!q) continue; const d=Math.hypot(q[0]-cx,q[1]-cy); if(d<bd){ bd=d; best={i,o,d,p:n}; } } return best; };
/* cada cuadro: los carteles pegados al mueble, el lugar del ayudante frente a la impresora y las zonas libres de adelante */
const mul=(a,b)=>{ const r=new Float32Array(16); for(let i=0;i<4;i++) for(let j=0;j<4;j++){ let v=0; for(let k=0;k<4;k++) v+=a[i+4*k]*b[k+4*j]; r[i+4*j]=v; } return r; };
const TM={}; for(const id in A) TM[id]=M4.trs(new Float32Array(16),[-A[id][0],0,-A[id][1]],Z3,[1,1,1]);
function rect(id,r){ const c=[[r[0],r[2]],[r[1],r[2]],[r[0],r[3]],[r[1],r[3]]].map(p=>rigW(id,p[0],0,p[1])); return [Math.min(...c.map(p=>p[0])),Math.max(...c.map(p=>p[0])),Math.min(...c.map(p=>p[2])),Math.max(...c.map(p=>p[2]))]; }
function tick(){ for(const id in QD){ const o=RG.o[id]; if(!o||!o.g.w) continue; for(const e of QD[id]) e.q.m=mul(o.g.w,mul(TM[id],e.m0)); }
  const p=rigW('mesa',-.05,0,-.78), f=rigW('mesa',-.05,0,-1.62); TPS.x=p[0]; TPS.z=p[2]; TPS.fx=f[0]; TPS.fz=f[2];
  const k0=keepOf('est'), k1=keepOf('mesa'); for(let i=0;i<4;i++){ KEEP[0][i]=k0[i]; KEEP[1][i]=k1[i]; } }
/* la zona libre de adelante de cada mueble, según dónde quedó ubicado (no mientras se lo lleva en la mano) */
function rectAt(id,r,x,z,rot){ const a=A[id], an=rot*PI/2, c=cos(an), s=sin(an);
  const P=[[r[0],r[2]],[r[1],r[2]],[r[0],r[3]],[r[1],r[3]]].map(p=>{ const lx=p[0]-a[0], lz=p[1]-a[1]; return [x+c*lx+s*lz, z-s*lx+c*lz]; });
  return [Math.min(...P.map(p=>p[0])),Math.max(...P.map(p=>p[0])),Math.min(...P.map(p=>p[1])),Math.max(...P.map(p=>p[1]))]; }
const KS={}; function keepOf(id){ const o=RG.o[id], r=id==='est'?K0:K1; if(!o) return r;
  if(!(placing&&placing.obj===o)) KS[id]=rectAt(id,r,o.x,o.z,o.rot); return KS[id]||r; }
/* al ubicar uno de estos muebles: su propia zona libre no lo frena, pero tiene que quedar libre adelante */
{ const cp=canPlace; canPlace=function(o){ const id=o.def.rig; if(!id) return cp(o);
    const ki=id==='est'?0:1, sv=KEEP[ki].slice(); KEEP[ki][0]=KEEP[ki][1]=KEEP[ki][2]=KEEP[ki][3]=99; let ok;
    try{ ok=cp(o); } finally { for(let i=0;i<4;i++) KEEP[ki][i]=sv[i]; } if(!ok) return false;
    const k=rectAt(id,id==='est'?K0:K1,o.x,o.z,o.rot); if(k[0]<-X||k[1]>X||k[2]<-ZR||k[3]>ZR) return false;
    for(const b of BLOCK) if(ovl(k,b)) return false; for(const f of FURN) if(f!==o&&!f.def.flat&&ovl(k,f.rect)) return false; return true; }; }
{ const tk=TYC.tick; TYC.tick=function(dt){ tk.call(TYC,dt); tick(); }; }
setInterval(()=>{ if(!started) tick(); },200);
/* no se venden (pc.js decía «la compu»: acá, cada uno lo suyo) */
{ const sp=sellPlace; sellPlace=function(){ if(placing&&placing.obj.def.rig){ toast(placing.obj.def.name+': no se vende, es parte del taller',true,2400); sfx.no(); return; } return sp(); }; }
Object.assign(RG,{A,rigW,LIVE,QD,tick,sync});
}
