/* ENGINE START */
// Resort data. Nodes: [name, elevation m, side]. Lifts: [id, name, from, to, length m, kind g/f/c/s, ride min, {sid: status code if shared, down: can ride down, hide}].
// Runs: [id, name, length m, difficulty e/m/d, side, {sid}]. Descents: [from, to, 'run run*fraction ...'].
const RESORT_DATA={
jasna:{nodes:{CHO:['Chopok',2004,'X'],PRI:['Priehyba',1349,'N'],ROV:['Rovná hoľa',1491,'N'],KON:['Konský grúň',1843,'N'],LUK:['Luková',1670,'N'],KOL:['Koliesko',1220,'N'],BIE:['Biela Púť',1117,'N'],GRA:['Grand / Happy End',1111,'N'],BRH:['Brhliská',1422,'N'],OTU:['Otupné',1159,'N'],ZAH:['Záhradky',1028,'N'],LUC:['Lúčky',943,'N'],VYH:['Vyhliadka',1287,'N'],C1T:['C1 top',1531,'N'],C2T:['Zrkadlo',1302,'N'],KOS:['Kosodrevina',1488,'S'],PDE:['Predné Dereše',1646,'S'],SRD:['Srdiečko',1213,'S'],KRU:['Krupová',1084,'S'],LCK:['Lúčka',1391,'S'],ZDE:['Zadné Dereše',1470,'S'],DER:['Dereše',1970,'S']},
 lifts:[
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
],
 runs:[
['1','Petra Vlhová',2070,'m','N'],['1a','Vrcholová Chopok – Luková',1300,'m','N'],['1b','Vrcholová Chopok – Západ',500,'m','N'],['2','Ploštínska',1150,'m','N'],['2a','Májová Rovná hoľa – Priehyba',1115,'e','N'],['2b','Májová Priehyba – Koliesko',900,'e','N'],['5','Turistická Rovná hoľa – Záhradky',3800,'e','N'],['5a','Turistická Luková – Rovná hoľa',1300,'e','N'],['5b','Turistická Konský grúň – Luková',940,'e','N'],['6','Slalomák',1380,'d','N'],['7','Majstrovská',900,'d','N'],['7a','Otupné',890,'e','N'],['7b','Lutonského',1200,'e','N'],['8','Von Roll',960,'m','N'],['10','Chaletová',2700,'e','N'],['10a','Vrbická',850,'e','N'],['10b','Padák',570,'m','N'],['11','FIS Rovná hoľa – Záhradky',2400,'m','N'],['11a','FIS Konský grúň – Rovná hoľa',1540,'d','N'],['11b','Habarka',350,'e','N'],['12','Jelení grúň',1960,'m','N'],['12a','Zalomená',850,'e','N'],['13','Biela Púť',990,'e','N'],['13a','Happy End',200,'e','N'],['14','Lúčky',1000,'e','N'],['15','Rodinná',2000,'e','N'],
['31','Slnečná',450,'m','S'],['31a','Tréningová',720,'m','S'],['31b','Obzor',900,'d','S'],['32','Vyhliadková',1840,'d','S'],['33','Zjazdárska Predné Dereše – Krupová',2670,'m','S'],['33a','Zjazdárska Chopok – Predné Dereše',1820,'d','S'],['34','Panoráma Srdiečko – Krupová',1400,'e','S'],['34a','Panoráma Kosodrevina – Srdiečko',1200,'e','S'],['34b','Panoráma Predné Dereše – Kosodrevina',1200,'e','S'],['34c','Panoráma Chopok – Predné Dereše',3300,'e','S'],['35','Derešská',1100,'m','S'],['35a','Zadné Dereše',950,'m','S'],['36','Krupová',520,'m','S'],['36a','Hotelová',900,'e','S']
],
 desc:[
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
],
 walks:[['BIE','GRA',3],['GRA','BIE',3],['OTU','GRA',4],['GRA','OTU',4]]},
stuhleck:{
// Where to be when: + prefers high runs, - prefers low runs. Calm, firm snow up top in the morning; at midday the
// lower slopes; late afternoon back up, where the snow stays firm while the lower runs go soft.
alt:[[0,1.2],[630,1.2],[690,-0.8],[810,-0.8],[870,1],[1440,1]],
 nodes:{A_BOT:['Stuhleckbahn valley station',779,'N'],A_MID:['Stuhleckbahn middle station',905,'N'],A_TOP:['Stuhleckbahn top / Friedrichhütte',1313,'N'],D_TOP:['Weißenelf top (w11)',1639,'N'],SCH:['Schwaigerhütte',1460,'N'],C_BOT:['Steinbachalm',1358,'N'],C_TOP:['Stuhleck summit',1774,'N'],B_BOT:['Promibahn valley station',871,'N'],B_TOP:['Promibahn top',1380,'N'],F_BOT:['Schieferwiese bottom',900,'N'],F_TOP:['Schieferwiese top',1064,'N'],E_BOT:['Sonnenlift bottom',905,'N'],E_TOP:['Sonnenlift top',1066,'N'],G_BOT:['Familienlift bottom',830,'N'],G_TOP:['Familienlift top',904,'N']},
 lifts:[
  ['A','Stuhleckbahn','A_BOT','A_TOP',2733,'c',10,{down:1}],
  ['A·M','Stuhleckbahn from the middle station','A_MID','A_TOP',2000,'c',7.5,{sid:'A',down:1,hide:1}],
  ['A·V','Stuhleckbahn valley – middle station','A_BOT','A_MID',730,'c',2.5,{sid:'A',down:1,hide:1}],
  ['B','Promibahn','B_BOT','B_TOP',1721,'c',6.5],
  ['C','Steinbachalmbahn','C_BOT','C_TOP',1393,'c',5],
  ['D','Weißenelfbahn','A_TOP','D_TOP',1811,'c',6],
  ['E','Sonnenlift','E_BOT','E_TOP',603,'s',3.5],
  ['F','Schieferwiese I+II','F_BOT','F_TOP',639,'s',3.5],
  ['G','Familienlift','G_BOT','G_TOP',397,'s',2.5]],
 runs:[['1','Stuhleck-Abfahrt (w11 – Schwaigerhütte)',800,'e','N'],['1·L','Stuhleck-Abfahrt (Schwaigerhütte – Friedrichhütte)',1350,'e','N',{sid:'1',hide:1}],['1·B','Stuhleck-Abfahrt (link from Promibahn)',700,'e','N',{sid:'1',hide:1}],
  ['1a','Familienabfahrt',2050,'e','N'],['1b','Stuhleck-Abfahrt-Standard',800,'e','N'],['1bR','Stuhleck-Abfahrt-Standard (red section)',1350,'m','N'],['1c','Skiweg-Rodelbahn',5000,'e','N'],
  ['2','Schieferwiese',800,'e','N'],['3','FIS-Abfahrt-Kaltenbach',2350,'m','N'],['3a','Promi-Abfahrt',1550,'e','N'],['3b','Promi-Skiweg',950,'e','N'],['4','Sonnenlift',750,'m','N'],
  ['5','Familienlift-Abfahrt',450,'e','N'],['7','Skiweg Familienlift – Schieferwiese',500,'e','N'],['8','Verbindung Schieferwiese – Sonnenlift',300,'e','N'],['8·P','Verbindung Sonnenlift – Promibahn',500,'e','N',{sid:'8',hide:1}],
  ['9','Verbindung Promibahn – Familienlift',1300,'e','N'],['10','Ganzeben-Abfahrt',1100,'e','N'],['10a','Ganzeben-Abfahrt (to Steinbachalm)',1200,'e','N'],['11','Alm-Abfahrt',1600,'m','N'],['12','Weißenelf-Abfahrt',800,'e','N']],
 desc:[['D_TOP','SCH','1'],['SCH','A_TOP','1·L'],['SCH','A_TOP','1·L*0.2 12 1·B*0.3'],['B_TOP','A_TOP','1·B'],
  ['D_TOP','C_BOT','10a'],['C_TOP','D_TOP','10'],['C_TOP','C_BOT','11'],
  ['A_TOP','B_BOT','3'],['B_TOP','B_BOT','3a'],['B_TOP','B_BOT','3b 3a*0.4'],
  ['A_TOP','A_MID','1b 1bR'],['A_TOP','A_MID','1b 1a'],['A_TOP','A_BOT','1c'],
  ['F_TOP','F_BOT','2'],['E_TOP','E_BOT','4'],['F_TOP','B_BOT','8 8·P'],['E_TOP','B_BOT','8·P'],['F_TOP','A_MID','8 8·P*0.4 9'],['E_TOP','A_MID','8·P*0.4 9'],
  ['G_TOP','G_BOT','5'],['G_TOP','F_BOT','7']],
 walks:[['A_MID','F_BOT',3],['F_BOT','A_MID',3],['A_MID','E_BOT',4],['E_BOT','A_MID',4],['A_MID','G_BOT',4],['G_BOT','A_MID',5],['F_BOT','E_BOT',5],['E_BOT','F_BOT',5]]
}
};
let NODES,LIFTS,RUNS,RUN,DESC,WALKS,RESORT='jasna';
let ALT;
function useResort(id){const R=RESORT_DATA[id]||RESORT_DATA.jasna;RESORT=RESORT_DATA[id]?id:'jasna';NODES=R.nodes;
  // Jasná: fresh snow up top in the morning, no preference after early afternoon
  ALT=R.alt||[[0,1.2],[570,1.2],[780,0],[1440,0]];
  LIFTS=R.lifts.map(a=>Object.assign({id:a[0],name:a[1],from:a[2],to:a[3],len:a[4],k:a[5],ride:a[6]},a[7]||{}));
  RUNS=R.runs.map(a=>Object.assign({id:a[0],name:a[1],len:a[2],d:a[3],side:a[4]},a[5]||{}));
  RUN=Object.fromEntries(RUNS.map(r=>[r.id,r]));
  DESC=R.desc.map(([from,to,s])=>{const parts=s.split(' ').map(x=>{const [id,f]=x.split('*');return {id,f:f?+f:1,len:RUN[id].len}});return {from,to,parts,len:parts.reduce((a,p)=>a+p.f*p.len,0)}});
  WALKS=R.walks;return RESORT}
useResort('jasna');
const sideOf=(a,b)=>NODES[a][2]==='X'?NODES[b][2]:NODES[a][2];
const tm=s=>{const [h,m]=String(s).split(':').map(Number);return h*60+(m||0)};
const hm=t=>{t=Math.round(t);return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')};

// Priority profiles (the app's "Priority" setting sends lw 0.3 / 0.8 / 2):
//  most: the most distinct km first, then the most km in total; time on lifts doesn't matter
//  few:  the least time on lifts and long, continuous descents; repeating a good long run is fine
//  bal:  in between
// decay: how much each further repeat of the same run is worth (1 = no decay)
const PROFILES={most:{rep:0.5,lw:0,long:0,decay:0.6},bal:{rep:0.6,lw:1,long:0.5,decay:0.9},few:{rep:0.85,lw:3,long:1.2,decay:1}};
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
  for(const l of lifts){const m=cfg.queue+l.ride;add(l.from,{k:'up',l,to:l.to,min:m,lift:m});if(l.k==='g'||l.k==='f'||l.down)add(l.to,{k:'down',l,to:l.from,min:m,lift:m})}
  for(const d of descs)add(d.from,{k:'ski',d,to:d.to,min:1+d.len/mps});
  for(const w of WALKS)add(w[0],{k:'walk',to:w[1],min:w[2]});
  const can=(a,t)=>a.k==='up'||a.k==='down'?(t>=open&&t+cfg.queue<=close):true;
  const memo=new Map();
  // Morning: high runs first, while the snow is best and the upper mountain is quiet (fades out by 13:00).
  const els=Object.values(NODES).map(x=>x[1]),eMin=Math.min(...els),eMax=Math.max(...els);
  const hi=d=>(NODES[d.from][1]-eMin)/Math.max(1,eMax-eMin);
  // Warm-up: for the first cfg.warm minutes of the day, easy runs only count; no rush to the top yet.
  const day0=cfg.dayStart??Math.max(cfg.t0,open),warmEnd=day0+(cfg.warm??0);
  const warm=t=>t<warmEnd;
  const altW=t=>{for(let i=1;i<ALT.length;i++)if(t<=ALT[i][0]){const [a,wa]=ALT[i-1],[b,wb]=ALT[i];return wa+(wb-wa)*(t-a)/((b-a)||1)}return ALT[ALT.length-1][1]};
  const altB=(d,t)=>{if(warm(t))return 1;const w=altW(t)*(cfg.high??1);return w>=0?1+w*hi(d):1-w*(1-hi(d))};
  const easyW=(id,t)=>!warm(t)||RUN[id].d==='e'?1:0.1;
  // Crowds: valley lifts queue longest while people arrive (09:15-11:45); counted as extra minutes when choosing.
  const lowLift=l=>(NODES[l.from][1]-eMin)<0.25*(eMax-eMin);
  const crowd=(a,t)=>a.lift&&lowLift(a.l)&&t>=555&&t<=705?(cfg.crowd??4):0;
  const fav=new Set(cfg.fav||[]);
  function dij(n0,t0,goal){
    const arr={[n0]:t0},prev={},done=new Set();
    for(;;){let n=null,bt=Infinity;for(const k in arr)if(!done.has(k)&&arr[k]<bt){bt=arr[k];n=k}
      if(n===null||n===goal)return {arr,prev,hit:n};
      done.add(n);
      for(const a of E[n]||[]){if(!can(a,bt))continue;const nt=bt+a.min;if(arr[a.to]===undefined||nt<arr[a.to]){arr[a.to]=nt;prev[a.to]={a,from:n,t:bt}}}}
  }
  const pathTo=(D0,n0,n)=>{const path=[];let c=n;while(c!==n0){path.unshift(D0.prev[c]);c=D0.prev[c].from}return path};
  function route(n0,t0){const D0=dij(n0,t0,base);if(D0.hit!==base)return {t:Infinity,path:[]};return {t:D0.arr[base],path:pathTo(D0,n0,base)}}
  // rounded up to the next half minute, so a cached answer is never more optimistic than the real one
  const back=(n,t)=>{const h=Math.ceil(t*2),k=n+'|'+h;if(!memo.has(k))memo.set(k,route(n,h/2).t);return memo.get(k)};
  // mode 'new': only metres not skied yet count. mode 'fav': repeats, favourites first.
  function search(n0,t0,cov0,cnt0,mode){
    let best=null;
    const rec=(n,t,seq,val,rep,lm,cov,cnt)=>{
      if(seq.length>=cfg.depth)return;
      const last=seq[seq.length-1];
      for(const a of E[n]||[]){
        if(!can(a,t))continue;
        if(last&&last.a.l&&a.l===last.a.l)continue;
        if(last&&last.a.k==='walk'&&a.k==='walk')continue;
        const nt=t+a.min;if(nt>end)continue;
        let v=val,r=rep,c=cov,k=cnt;
        if(a.k==='ski'){c=Object.assign({},cov);k=Object.assign({},cnt);
          const lb=1+PR.long*Math.min(1,a.d.len/2000),ab=altB(a.d,t);
          for(const p of a.d.parts){const o=c[p.id]||0,f=Math.max(o,p.f);v+=(f-o)*p.len*lb*ab*easyW(p.id,t);
            const w=fav.size?(fav.has(p.id)?1:0.15):Math.pow(PR.decay,k[p.id]||0);
            r+=p.f*p.len*lb*w*ab;c[p.id]=f;k[p.id]=(k[p.id]||0)+p.f}}
        const s2=seq.concat([{a,t}]),lm2=lm+(a.lift||0)+crowd(a,t);
        if(a.k==='ski'&&back(a.to,nt)<=end){const value=mode==='new'?v:r;const sc=value/((nt-t0)+PR.lw*lm2+(lm2-lm-(a.lift||0)));if(value>0&&(!best||sc>best.sc))best={sc,seq:s2,cov:c,cnt:k,t:nt,n:a.to}}
        rec(a.to,nt,s2,v,r,lm2,c,k);
      }
    };
    rec(n0,t0,[],0,0,0,cov0,cnt0);return best;
  }
  // Nothing new within a few moves: travel to the best unskied descent further away.
  function goFar(n0,t0,cov0,cnt0){
    const D0=dij(n0,t0);let best=null;
    for(const d of descs){const ta=D0.arr[d.from];if(ta===undefined)continue;const ski=E[d.from].find(a=>a.d===d);if(!ski||!can(ski,ta))continue;
      const nt=ta+ski.min;if(nt>end||back(d.to,nt)>end)continue;
      let nw=0;for(const p of d.parts)nw+=Math.max(0,p.f-(cov0[p.id]||0))*p.len;if(nw<50)continue;
      const sc=nw*altB(d,ta)/(nt-t0);if(!best||sc>best.sc)best={sc,d,ski,ta,nt}}
    if(!best)return null;
    const seq=pathTo(D0,n0,best.d.from).map(p=>({a:p.a,t:p.t}));seq.push({a:best.ski,t:best.ta});
    const c=Object.assign({},cov0),k=Object.assign({},cnt0);for(const x of seq)if(x.a.k==='ski')for(const p of x.a.d.parts){c[p.id]=Math.max(c[p.id]||0,p.f);k[p.id]=(k[p.id]||0)+p.f}
    return {seq,cov:c,cnt:k,t:best.nt,n:best.d.to};
  }
  let n=cfg.from||base,t=Math.max(cfg.t0,open),cov=Object.assign({},cfg.cov0||{});const seq=[];let cnt={};for(const id in cov)cnt[id]=cov[id];
  // The skier's own opening runs, in order: go and ski each one that is open and not skied yet.
  // An entry may carry a deadline, "11@10:40": start that run by then, dropping earlier openers if needed.
  const BY={};const firstQ=(cfg.first||[]).map(x=>{const [id,by]=String(x).split('@');if(by)BY[id]=tm(by);return id}).filter(id=>descs.some(d=>d.parts.some(p=>p.id===id)));
  const startOf=(D0,id)=>{let m=Infinity;for(const d of descs)if(d.parts.some(p=>p.id===id)&&D0.arr[d.from]!==undefined)m=Math.min(m,D0.arr[d.from]);return m};
  function goFirst(n0,t0,cov0,cnt0){
    while(firstQ.length&&(cov0[firstQ[0]]||0)>=0.9)firstQ.shift();
    if(!firstQ.length)return null;
    // the next run with a deadline: if doing firstQ[0] first would miss it, skip firstQ[0] (it can come after)
    const k=firstQ.findIndex(id=>BY[id]!==undefined&&(cov0[id]||0)<0.9);
    if(k>0){const head=firstQ.shift();const b=goFirst1(n0,t0,cov0,cnt0,head);
      const late=!b||startOf(dij(b.n,b.t),firstQ[k-1])>BY[firstQ[k-1]];
      if(!late)return b;if(!b&&!firstQ.length)return null;
      // put it back after the deadline run
      firstQ.splice(k,0,head);return goFirst(n0,t0,cov0,cnt0)}
    return goFirst1(n0,t0,cov0,cnt0,firstQ.shift())||goFirst(n0,t0,cov0,cnt0);
  }
  function goFirst1(n0,t0,cov0,cnt0,id){
    const D0=dij(n0,t0);let best=null;
    for(const d of descs){const p=d.parts.find(x=>x.id===id);if(!p)continue;const ta=D0.arr[d.from];if(ta===undefined)continue;
      const ski=E[d.from].find(a=>a.d===d);if(!ski||!can(ski,ta))continue;const nt=ta+ski.min;if(nt>end||back(d.to,nt)>end)continue;
      // the most of the wanted run, then the next wanted runs on the way, then the quickest
      const nx=firstQ;const sc=p.f*1000+d.parts.filter(x=>nx.includes(x.id)).length*100-nt;if(!best||sc>best.sc)best={sc,d,ski,ta,nt}}
    if(!best)return null;
    const seq=pathTo(D0,n0,best.d.from).map(p=>({a:p.a,t:p.t}));seq.push({a:best.ski,t:best.ta});
    const c=Object.assign({},cov0),k=Object.assign({},cnt0);for(const x of seq)if(x.a.k==='ski')for(const p of x.a.d.parts){c[p.id]=Math.max(c[p.id]||0,p.f);k[p.id]=(k[p.id]||0)+p.f}
    return {seq,cov:c,cnt:k,t:best.nt,n:best.d.to};
  }
  let phase=cfg.phase||'new',switchAt=null;const hist=[{n,t,len:0}];
  for(let i=0;i<(cfg.routeOnly?0:300);i++){let b=null;
    if(cfg.firstOnly){b=goFirst(n,t,cov,cnt);if(!b)break}
    else if(phase==='new'){b=goFirst(n,t,cov,cnt)||search(n,t,cov,cnt,'new')||goFar(n,t,cov,cnt);if(!b){phase='fav';switchAt=t;
      // out of time before the next stop is not the same as having skied everything
      const R0=new Set([n]),Q0=[n];while(Q0.length){const x=Q0.shift();for(const e of E[x]||[])if(!R0.has(e.to)){R0.add(e.to);Q0.push(e.to)}}
      if(descs.some(d=>R0.has(d.from)&&d.parts.reduce((m,p)=>m+Math.max(0,p.f-(cov[p.id]||0))*p.len,0)>=50))phase='fill'}}
    if(phase==='fav'||phase==='fill')b=search(n,t,cov,cnt,'fav');
    if(!b)break;for(const x of b.seq)x.ph=phase;seq.push(...b.seq);cov=b.cov;cnt=b.cnt;n=b.n;t=b.t;hist.push({n,t,len:seq.length})}
  // Finale: the last lift of the day should take you as high as possible, then ski down to the car.
  if(cfg.endHigh&&!cfg.routeOnly){let fin=null;
    const states=hist.concat(seq.map((x,i)=>({n:x.a.to,t:x.t+x.a.min,len:i+1})));
    for(const h of states){if(h.t<close-150||!h.n)continue;const D0=dij(h.n,h.t);
      for(const x in D0.arr){const ta=D0.arr[x];if(ta>close+5||!D0.prev[x]||D0.prev[x].a.k!=='up')continue;if(back(x,ta)>end)continue;
        const el=NODES[x][1],rt=back(x,ta),sc=el+4*Math.min(rt,end);// 4 m of height ≈ 1 min more on the mountain
        if(!fin||sc>fin.sc)fin={el,ta,h,x,D0,sc}}}
    const keep=NODES[n][1]+4*Math.min(back(n,t),end);if(fin&&fin.sc>keep){seq.length=fin.h.len;n=fin.h.n;t=fin.h.t;
      for(const p of pathTo(fin.D0,n,fin.x))seq.push({a:p.a,t:p.t,ph:'last'});n=fin.x;t=fin.ta}}
  const r=cfg.firstOnly?{t:back(n,t),path:[]}:route(n,t);if(r.t<Infinity)for(const p of r.path)seq.push({a:p.a,t:p.t});
  // replay for stats
  const c2=Object.assign({},cfg.cov0||{});let uniq=0,tot=0,liftMin=0,skiMin=0;
  const steps=seq.map(s=>{const a=s.a;let nw=0,all=0;
    if(a.k==='ski'){for(const p of a.d.parts){const o=c2[p.id]||0,f=Math.max(o,p.f);nw+=(f-o)*p.len;all+=p.f*p.len;c2[p.id]=f}uniq+=nw;tot+=all;skiMin+=a.min}
    if(a.lift)liftMin+=a.min;
    return {t:s.t,end:s.t+a.min,a,nw,all,ph:s.ph||'home',from:a.k==='down'?a.l.to:(a.k==='up'?a.l.from:(a.d?a.d.from:null))}});
  const reach=new Set([cfg.from||base]),qq=[cfg.from||base];while(qq.length){const x=qq.shift();for(const a of E[x]||[])if(!reach.has(a.to)){reach.add(a.to);qq.push(a.to)}}
  const avail=new Set();for(const d of descs)if(reach.has(d.from))for(const p of d.parts)avail.add(p.id);
  const availM=[...avail].reduce((s,id)=>s+RUN[id].len,0);
  const covered=Object.keys(c2).filter(id=>c2[id]>=0.99);
  return {E,steps,uniq,tot,liftMin,skiMin,start:Math.max(cfg.t0,open),finish:seq.length?steps[steps.length-1].end:null,home:r.t<Infinity,availM,avail:[...avail],cov:c2,base,ends:n,phase,switchAt};
}
/* ENGINE END */
if(typeof module!=='undefined')module.exports={plan,useResort,RESORT_DATA,PROFILES,hm,tm,get NODES(){return NODES},get LIFTS(){return LIFTS},get RUNS(){return RUNS},get DESC(){return DESC},get WALKS(){return WALKS},get RESORT(){return RESORT}};
