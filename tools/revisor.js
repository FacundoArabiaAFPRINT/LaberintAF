/* ============ revisor del barrio: corrige solo los defectos lógicos del armado (carteles tapados, cosas encimadas…) ============ */
/* Va adentro del armado del barrio (BARRIO). Cada pieza de fachada se arma dentro de un «grupo» con su tipo (cartel, puerta,
   ventana, balcón, toldo, árbol, aire, grafiti, medidor); el grupo anota qué triángulos y qué colisiones son suyos.
   Antes de subir cada tramo a la placa de video (flush), el revisor mira cada grupo contra los más importantes que él:
   si los tapa desde la calle o se mete adentro de ellos, prueba arreglos en orden (correrlo a lo largo de la fachada,
   subirlo, bajarlo) y, si ninguno sirve, lo saca. No usa el azar del barrio: el pueblo sale igual, solo corregido. */
const REV={on:!(()=>{ try{ return localStorage.getItem('capa_rev_off')==='1'; }catch(e){ return false; } })(),
  GR:[], depth:0, H:null, log:[], n:{revisados:0,conflictos:0,corridos:0,subidos:0,bajados:0,quitados:0,sinArreglo:0,quedan:0},
  /* p: prioridad (lo más alto no se toca), a: arreglos que se prueban en orden, cuida: qué no puede tapar */
  K:{cartel:{p:10,a:[]},puerta:{p:9,a:[]},ventana:{p:7,a:[]},medidor:{p:6,a:[]},
     balcon:{p:5,a:['subir','quitar'],cuida:['cartel','puerta']},
     toldo:{p:4,a:['bajar','quitar'],cuida:['cartel']},
     arbol:{p:3,a:['correr','quitar'],cuida:['cartel','puerta']},
     aire:{p:2,a:['correr','subir','quitar'],cuida:['cartel','puerta','ventana','balcon','toldo','medidor']},
     graffiti:{p:1,a:['correr','quitar'],cuida:['cartel','puerta','ventana','medidor','aire','toldo']}}};
window.__revisor=REV;
const revSign=new Set();
function GRP(kind,fn,o){ if(REV.depth||!REV.on) return fn();
  const snap=new Map(); for(const m in BAT) snap.set(BAT[m],BAT[m].n); const c0=COLL.length, fr=[GX,GZ,GC,GS], H=REV.H;
  REV.depth++; let r; try{ r=fn(); } finally{ REV.depth--; }
  const ranges=[]; for(const m in BAT){ const b=BAT[m], n0=snap.has(b)?snap.get(b):0; if(b.n>n0) ranges.push([b,m,n0,b.n]); }
  if(ranges.length||COLL.length>c0) REV.GR.push({kind,K:REV.K[kind],ranges,coll:[c0,COLL.length],fr,H:H&&Object.assign({},H),o:o||{},box:null});
  return r; }
/* las cajas de cada grupo, en el marco de su fachada: x a lo largo, y para arriba, z hacia la calle */
function revBox(g){ const [X,Z,c,s]=g.fr; let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9;
  for(const [b,,n0,n1] of g.ranges){ const a=b.a; for(let i=n0;i<n1;i+=11){ const dx=a[i]-X, dz=a[i+2]-Z, x=dx*c-dz*s, z=dx*s+dz*c, y=a[i+1];
    if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; if(z<z0)z0=z; if(z>z1)z1=z; } }
  g.box=x0>x1?null:[x0,x1,y0,y1,z0,z1]; }
/* la caja de A puesta en el marco de B (solo si miran para el mismo lado) */
function revIn(A,B){ const [AX,AZ,ac,as]=A.fr, [BX,BZ,bc,bs]=B.fr; if(ac*bc+as*bs<.985||!A.box) return null; const dx=AX-BX, dz=AZ-BZ, ox=dx*bc-dz*bs, oz=dx*bs+dz*bc, b=A.box;
  return [b[0]+ox,b[1]+ox,b[2],b[3],b[4]+oz,b[5]+oz]; }
function revConf(A,B){ if(!A.box||!B.box||B.gone) return 0; const a=revIn(A,B), b=B.box; if(!a) return 0;
  const ox=Math.min(a[1],b[1])-Math.max(a[0],b[0]), oy=Math.min(a[3],b[3])-Math.max(a[2],b[2]); if(ox<=.01||oy<=.01) return 0;
  const cuida=A.K.cuida||[], ar=ox*oy, bA=Math.max(.01,(b[1]-b[0])*(b[3]-b[2]));
  /* tapa: A está adelante de la cara de B, a menos de 4 m, y le cubre un pedazo que se nota */
  if(cuida.includes(B.kind)&&a[5]>=b[4]+.05&&a[4]<b[5]+4&&ar/bA>(B.kind==='cartel'?.05:.12)) return 1;
  /* encimados: los volúmenes se meten uno en el otro */
  const oz=Math.min(a[5],b[5])-Math.max(a[4],b[4]); if(oz>.01){ const v=ox*oy*oz, va=(a[1]-a[0])*(a[3]-a[2])*(a[5]-a[4]), vb=(b[1]-b[0])*(b[3]-b[2])*(b[5]-b[4]); if(v/Math.max(1e-4,Math.min(va,vb))>.2) return 2; }
  return 0; }
function revMove(g,dx,dy){ const [,,c,s]=g.fr, wx=dx*c, wz=-dx*s;
  for(const [b,,n0,n1] of g.ranges){ const a=b.a; for(let i=n0;i<n1;i+=11){ a[i]+=wx; a[i+1]+=dy; a[i+2]+=wz; } }
  for(let i=g.coll[0];i<g.coll[1];i++){ const q=COLL[i]; if(q){ q[0]+=wx; q[1]+=wz; } }
  const b=g.box; if(b){ b[0]+=dx; b[1]+=dx; b[2]+=dy; b[3]+=dy; } }
function revKill(g){ for(const [b,,n0,n1] of g.ranges){ const a=b.a; if(n1<=n0) continue; const x=a[n0], y=a[n0+1], z=a[n0+2]; for(let i=n0;i<n1;i+=11){ a[i]=x; a[i+1]=y; a[i+2]=z; } }
  for(let i=g.coll[0];i<g.coll[1];i++){ const q=COLL[i]; if(q){ q[0]=1e6; q[1]=1e6; q[2]=0; } } g.gone=1; }
/* ¿la caja cae dentro de su lote y debajo del techo? */
function revFits(g){ const b=g.box, H=g.H; if(!b||!H) return true; if(b[0]<-H.w/2+.08||b[1]>H.w/2-.08) return false;
  if(g.kind!=='arbol'&&b[3]>H.H-.12) return false; if(b[2]<.17-.01&&g.kind!=='arbol') return false; return true; }
function revBad(g,set){ for(const B of set){ if(B===g) continue; const k=revConf(g,B); if(k) return B; } return null; }
function revFix(){ if(!REV.on||!REV.GR.length){ REV.GR.length=0; return; }
  const G=REV.GR.filter(g=>g.K&&g.ranges.every(([b,m,,n1])=>BAT[m]===b&&b.n>=n1)); REV.GR.length=0;
  for(const g of G) revBox(g);
  G.sort((a,b)=>b.K.p-a.K.p); const done=[];
  for(const g of G){ REV.n.revisados++; let B=g.K.a.length?revBad(g,done):null;
    if(B){ REV.n.conflictos++; let ok=false;
      for(const act of g.K.a){
        if(act==='correr'){ const st=g.kind==='arbol'?.4:.25; for(let k=1;k<=24&&!ok;k++) for(const sg of [1,-1]){ const dx=sg*k*st; revMove(g,dx,0); if(revFits(g)&&!revBad(g,done)){ ok=true; REV.n.corridos++; REV.log.push([g.kind,'corrido '+dx.toFixed(2)+' m',B.kind]); break; } revMove(g,-dx,0); } }
        else if(act==='subir'||act==='bajar'){ let dy=act==='subir'?B.box[3]+.06-g.box[2]:B.box[2]-.04-g.box[3]; const bb=revIn(B,g); if(bb) dy=act==='subir'?bb[3]+.06-g.box[2]:bb[2]-.04-g.box[3];
          if((act==='subir'&&dy>0&&dy<2.5)||(act==='bajar'&&dy<0&&dy>-.6)){ revMove(g,0,dy); if(revFits(g)&&!revBad(g,done)){ ok=true; REV.n[act==='subir'?'subidos':'bajados']++; REV.log.push([g.kind,(act==='subir'?'subido ':'bajado ')+Math.abs(dy).toFixed(2)+' m',B.kind,g.fr[0],g.fr[1],g.fr[2],g.fr[3],g.box[0],g.box[1]]); } else revMove(g,0,-dy); } }
        else if(act==='quitar'){ revKill(g); ok=true; REV.n.quitados++; REV.log.push([g.kind,'quitado',B.kind]); }
        if(ok) break; }
      if(!ok) REV.n.sinArreglo++; }
    if(!g.gone) done.push(g); }
  /* control final: lo que quedó sin resolver */
  for(const g of done) if(g.K.a.length&&revBad(g,done)) REV.n.quedan=(REV.n.quedan||0)+1;
  if(REV.log.length>400) REV.log.splice(0,REV.log.length-400); }
/* enganches: cada pieza de fachada en su grupo */
{ const wrap=(k,f)=>function(){ return GRP(k,()=>f.apply(this,arguments)); };
  winEl=wrap('ventana',winEl); doorEl=wrap('puerta',doorEl); acUnit=wrap('aire',acUnit); meters=wrap('medidor',meters); treePit=wrap('arbol',treePit);
  const pl=plane; plane=function(m){ const a=arguments; if(!REV.depth&&(revSign.has(m)||/^graf\d/.test(m))) return GRP(revSign.has(m)?'cartel':'graffiti',()=>pl.apply(this,a)); return pl.apply(this,a); };
  const sm=signMat; signMat=function(){ const n=sm.apply(this,arguments); revSign.add(n); return n; };
  const fl=flush; flush=function(){ revFix(); return fl.apply(this,arguments); };
  const en=ensayo; ensayo=function(fn){ const k=REV.GR.length; try{ return en(fn); } finally{ REV.GR.length=k; } };
  const ho=house; house=function(w){ REV.H={w}; try{ return ho.apply(this,arguments); } finally{ REV.H=null; } }; }
