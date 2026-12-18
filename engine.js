/* ENGINE START */
const NODES={CHO:['Chopok',2004,'X'],PRI:['Priehyba',1349,'N'],ROV:['Rovná hoľa',1491,'N'],KON:['Konský grúň',1843,'N'],LUK:['Luková',1670,'N'],KOL:['Koliesko',1220,'N'],BIE:['Biela Púť',1117,'N'],GRA:['Grand / Happy End',1111,'N'],BRH:['Brhliská',1422,'N'],OTU:['Otupné',1159,'N'],ZAH:['Záhradky',1028,'N'],LUC:['Lúčky',943,'N'],VYH:['Vyhliadka',1287,'N'],C1T:['C1 top',1531,'N'],C2T:['Zrkadlo',1302,'N'],KOS:['Kosodrevina',1488,'S'],PDE:['Predné Dereše',1646,'S'],SRD:['Srdiečko',1213,'S'],KRU:['Krupová',1084,'S'],LCK:['Lúčka',1391,'S'],ZDE:['Zadné Dereše',1470,'S'],DER:['Dereše',1970,'S']};
const LIFTS=[
['A1','Priehyba – Chopok','PRI','CHO',2130,'g',6],
['A2','Kosodrevina – Chopok','KOS','CHO',1433,'g',4],
['A3','Grand – Brhliská','GRA','BRH',1960,'g',5.5],
['A4','Koliesko – Priehyba','KOL','PRI',360,'f',2],
['A5','Krupová – Kosodrevina','KRU','KOS',1212,'g',3.7],
['A6','Biela Púť – Priehyba','BIE','PRI',933,'g',2.6],
['B1','Záhradky – Rovná hoľa','ZAH','ROV',1720,'c',6],
['B2','Záhradky – Priehyba','ZAH','PRI',1285,'c',5],
['B3','Biela Púť – Koliesko','BIE','KOL',816,'c',3],
['B4','Koliesko – Luková','KOL','LUK',1251,'c',4.5],
['B5','Otupné – Luková','OTU','LUK',1725,'c',8],
['B6','Srdiečko – Kosodrevina','SRD','KOS',1031,'c',4],
['B7','Rovná hoľa – Konský grúň','ROV','KON',1066,'c',8],
['B8','Lúčky – Vyhliadka','LUC','VYH',1879,'c',6],
['C1','Koliesko – Luková (T-bar)','KOL','C1T',684,'s',4],
['C2','Otupné – Zrkadlo','OTU','C2T',613,'s',3.5],
['C4','Krupová – Srdiečko','KRU','SRD',490,'s',3],
['C5','Kosodrevina – Lúčka','LCK','KOS',450,'s',3],
['C6','Zadné Dereše','ZDE','DER',1550,'s',8.5]
].map(a=>({id:a[0],name:a[1],from:a[2],to:a[3],len:a[4],k:a[5],ride:a[6]}));
const RUNS=[
['1','Petra Vlhová',2070,'m','N'],['1a','Vrcholová Chopok – Luková',1300,'m','N'],['1b','Vrcholová Chopok – Západ',500,'m','N'],['2','Ploštínska',1150,'m','N'],['2a','Májová Rovná hoľa – Priehyba',1115,'e','N'],['2b','Májová Priehyba – Koliesko',900,'e','N'],['5','Turistická Rovná hoľa – Záhradky',3800,'e','N'],['5a','Turistická Luková – Rovná hoľa',1300,'e','N'],['5b','Turistická Konský grúň – Luková',940,'e','N'],['6','Slalomák',1380,'d','N'],['7','Majstrovská',900,'d','N'],['7a','Otupné',890,'e','N'],['7b','Lutonského',1200,'e','N'],['8','Von Roll',960,'m','N'],['10','Chaletová',2700,'e','N'],['10a','Vrbická',850,'e','N'],['10b','Padák',570,'m','N'],['11','FIS Rovná hoľa – Záhradky',2400,'m','N'],['11a','FIS Konský grúň – Rovná hoľa',1540,'d','N'],['11b','Habarka',350,'e','N'],['12','Jelení grúň',1960,'m','N'],['12a','Zalomená',850,'e','N'],['13','Biela Púť',990,'e','N'],['13a','Happy End',200,'e','N'],['14','Lúčky',1000,'e','N'],['15','Rodinná',2000,'e','N'],
['31','Slnečná',450,'m','S'],['31a','Tréningová',720,'m','S'],['31b','Obzor',900,'d','S'],['32','Vyhliadková',1840,'d','S'],['33','Zjazdárska Predné Dereše – Krupová',2670,'m','S'],['33a','Zjazdárska Chopok – Predné Dereše',1820,'d','S'],['34','Panoráma Srdiečko – Krupová',1400,'e','S'],['34a','Panoráma Kosodrevina – Srdiečko',1200,'e','S'],['34b','Panoráma Predné Dereše – Kosodrevina',1200,'e','S'],['34c','Panoráma Chopok – Predné Dereše',3300,'e','S'],['35','Derešská',1100,'m','S'],['35a','Zadné Dereše',950,'m','S'],['36','Krupová',520,'m','S'],['36a','Hotelová',900,'e','S']
].map(a=>({id:a[0],name:a[1],len:a[2],d:a[3],side:a[4]}));
const RUN=Object.fromEntries(RUNS.map(r=>[r.id,r]));
const DESC=[
['CHO','LUK','1a'],['CHO','KON','1b'],['KON','LUK','5b'],['KON','ROV','11a'],
['LUK','KOL','1'],['LUK','ROV','5a'],['LUK','KOL','7'],['LUK','OTU','15'],['LUK','OTU','8 15*0.4'],['C1T','KOL','1*0.5'],
['ROV','ZAH','5'],['ROV','ZAH','11'],['ROV','PRI','2a'],['ROV','VYH','5*0.55'],['VYH','ZAH','11b 5*0.4'],['ZAH','LUC','14'],
['PRI','KOL','2b'],['PRI','ZAH','2'],['PRI','ZAH','6'],['PRI','ZAH','12'],
['KOL','BIE','13'],['KOL','BIE','7b'],['C2T','OTU','7a'],['BIE','GRA','13a'],['BIE','ZAH','12a'],
['BRH','GRA','10'],['BRH','GRA','10b 10*0.7'],['BRH','GRA','10*0.5 10a'],
['CHO','PDE','34c'],['CHO','PDE','33a'],['CHO','KOS','32'],['CHO','KOS','34c*0.3 35 34b*0.2'],
['DER','KOS','35 34b*0.2'],['DER','ZDE','35a'],['ZDE','KRU','33*0.6'],
['PDE','KOS','34b'],['PDE','KRU','33'],['KOS','SRD','34a'],['KOS','SRD','31 34a*0.4'],['KOS','LCK','31'],['LCK','SRD','31b'],['KOS','KRU','34a*0.6 31a'],
['SRD','KRU','34'],['SRD','KRU','36'],['SRD','KRU','36a']
].map(([from,to,s])=>{const parts=s.split(' ').map(x=>{const [id,f]=x.split('*');return {id,f:f?+f:1,len:RUN[id].len}});return {from,to,parts,len:parts.reduce((a,p)=>a+p.f*p.len,0)}});
const WALKS=[['BIE','GRA',3],['GRA','BIE',3],['OTU','GRA',4],['GRA','OTU',4]];
const sideOf=(a,b)=>NODES[a][2]==='X'?NODES[b][2]:NODES[a][2];
const tm=s=>{const [h,m]=String(s).split(':').map(Number);return h*60+(m||0)};
const hm=t=>{t=Math.round(t);return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')};

// Priority profiles (the app's "Priority" setting sends lw 0.3 / 0.8 / 2):
//  most: the most distinct km first, then the most km in total; time on lifts doesn't matter
//  few:  the least time on lifts and long, continuous descents; repeating a good long run is fine
//  bal:  in between
const PROFILES={most:{rep:0.5,lw:0,long:0},bal:{rep:0.6,lw:1,long:0.5},few:{rep:0.85,lw:3,long:1.2}};
const profileOf=cfg=>PROFILES[cfg.pri]||(cfg.lw<=0.5?PROFILES.most:cfg.lw>=1.5?PROFILES.few:PROFILES.bal);
function plan(cfg,st){
  const PR=profileOf(cfg);
  const sides=cfg.area==='S'?['S']:cfg.area==='N'?['N']:['N','S'];
  const base=cfg.home||cfg.start, startSide=NODES[cfg.start][2];
  const transit=sides.includes(startSide)?[]:(startSide==='S'?['A5','A2']:['A6','A1']);
  const open=tm(st.open), close=tm(st.close), end=cfg.end;
  const lifts=LIFTS.filter(l=>st.lifts[l.id]&&(sides.includes(sideOf(l.from,l.to))||transit.includes(l.id)));
  const descs=DESC.filter(d=>sides.includes(sideOf(d.from,d.to))&&d.parts.every(p=>st.runs[p.id]));
  const E={};const add=(n,a)=>(E[n]=E[n]||[]).push(a);
  const mps=cfg.speed*1000/60;
  for(const l of lifts){const m=cfg.queue+l.ride;add(l.from,{k:'up',l,to:l.to,min:m,lift:m});if(l.k==='g'||l.k==='f')add(l.to,{k:'down',l,to:l.from,min:m,lift:m})}
  for(const d of descs)add(d.from,{k:'ski',d,to:d.to,min:1+d.len/mps});
  for(const w of WALKS)add(w[0],{k:'walk',to:w[1],min:w[2]});
  const can=(a,t)=>a.k==='up'||a.k==='down'?(t>=open&&t+cfg.queue<=close):true;
  const memo=new Map();
  function route(n0,t0){
    const arr={[n0]:t0},prev={},done=new Set();
    for(;;){let n=null,bt=Infinity;for(const k in arr)if(!done.has(k)&&arr[k]<bt){bt=arr[k];n=k}
      if(n===null)return {t:Infinity,path:[]};
      if(n===base){const path=[];let c=n;while(c!==n0){path.unshift(prev[c]);c=prev[c].from}return {t:bt,path}}
      done.add(n);
      for(const a of E[n]||[]){if(!can(a,bt))continue;const nt=bt+a.min;if(arr[a.to]===undefined||nt<arr[a.to]){arr[a.to]=nt;prev[a.to]={a,from:n,t:bt}}}}
  }
  const back=(n,t)=>{const k=n+'|'+Math.round(t*2);if(!memo.has(k))memo.set(k,route(n,t).t);return memo.get(k)};
  function search(n0,t0,cov0){
    let best=null;
    const rec=(n,t,seq,val,rep,lm,cov)=>{
      if(seq.length>=cfg.depth)return;
      const last=seq[seq.length-1];
      for(const a of E[n]||[]){
        if(!can(a,t))continue;
        if(last&&last.a.l&&a.l===last.a.l)continue;
        if(last&&last.a.k==='walk'&&a.k==='walk')continue;
        const nt=t+a.min;if(nt>end)continue;
        let v=val,r=rep,c=cov;
        if(a.k==='ski'){c=Object.assign({},cov);
          // long continuous descents are worth more under "few lifts" (up to +long for a 2 km+ descent)
          const lb=1+PR.long*Math.min(1,a.d.len/2000);
          for(const p of a.d.parts){const o=c[p.id]||0,f=Math.max(o,p.f);v+=(f-o)*p.len*lb;r+=(p.f-(f-o))*p.len*lb;c[p.id]=f}}
        const s2=seq.concat([{a,t}]),lm2=lm+(a.lift||0);
        if(a.k==='ski'&&back(a.to,nt)<=end){const value=v+PR.rep*r;const sc=value/((nt-t0)+PR.lw*lm2);if(value>0&&(!best||sc>best.sc))best={sc,seq:s2,cov:c,t:nt,n:a.to}}
        rec(a.to,nt,s2,v,r,lm2,c);
      }
    };
    rec(n0,t0,[],0,0,0,cov0);return best;
  }
  let n=cfg.from||base,t=Math.max(cfg.t0,open),cov=Object.assign({},cfg.cov0||{});const seq=[];
  for(let i=0;i<(cfg.routeOnly?0:300);i++){const b=search(n,t,cov);if(!b)break;seq.push(...b.seq);cov=b.cov;n=b.n;t=b.t}
  const r=route(n,t);if(r.t<Infinity)for(const p of r.path)seq.push({a:p.a,t:p.t});
  // replay for stats
  const c2=Object.assign({},cfg.cov0||{});let uniq=0,tot=0,liftMin=0,skiMin=0;
  const steps=seq.map(s=>{const a=s.a;let nw=0,all=0;
    if(a.k==='ski'){for(const p of a.d.parts){const o=c2[p.id]||0,f=Math.max(o,p.f);nw+=(f-o)*p.len;all+=p.f*p.len;c2[p.id]=f}uniq+=nw;tot+=all;skiMin+=a.min}
    if(a.lift)liftMin+=a.min;
    return {t:s.t,end:s.t+a.min,a,nw,all,from:a.k==='down'?a.l.to:(a.k==='up'?a.l.from:(a.d?a.d.from:null))}});
  const reach=new Set([cfg.from||base]),qq=[cfg.from||base];while(qq.length){const x=qq.shift();for(const a of E[x]||[])if(!reach.has(a.to)){reach.add(a.to);qq.push(a.to)}}
  const avail=new Set();for(const d of descs)if(reach.has(d.from))for(const p of d.parts)avail.add(p.id);
  const availM=[...avail].reduce((s,id)=>s+RUN[id].len,0);
  const covered=Object.keys(c2).filter(id=>c2[id]>=0.99);
  return {E,steps,uniq,tot,liftMin,skiMin,start:Math.max(cfg.t0,open),finish:seq.length?steps[steps.length-1].end:null,home:r.t<Infinity,availM,avail:[...avail],cov:c2,base,ends:n};
}
/* ENGINE END */
if(typeof module!=='undefined')module.exports={plan,NODES,LIFTS,RUNS,DESC,WALKS,PROFILES,hm,tm};
