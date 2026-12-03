/* ============ grilla de ubicación: todo se ubica en cuadros de 30 cm ============ */
/* Al ubicar un mueble o una impresora, el piso muestra una cuadrícula ortogonal (alineada a la casa) y la pieza se encastra
   en cuadros enteros: una impresora ocupa 2×2, la mesa de trabajo 4×2, la cama de una plaza 4×7… Lo que ya está ocupado se
   ve marcado y no se puede pisar. Las mesas de trabajo forman la misma grilla arriba: las impresoras se apoyan en sus cuadros.
   Con un pedido terminado en la mano, la estantería de terminadas muestra sus casillas de 1 cuadro (la libre, en verde). */
{
const CELL=.3, GX0=-X, GZ0=-ZR;
const GRI={CELL,on:1,hint:0,last:null};
window.__grilla=GRI; GRI.room=[-X,X,-ZR,ZR];
/* cuántos cuadros ocupa: lo que mide redondeado hacia arriba (con 3 cm de tolerancia, así 62 cm son 2 cuadros) */
const nC=v=>Math.max(1,Math.ceil(v/CELL-.12));
function cellsOf(d,rot){ const a=nC(d.w), b=nC(d.d); return rot%2?[b,a]:[a,b]; }
GRI.cellsOf=cellsOf;
/* los cuadros que toca un rectángulo [x0,x1,z0,z1] */
const cr=r=>[Math.floor((r[0]-GX0)/CELL+1e-3),Math.ceil((r[1]-GX0)/CELL-1e-3),Math.floor((r[2]-GZ0)/CELL+1e-3),Math.ceil((r[3]-GZ0)/CELL-1e-3)];
const ovc=(a,b)=>a[0]<b[1]&&a[1]>b[0]&&a[2]<b[3]&&a[3]>b[2];
const onHost=f=>(f.ry||0)>0;
/* la mesa de trabajo: 4×2 cuadros, arriba entran dos impresoras de 2×2 */
FDEF.push({id:'mesatrab',short:'la mesa de trabajo',name:'Mesa de trabajo APOYÅ',desc:'Cuatro por dos cuadros de grilla. Arriba entran dos impresoras de 2×2, y se ubican igual que en el piso.',price:40,w:1.2,d:.6,top:.76,comfort:0,col:'#e0a03a',parts:[
  ['box',[0,.74,0],[1.2,.04,.6],'#e0a03a'],['box',[-.56,.36,-.26],[.05,.72,.05],'#2b2d42'],['box',[.56,.36,-.26],[.05,.72,.05],'#2b2d42'],['box',[-.56,.36,.26],[.05,.72,.05],'#2b2d42'],['box',[.56,.36,.26],[.05,.72,.05],'#2b2d42'],
  ['box',[0,.2,0],[1.1,.03,.5],'#b9782a'],['box',[0,.6,-.27],[1.1,.06,.03],'#2b2d42'],['box',[-.3,.25,.05],[.3,.07,.22],'#c9a36b']]});
const hosts=()=>FURN.filter(f=>f.def.top&&!(placing&&placing.obj===f));
/* el área (habitación) donde cae un punto */
function areaAt(x,z){ for(const a of AREAS) if(x>=a[0]-.05&&x<=a[1]+.05&&z>=a[2]-.05&&z<=a[3]+.05) return a; return [x-2,x+2,z-2,z+2]; }
/* ---------- dibujo: líneas finas y cuadros chatos; se reusan siempre los mismos nodos ---------- */
const GG=node(scene,{p:[0,0,0]}), LN=[], SQ=[]; GG.vis=false;
const INK=hex('#15101f'), OK=hex('#3ddc97'), NO=hex('#ff4d6d'), BUSY=hex('#6c4bd1'), FREE=hex('#4cc9f0'), GRAY=hex('#8d8a96');
function ln(i){ return LN[i]||(LN[i]=node(GG,{g:'box',p:[0,0,0],s:[1,.004,.012],c:INK,ol:0,unlit:1})); }
function sq(i){ return SQ[i]||(SQ[i]=node(GG,{g:'box',p:[0,0,0],s:[.3,.006,.3],c:OK,ol:0,unlit:1})); }
let nl=0, ns=0;
function gBegin(){ nl=0; ns=0; GG.vis=true; }
function gEnd(){ for(let i=nl;i<LN.length;i++) LN[i].vis=false; for(let i=ns;i<SQ.length;i++) SQ[i].vis=false; }
function gHide(){ GG.vis=false; }
/* la cuadrícula de un rectángulo alineado a la grilla (en cuadros), a la altura y */
function gGrid(c0,c1,d0,d1,y,ox,oz,rot){ const P=(i,j)=>[ox+i*CELL,oz+j*CELL];
  for(let i=c0;i<=c1;i++){ const n=ln(nl++); n.vis=true; const [x]=P(i,0), za=oz+d0*CELL, zb=oz+d1*CELL; n.p=[x,y,(za+zb)/2]; n.s=[.012,.004,zb-za]; n.r=[0,0,0]; }
  for(let j=d0;j<=d1;j++){ const n=ln(nl++); n.vis=true; const z=oz+j*CELL, xa=ox+c0*CELL, xb=ox+c1*CELL; n.p=[(xa+xb)/2,y,z]; n.s=[xb-xa,.004,.012]; n.r=[0,0,0]; } }
function gRect(x0,x1,z0,z1,y,c){ const n=sq(ns++); n.vis=true; n.p=[(x0+x1)/2,y,(z0+z1)/2]; n.s=[Math.max(.02,x1-x0-.03),.006,Math.max(.02,z1-z0-.03)]; n.c=c; n.r=[0,0,0]; }

/* ---------- en el piso ---------- */
function floorSnap(o){ const d=o.def, [cw,cd]=cellsOf(d,o.rot), a=areaAt(o.x,o.z);
  const i0=Math.ceil((a[0]-GX0)/CELL-1e-6), i1=Math.floor((a[1]-GX0)/CELL+1e-6)-cw, j0=Math.ceil((a[2]-GZ0)/CELL-1e-6), j1=Math.floor((a[3]-GZ0)/CELL+1e-6)-cd;
  let i=Math.round((o.x-GX0)/CELL-cw/2), j=Math.round((o.z-GZ0)/CELL-cd/2); if(i1>=i0) i=clamp(i,i0,i1); if(j1>=j0) j=clamp(j,j0,j1);
  o.x=GX0+(i+cw/2)*CELL; o.z=GZ0+(j+cd/2)*CELL; o.g.p[0]=o.x; o.g.p[2]=o.z; setRect(o);
  const me=[i,i+cw,j,j+cd]; let hit=null;
  if(!d.flat) for(const f of FURN){ if(f===o||f.def.flat||onHost(f)) continue; if(ovc(me,cr(f.rect))){ hit=f; break; } }
  return {a,me,hit}; }
function drawFloor(o,s,ok){ const a=s.a, A=cr(a); gBegin(); const y=.046;
  gGrid(0,A[1]-A[0],0,A[3]-A[2],y,GX0+A[0]*CELL,GZ0+A[2]*CELL);
  if(!o.def.flat) for(const f of FURN){ if(f===o||f.def.flat||onHost(f)) continue; const c=cr(f.rect); if(c[1]<A[0]||c[0]>A[1]||c[3]<A[2]||c[2]>A[3]) continue; gRect(GX0+c[0]*CELL,GX0+c[1]*CELL,GZ0+c[2]*CELL,GZ0+c[3]*CELL,y+.002,BUSY); }
  if(!o.def.flat) for(const b of KEEP.concat(BLOCK)){ if(b[0]>50||b[1]<A[0]*CELL+GX0-1||b[0]>A[1]*CELL+GX0+1) continue; const c=cr(b), x0=Math.max(GX0+c[0]*CELL,a[0]), x1=Math.min(GX0+c[1]*CELL,a[1]), z0=Math.max(GZ0+c[2]*CELL,a[2]), z1=Math.min(GZ0+c[3]*CELL,a[3]); if(x1>x0&&z1>z0) gRect(x0,x1,z0,z1,y+.002,GRAY); }
  const m=s.me; gRect(GX0+m[0]*CELL,GX0+m[1]*CELL,GZ0+m[2]*CELL,GZ0+m[3]*CELL,y+.004,ok?OK:NO); gEnd(); }

/* ---------- arriba de una mesa de trabajo ---------- */
/* los cuadros de la mesa, en su propio marco (gira con la mesa) */
function hostFrame(h){ const [cw,cd]=cellsOf(h.def,0), th=h.rot*PI/2, c=cos(th), s=sin(th); return {cw,cd,c,s,top:h.def.top,
  toW:(u,v)=>[h.x+u*c+v*s,h.z-u*s+v*c], toL:(x,z)=>{ const dx=x-h.x, dz=z-h.z; return [dx*c-dz*s,dx*s+dz*c]; }}; }
function hostSnap(o){ const ax=cam.p[0]-sin(cam.yaw)*1.0, az=cam.p[2]-cos(cam.yaw)*1.0; let best=null, bd=.75;
  for(const h of hosts()){ const F=hostFrame(h), [pw,pd]=cellsOf(o.def,0); if(pw>F.cw||pd>F.cd) continue; const [lu,lv]=F.toL(ax,az);
    let i=Math.round(lu/CELL+F.cw/2-pw/2), j=Math.round(lv/CELL+F.cd/2-pd/2); i=clamp(i,0,F.cw-pw); j=clamp(j,0,F.cd-pd);
    const u=(i+pw/2-F.cw/2)*CELL, v=(j+pd/2-F.cd/2)*CELL, [x,z]=F.toW(u,v), dd=Math.hypot(ax-x,az-z);
    if(dd<bd){ bd=dd; best={h,F,i,j,pw,pd,x,z}; } }
  if(!best) return null; const b=best, me=[b.i,b.i+b.pw,b.j,b.j+b.pd];
  b.busy=FURN.some(f=>f!==o&&f.rk===b.h&&(()=>{ const [lu,lv]=b.F.toL(f.x,f.z), [fw,fd]=cellsOf(f.def,0), i=Math.round(lu/CELL+b.F.cw/2-fw/2), j=Math.round(lv/CELL+b.F.cd/2-fd/2); return ovc(me,[i,i+fw,j,j+fd]); })());
  return b; }
function drawHost(b){ const F=b.F, h=b.h; gBegin(); const y=F.top+.006, th=h.rot*PI/2;
  for(let i=0;i<=F.cw;i++){ const n=ln(nl++); n.vis=true; const u=(i-F.cw/2)*CELL, [x,z]=F.toW(u,0); n.p=[x,y,z]; n.s=[.012,.004,F.cd*CELL]; n.r=[0,th,0]; }
  for(let j=0;j<=F.cd;j++){ const n=ln(nl++); n.vis=true; const v=(j-F.cd/2)*CELL, [x,z]=F.toW(0,v); n.p=[x,y,z]; n.s=[F.cw*CELL,.004,.012]; n.r=[0,th,0]; }
  const n=sq(ns++); n.vis=true; n.p=[b.x,y+.003,b.z]; n.s=[b.pw*CELL-.03,.006,b.pd*CELL-.03]; n.r=[0,th,0]; n.c=b.busy?NO:OK; gEnd(); }

/* ---------- cada cuadro, mientras ubicás algo ---------- */
{ const pt=placeTick; placeTick=function(){ pt(); const p=placing, o=p&&p.obj; if(!o||!GRI.on){ gHide(); return; }
    if(o.rk&&o.rk.def.rack){ gHide(); return; }   /* en el rack: sus dos pisos ya son la grilla */
    if(o.def.unit){ const b=hostSnap(o); if(b){ o.x=b.x; o.z=b.z; o.ry=b.h.def.top; o.rk=b.h; o.rot=b.h.rot; o.g.p[0]=o.x; o.g.p[2]=o.z; o.g.p[1]=o.ry+.02+.012*sin(time*6); o.g.r[1]=o.rot*PI/2; setRect(o);
        p.ok=!b.busy; tint(o,p.ok?[.3,1,.5]:[1,.2,.3]); drawHost(b); GRI.last={host:b.h.def.id,i:b.i,j:b.j,cells:[b.pw,b.pd],ok:p.ok}; return; } }
    const s=floorSnap(o); p.ok=canPlace(o)&&!s.hit; tint(o,p.ok?[.3,1,.5]:[1,.2,.3]); drawFloor(o,s,p.ok);
    GRI.last={area:s.a,i:s.me[0],j:s.me[2],cells:[s.me[1]-s.me[0],s.me[3]-s.me[2]],ok:p.ok,hit:s.hit&&s.hit.def.id};
    if(!GRI.hint){ GRI.hint=1; toast('Grilla: cada cuadro mide 30 cm. R gira, E ubica',false,3200); } };
  const ep=endPlace; endPlace=function(){ gHide(); return ep(); };
  /* una mesa con impresoras arriba no se mueve: primero se bajan */
  const gf=grabFurn; grabFurn=function(){ if(!placing&&started&&!G.on&&!shopOpen&&!GUN.on&&!WEB.carry){ const f=nearFurn(); if(f&&f.def.top&&FURN.some(x=>x.rk===f)){ toast('Primero sacá las impresoras de la mesa',true,2600); sfx.no(); return; } } return gf(); };
  /* al cargar la partida, las impresoras que estaban sobre una mesa vuelven a su altura */
  const ap=TYC.apply; TYC.apply=function(s){ ap.call(TYC,s); const T0=s.TY||{}, U=FURN.filter(f=>f.u);
    U.forEach((f,i)=>{ const y=T0.ury&&T0.ury[i]; if(!y||f.rk) return; const h=FURN.find(r=>r.def.top&&Math.abs(r.def.top-y)<.01&&f.x>r.rect[0]&&f.x<r.rect[1]&&f.z>r.rect[2]&&f.z<r.rect[3]); if(h){ f.rk=h; f.ry=y; f.g.p[1]=y; } }); }; }

/* ---------- pedidos terminados: casillas de 1 cuadro en la estantería ---------- */
const PSX=[1.23,1.48,1.73,1.98,2.23], PSY=[.9175,.5375,.1575];
setInterval(()=>{ if(placing) return; const want=started&&!ZONE&&CARRY&&CARRY.piece&&!CARRY.pick&&nearPS();
  if(!want){ if(GRI.ps){ GRI.ps=0; gHide(); } return; } GRI.ps=1; gBegin(); const nx=PSLOT.findIndex(x=>!x);
  PSY.forEach((y,r)=>PSX.forEach((x,c)=>{ const i=r*5+c; gRect(x-.125,x+.125,-2.16,-1.9,y+.004,PSLOT[i]?GRAY:i===nx?OK:FREE); })); gEnd(); },150);
GRI.slotNext=()=>PSLOT.findIndex(x=>!x);
}
