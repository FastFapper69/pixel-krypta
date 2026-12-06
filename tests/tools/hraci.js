// Hráči-boti s povahami (08z). Každý hraje jinak: reakční doba, kolik varování přehlédne, jak drží odstup,
// jak moc honí krystaly, kdy zpanikaří, jak vybírá karty, kolik staví věží a jak trefí rytmus rituálu.
// Účty odpovídají postupu skutečného hráče na vstupu do kapitoly (UCTY) a po grindu Nočních můr (+grind).
//
// node hraci.js vse [běhů] [povahy] [hrdinové]   -> všechny mapy, účet podle kapitoly (FAZE=vstup|grind, finále bere účet „fin“)
// node hraci.js mapy:doly,zima [běhů] …          -> vybrané mapy
// node hraci.js zed [běhů=2] [povahy=all]        -> všechny kapitoly: první mapa a finále, účet při vstupu a po grindu, verdikt „zeď“
// node hraci.js kapitola:c5 [běhů=3] [povahy]    -> jedna kapitola (všech 5 map), vstup i grind
// node hraci.js mapa:paluba[:vstup|grind] [běhů=4] [povahy] [hrdinové]
// UCET=2 node hraci.js mapa:zima:vstup …  -> všechny mapy se stejným účtem (index kapitoly), na srovnání obtížnosti map
// Povahy: novacek, opatrny, agresor, sberatel, stavitel, fuzak, expert (čárkou). Výstup: tabulka + hraci-results.json.
// Simulace, ne skutečný hráč: neřekne, jestli je to zábavné nebo čitelné. Ukáže balanc, zdi a mechaniky, které jdou obejít.
const {chromium}=require('playwright'),fs=require('fs');
const [SC='zed',NARG,PARG,HARG]=process.argv.slice(2);
const POVAHY={
 novacek:{name:'Nováček',hero:'knight',react:.45,aware:.45,keep:1,approach:.3,greed:.8,gemR:70,panic:.25,cards:'chaos',ritual:['g','m','g','m','m'],towers:1,jitter:.35},
 opatrny:{name:'Opatrný',hero:'archer',react:.25,aware:.85,keep:1.6,approach:.1,greed:.5,gemR:50,panic:.5,cards:'safe',ritual:['g','p','g','g','m'],towers:2,jitter:.1},
 agresor:{name:'Agresor',hero:'mage',react:.2,aware:.6,keep:.55,approach:1,greed:.4,gemR:60,panic:.15,cards:'dmg',ritual:['p','g','p','g','m'],towers:1,jitter:.12},
 sberatel:{name:'Sběratel',hero:'bard',react:.25,aware:.7,keep:.9,approach:.3,greed:2,gemR:140,panic:.3,cards:'greed',ritual:['g','p','g','m','g'],towers:2,jitter:.12},
 stavitel:{name:'Stavitel',hero:'builder',react:.25,aware:.75,keep:1.1,approach:.2,greed:.8,gemR:80,panic:.35,cards:'std',ritual:['g','p','g','m','g'],towers:6,upgrade:1,jitter:.12},
 fuzak:{name:'Fúzní lovec',hero:'mage',react:.22,aware:.75,keep:1,approach:.4,greed:.8,gemR:80,panic:.3,cards:'fuse',ritual:['p','p','g','p','g'],towers:2,jitter:.1},
 expert:{name:'Expert',hero:'bard',react:.12,aware:.97,keep:1,approach:.5,greed:1,gemR:100,panic:.35,cards:'expert',ritual:['p','p','p','p','g'],towers:3,upgrade:1,jitter:.05}};
// POVX='{"opatrny_std":{"base":"opatrny","cards":"std"}}' = varianty povah pro rozklad (base = z které povahy vyjít)
if(process.env.POVX){const X=JSON.parse(process.env.POVX);for(const k in X){const o=X[k];POVAHY[k]=Object.assign({},POVAHY[o.base||k]||{},o,{name:o.name||k});}}
// účty hráče podle kapitoly a fáze (vstup / finále / grind) jsou v ucty.js (11h: i talenty, runy, Souhvězdí a odemčené funkce –
// dřív měli boti vypnuté fúze, talenty i mazlíčky, protože save.feat byl prázdný)
const UC=require('./ucty');
(async()=>{
const b=await chromium.launch();const errs=[];
const pages=[];for(let i=0;i<2;i++){const c=await b.newContext({viewport:{width:390,height:800},hasTouch:true,isMobile:true});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+__dirname+'/'+(process.env.F||'off.html'));await p.waitForTimeout(500);
  await p.evaluate(T=>{const K=window.__krypta;K.save.sound=false;K.save.music=false;K.save.tut=1;
    // TIER='{"mapa":[hpm,dmm,spx,speedMul,bhm]}' = zkušební obtížnost bez úpravy game.js (krivka.js ladit)
    if(T){const M=K._ev('MAPS'),O=JSON.parse(T);for(const id in O){const [h,d,x,v,bh]=O[id];if(h!=null)M[id].hpm=h;if(d!=null)M[id].dmm=d;if(x!=null)M[id].spx=x;if(v!=null)M[id].speedMul=v;if(bh!=null)M[id].bhm=bh;}}},process.env.TIER||'');pages.push(p);}
const chs=await pages[0].evaluate(()=>window.__krypta._ev('JSON.stringify(CHAPTERS.map(c=>({id:c.id,i:c.i,name:c.name,maps:c.maps})))')).then(JSON.parse);
const pov=(PARG&&PARG!=='all'?PARG.split(','):Object.keys(POVAHY));
// jobs
const jobs=[];const N=+(NARG||(SC==='zed'?2:SC.startsWith('kapitola')?3:4));
const add=(map,ci,acc,o)=>{for(const k of pov)for(let i=0;i<N;i++){const heroes=HARG?HARG.split(','):[POVAHY[k].hero];const hero=heroes[i%heroes.length];
  jobs.push({map,ci,acc,pov:k,hero,seed:1000+i*7919+map.length*131+k.length*17+(acc==='grind'?55:0),...(o||{})});}};
if(SC==='zed'){for(const C of chs)for(const m of [C.maps[0],C.maps[4]])for(const acc of ['vstup','grind'])add(m,C.i,acc);}
else if(SC==='vse'){for(const C of chs)for(const m of C.maps)add(m,C.i,process.env.FAZE||'vstup');}
else if(SC.startsWith('mapy:')){for(const m of SC.slice(5).split(',')){const C=chs.find(c=>c.maps.includes(m));add(m,C.i,process.env.FAZE||'vstup');}}
else if(SC.startsWith('kapitola:')){const C=chs.find(c=>c.id===SC.split(':')[1]);for(const m of C.maps)for(const acc of ['vstup','grind'])add(m,C.i,acc);}
else if(SC.startsWith('mapa:')){const [,m,acc]=SC.split(':');const C=chs.find(c=>c.maps.includes(m));for(const a of acc?[acc]:['vstup','grind'])add(m,C.i,a);}
else{console.log('Neznámý scénář. Viz hlavička souboru.');process.exit(1);}
console.log(jobs.length+' běhů, '+pov.map(k=>POVAHY[k].name).join(', '));
const t0=Date.now(),rows=[];let done=0;
async function runOne(p,J){const P=POVAHY[J.pov],isFin=chs[J.ci].maps[4]===J.map,uci=process.env.UCET!=null?+process.env.UCET:J.ci,A=UC.ucet(uci,J.acc==='grind'?'grind':'vstup',process.env.UCET==null?chs[J.ci].maps.indexOf(J.map):0); // UCET=n: stejný účet pro všechny mapy (srovnání map)
  await p.evaluate(UC.setup,[A,J.hero,J.seed]);
  await p.evaluate(([J,A,P])=>{const K=window.__krypta,E=K._ev,S=K.save,h=J.hero;
    K.startRun(h,J.map,{});const R=K.run;R.tut=null;
    window.__hb={P,last:-9,f:{x:0,y:0},seen:new WeakMap(),names:null,trapS:E('TRAP_S'),fus:E('JSON.stringify(FUSIONS)')};},[J,A,P]);
  for(let guard=0;guard<600;guard++){
    const st=await p.evaluate(()=>{const K=window.__krypta,E=K._ev,DT=1/40,H=window.__hb,P=H.P;
      const seen=o=>{let v=H.seen.get(o);if(v===undefined){v=Math.random()<P.aware;H.seen.set(o,v);}return v;};
      for(let n=0;n<40*20;n++){const R=K.run;if(!R||R.over)return 'over';
        if(K.state==='levelup'){pickCard(K,R,P,H);continue;}
        if(K.state==='fuse'&&K.FZ&&!K.FZ.done){const seq=P.ritual.slice();for(let i=seq.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[seq[i],seq[j]]=[seq[j],seq[i]];}K.FZ.res=seq.slice(0,4);K.finishFuse();K.afterOption();continue;}
        if(K.state!=='play')return K.state;
        if(R.t-H.last>=P.react*(.7+Math.random()*.6)){H.last=R.t;H.f=decide(K,E,R,P,H,seen);}
        K.force=H.f;
        if(R.t>R.map.dur+400){K.finish(false);return 'over';}
        if(n%40===0)towers(K,R,P);
        if(H.t1==null&&R.towers.length)H.t1=R.t;if(H.c90==null&&R.t>=90)H.c90=R.coins; // 11z2: kdy padne první věž, zlato v 1:30
        if(n%40===0&&R.p.dvx!==undefined){const v=Math.hypot(R.p.dvx,R.p.dvy);H.akN=(H.akN||0)+1;H.akS=(H.akS||0)+v;let nd=1e9;for(const e of R.enemies)if(!e.dead){const d=Math.hypot(e.x-R.p.x,e.y-R.p.y);if(d<nd)nd=d;}H.ndS=(H.ndS||0)+Math.min(nd,300);}
        K.step(DT);}
      return 'run';
      function decide(K,E,R,P,H,seen){const p=R.p,map=R.map,low=p.hp<p.max*P.panic,keepM=P.keep*(low?1.6:1),appr=low?0:P.approach;let fx=0,fy=0;
        const away=(x,y,r,w)=>{const dx=p.x-x,dy=p.y-y,d=Math.hypot(dx,dy)+.01;if(d<r){const k=(r-d)/r*w;fx+=dx/d*k;fy+=dy/d*k;}};
        let near=null,nd=1e9;
        for(const e of R.enemies){if(e.dead||e.bur)continue;const d=Math.hypot(p.x-e.x,p.y-e.y);if(d<nd){nd=d;near=e;}away(e.x,e.y,((e.boss?52:e.elite?34:20)+e.r)*keepM,e.boss?4:e.elite?2.5:1.6);}
        if(near&&nd>40*keepM){fx-=(p.x-near.x)/nd*appr;fy-=(p.y-near.y)/nd*appr;}
        for(const s of R.eshots)away(s.x,s.y,30,2.5*Math.min(1,P.aware+.2));
        // known map dangers (the more aware, the more of them are noticed)
        for(const pl of R.built.pools||[])if(seen(pl))away(pl.x,pl.y,pl.r+14,3);
        for(const c of R.carts||[])if(seen(c))away(c.x,c.y,45,4);
        if(R.built.vc&&seen(R.built.vc))away(R.built.vc.x,R.built.vc.y,170,3);
        for(const q of R.tent||[]){if(q.hit||p.x<q.xa||p.x>q.xb||!seen(q))continue;const dy=p.y-q.y;if(Math.abs(dy)<q.w+10)fy+=(dy>=0?1:-1)*3;}
        for(const q of R.holes||[])if(seen(q))away(q.x,q.y,q.r+12,3);
        for(const q of R.kst||[])if(!q.hit&&seen(q))away(q.x,q.y,q.r+10,4);
        for(const q of R.erupt||[])if(q.t>0&&seen(q))away(q.x,q.y,(q.r||30)+10,4);
        for(const q of R.aval||[]){if(q.hit||!seen(q))continue;const dy=p.y-q.y;if(Math.abs(dy)<q.h+10)fy+=(dy>=0?1:-1)*3.5;}
        if(R.kp&&(R.kpOn||!((map.kit&&map.kit.mech)||[]).some(m=>m.id==='pull'&&m.ph2))&&seen(R.kp))away(R.kp.x,R.kp.y,90,3);
        // chapter VII: opening rifts (warning circle), the echo of your own path
        for(const q of (R.kr&&R.kr.L)||[])if(!q.op&&seen(q))away(q.x,q.y,32,3.5);
        if(R.ke&&Math.random()<P.aware+.3)for(const q of R.ke.E||[])if(q)away(q.x,q.y,34,2.5);
        if(R.ksh&&Math.random()<P.aware+.3){const C=map.size/2,dx=C-p.x,dy=C-p.y,d=Math.hypot(dx,dy)||1,lim=(R.ksh.next&&R.ksh.warn>0?Math.min(R.ksh.next,R.ksh.r):R.ksh.r)-36;if(d>lim){const k=Math.min(4,1.5+(d-lim)/20);fx+=dx/d*k;fy+=dy/d*k;}} // 11r: the void eats the edge → stay inside the ring
        if(R.kg&&R.kg.S){for(const q of R.kg.S)if(seen(q))away(q.x,q.y,26,3);for(const q of R.kg.B)away(q.x,q.y,q.r+6,1.5);} // 11k: seeds and thorn bushes
        if(R.kz&&R.t>10&&Math.random()<P.aware+.4)away(R.kz.x,R.kz.y,(R.kz.big>0?100:60)+12,2.5); // 11n: the sun's gaze
        if(R.kpr)for(const q of R.kpr.L)if(!q.hit&&seen(q)){if(q.v)away(q.c,p.y,q.w/2+10,3);else away(p.x,q.c,q.w/2+10,3);} // 11n: press lanes
        // 13f chapters XIV–XV: roots (segments), armed red mushrooms, steam vents
        if(R.kro)for(const q of R.kro.L){if(!seen(q))continue;const vx=q.x2-q.x1,vy=q.y2-q.y1,l2=vx*vx+vy*vy||1,t=Math.max(0,Math.min(1,((p.x-q.x1)*vx+(p.y-q.y1)*vy)/l2));away(q.x1+vx*t,q.y1+vy*t,24,4);}
        if(R.ksr)for(const q of R.ksr.L)if(q.arm>0&&q.k==='r'&&seen(q))away(q.x,q.y,46,3);
        if(R.kst2)for(const q of R.kst2.L)if(seen(q))away(q.x,q.y,24,3);
        if(R.kdp)for(const q of R.kdp.mk)if(seen(q))away(q.x,q.y,q.r+10,4); // 13h chapter XVII: boss danger circles
        if(R.klib){for(const q of R.klib.mk)if(seen(q))away(q.x,q.y,q.r+10,4);for(const q of R.klib.ln){if(Math.random()>P.aware+.3)continue;const vx=q.x2-q.x1,vy=q.y2-q.y1,l2=vx*vx+vy*vy||1,t=Math.max(0,Math.min(1,((p.x-q.x1)*vx+(p.y-q.y1)*vy)/l2));away(q.x1+vx*t,q.y1+vy*t,q.w/2+12,4);}} // 13h chapter XVIII: ink circles and written lines
        // 13h chapter XIX: flesh circles and zap lines (like XVIII), keep clear of white cells (they swallow you), and when antibodies chew a tower walk over to defend it
        if(R.kfl){for(const q of R.kfl.mk)if(seen(q))away(q.x,q.y,q.r+10,4);for(const q of R.kfl.ln){if(Math.random()>P.aware+.3)continue;const vx=q.x2-q.x1,vy=q.y2-q.y1,l2=vx*vx+vy*vy||1,t=Math.max(0,Math.min(1,((p.x-q.x1)*vx+(p.y-q.y1)*vy)/l2));away(q.x1+vx*t,q.y1+vy*t,q.w/2+12,4);}
        if(R.kgilt){for(const q of R.kgilt.mk)if(seen(q))away(q.x,q.y,q.r+10,4);for(const q of R.kgilt.dr)if(seen(q))away(q.x,q.y,34,2);for(const q of R.kgilt.ln){if(Math.random()>P.aware+.3)continue;const vx=q.x2-q.x1,vy=q.y2-q.y1,l2=vx*vx+vy*vy||1,t=Math.max(0,Math.min(1,((p.x-q.x1)*vx+(p.y-q.y1)*vy)/l2));away(q.x1+vx*t,q.y1+vy*t,q.w/2+12,4);}} // 13g XX: golden circles, gaze lines and dreams
          if(Math.random()<P.aware+.2)for(const e of R.enemies)if(e.id==='whitecell'&&!e.dead&&Math.abs(e.x-p.x)<60&&Math.abs(e.y-p.y)<60)away(e.x,e.y,e.r+22,2.5);}
        H.anti=null;if(R.kanti&&R.towers.length&&!low&&Math.random()<P.aware+.3){let bt=null,bn=1;for(const t of R.towers){if(t.dead)continue;let n=0;for(const e of R.enemies)if(e.id==='antibody'&&!e.dead&&Math.abs(e.x-t.x)<90&&Math.abs(e.y-t.y)<90)n++;if(n>bn){bn=n;bt=t;}}if(bt&&Math.hypot(bt.x-p.x,bt.y-p.y)>50)H.anti={x:bt.x,y:bt.y+30};}
        // 13g chapter XVI: storm charge – avoid boss bolt circles; with a near-full charge head for a lightning rod (into enemies it discharges by itself within 64 px)
        if(R.kcharge){const Q=R.kcharge;for(const q of Q.bz)if(seen(q))away(q.x,q.y,q.r+10,4);
          if(Q.v>=.75&&Math.random()<P.aware+.3){let bd=1e9,gt=null;for(const q of Q.rods){const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<bd){bd=d;gt=q;}}for(const t of R.towers)if(t.k==='lrod'){const d=Math.hypot(t.x-p.x,t.y-p.y);if(d<bd){bd=d;gt=t;}}
            H.chg=gt&&bd<220&&!low?{x:gt.x,y:gt.y}:null;}else H.chg=null;}
        if(R.kcl)for(const q of R.kcl.L)if(seen(q))away(q.x+q.s/2,q.y+q.s/2,q.s*.8,q.open?3:3.5); // 11p: crumbling stairs (cracked and fallen tiles)
        if(R.kan)for(const q of R.kan.L){if(q.hit||!seen(q))continue;for(let cy=q.gy;cy<q.gy+q.h;cy++)for(let cx=q.gx;cx<q.gx+q.w;cx++){const on=q.pat===0?((cx+cy)&1)===0:q.pat===1?((cx+cy)&1)===1:q.pat===2?(cy&1)===0:(cx&1)===1;if(on)away(cx*44+22,cy*44+22,34,2.2);}} // 11p: the anvil's chessboard
        // chapter VI: telescope beams, the void between islands (unless the bridges shine), lines between wolves
        if(R.kb&&R.t>12&&Math.random()<P.aware+.3){const C=map.size/2,o=(map.kit.mech.find(m=>m.id==='beam')||{}),n=o.n||2;for(let k=0;k<n;k++){const an=R.kb.a+k*6.283/n,cs=Math.cos(an),sn=Math.sin(an),dx=p.x-C,dy=p.y-C,pr=dx*cs+dy*sn,pp=-dx*sn+dy*cs;
          if(pr>10&&pr<(o.len||520)&&Math.abs(pp)<30){const s2=pp>=0?1:-1;fx+=-sn*s2*4;fy+=cs*s2*4;}}}
        if(R.built.zone&&R.kg&&!R.kg.on&&Math.random()<P.aware+.4){const Z=R.built.zone,sz=map.size,at=(x,y)=>Z[Math.max(0,Math.min(sz-1,y|0))*sz+Math.max(0,Math.min(sz-1,x|0))];
          for(let k=0;k<8;k++){const a=k/8*6.283,x=p.x+Math.cos(a)*22,y=p.y+Math.sin(a)*22;if(at(x,y))away(x,y,26,3);}}
        for(const [a,b] of R.kl||[]){const vx=b.x-a.x,vy=b.y-a.y,L2=vx*vx+vy*vy||1,t=Math.max(0,Math.min(1,((p.x-a.x)*vx+(p.y-a.y)*vy)/L2));away(a.x+vx*t,a.y+vy*t,18,3);}
        for(const f of R.fx)if((f.k==='magma'||f.k==='venom')&&seen(f))away(f.x,f.y,(f.r||14)+10,3);
        if(R.built.traps&&(E('M.step')%16)>=11)for(const t of R.built.traps)if(seen(t))away(t.x,t.y,H.trapS*1.6+8,3);
        let goal=null;
        if(R.kcharge&&H.chg)goal={x:H.chg.x,y:H.chg.y,sh:1};
        if(!goal&&R.boss&&R.boss.id==='sleeper'&&!low&&R.sleeperSt&&R.sleeperSt.ph!==2){const B=R.boss,d=Math.hypot(p.x-B.x,p.y-B.y)||1;if(d>100)goal={x:B.x+(p.x-B.x)/d*85,y:B.y+(p.y-B.y)/d*85,sh:1};} // 13g XX: the Sleeper hangs still (and drifts slowly in the lullaby) – stay in range
        if(!goal&&R.boss&&R.boss.id==='heartboss'&&!low){const B=R.boss,d=Math.hypot(p.x-B.x,p.y-B.y)||1;if(d>95)goal={x:B.x+(p.x-B.x)/d*80,y:B.y+(p.y-B.y)/d*80,sh:1};} // 13h XIX: the heart stands still – walk into weapon range instead of kiting forever
        if(!goal&&H.anti)goal={x:H.anti.x,y:H.anti.y};
        if(!goal&&R.kbr&&R.t>5){const Q=R.kbr;if(Q.v<.3+.35*P.aware){let bd=1e9,gt=null;for(const v of Q.L)if(v.on||v.nx){const d=Math.hypot(v.x-p.x,v.y-p.y)+(v.on?0:60);if(d<bd){bd=d;gt=v;}}if(gt&&Math.hypot(gt.x-p.x,gt.y-p.y)>24)goal={x:gt.x,y:gt.y,sh:1};}} // 13h chapter XVII: low on breath → to a bubbling vent
        if(R.kcr&&R.kcr.ph===3&&R.kcr.fw&&R.boss&&Math.random()<P.aware+.5){const C=map.size/2,S=R.boss;let bd=1e9;for(const q of E('C10_COLS')){const px=C+q[0],py=C+q[1],ux=px-S.x,uy=py-S.y,L=Math.hypot(ux,uy)||1,gx=px+ux/L*22,gy=py+uy/L*22,d=Math.hypot(gx-p.x,gy-p.y);if(d<bd){bd=d;goal={x:gx,y:gy,sh:1};}}} // 11p: the solar flare → behind a pillar
        if(R.ks&&R.ks.warn>0&&Math.random()<P.aware+.4){const o=(map.kit.mech.find(m=>m.id==='sundial')||{}),d0=60+((o.len||460)-60)*.25;goal={x:R.ks.x+Math.cos(R.ks.a)*d0,y:R.ks.y+Math.sin(R.ks.a)*d0,sh:1};} // 11k: noon → into the obelisk's shadow
        if(!goal&&R.kb&&R.kb.F&&p.hp<p.max*Math.max(.5,P.panic)){let bd=1e9;for(const f of R.kb.F){const d=Math.hypot(f.x-p.x,f.y-p.y);if(d<bd){bd=d;goal=f;}}} // 11k: low on health → to a flower
        if(R.kn){const o=(map.kit.mech.find(m=>m.id==='lantern')||{}),rr=(o.r||120)*(R.kn.dim>0?.6:1);if(Math.hypot(R.kn.x-p.x,R.kn.y-p.y)>rr*(.45+.3*(1-P.aware)))goal=R.kn;}
        if(R.fcy&&seen(R.fcy)){let bd=1e9;for(const i of R.fcy.act){const q=R.built.runes[i],d=Math.hypot(q.x-p.x,q.y-p.y);if(d<bd){bd=d;goal=q;}}}
        if(!goal&&(p.cold||0)>.55&&R.built.fires&&R.built.fires.length){let bd=1e9;for(const f of R.built.fires){const d=Math.hypot(f.x-p.x,f.y-p.y);if(d<bd){bd=d;goal=f;}}}
        if(!goal&&p.hp<p.max*Math.max(.4,P.panic)&&R.built.oases&&R.built.oases.length&&!(R.crystal&&R.crystal.hp<R.crystal.max*.6)){let bd=1e9;for(const o of R.built.oases){const d=Math.hypot(o.x-p.x,o.y-p.y);if(d<bd){bd=d;goal=o;}}}
        if(!goal&&R.crystal&&Math.hypot(R.crystal.x-p.x,R.crystal.y-p.y)>(R.crystal.hp<R.crystal.max*.6?20:60))goal=R.crystal;
        if(!goal&&R.crystal){let bd=1e9;for(const e of R.enemies){if(e.dead)continue;const d=Math.hypot(e.x-R.crystal.x,e.y-R.crystal.y);if(d<bd){bd=d;goal=bd<40?e:null;}}}
        const gr=P.gemR*(low?.4:1);
        if(!goal){let bd=gr+20;for(const g of R.items){const d=Math.hypot(g.x-p.x,g.y-p.y);if(d<bd){bd=d;goal=g;}}}
        if(!goal){let bd=gr;for(const g of R.gems){const d=Math.hypot(g.x-p.x,g.y-p.y);if(d<bd){bd=d;goal=g;}}}
        if(goal){const dx=goal.x-p.x,dy=goal.y-p.y,d=Math.hypot(dx,dy)+1,w=goal===R.kn||goal.sh?1.5:goal===R.crystal||R.fcy?1.2:.9*(goal.v!==undefined||goal.k?Math.min(1.6,P.greed*(low?.4:1)):1);fx+=dx/d*w;fy+=dy/d*w;}
        const cx=map.size/2-p.x,cy=map.size/2-p.y,cd=Math.hypot(cx,cy);if(cd>map.size*.38){fx+=cx/cd*1.5;fy+=cy/cd*1.5;}
        if(P.jitter){const a=Math.random()*6.283;fx+=Math.cos(a)*P.jitter;fy+=Math.sin(a)*P.jitter;}
        const L=Math.hypot(fx,fy);return L>.12?{x:fx/L,y:fy/L}:{x:0,y:0};}
      function pickCard(K,R,P,H){const cards=[...document.querySelectorAll('#luList button')];if(!cards.length){K.step(DT);return;}
        if(cards[0].dataset.cu){const PR={chaos:['crowd','swift','even','heavy','fragile','noheal'],safe:['heavy','crowd','swift','even','fragile','noheal'],dmg:['even','fragile','noheal','swift','crowd','heavy'],
          greed:['crowd','swift','heavy','even','fragile','noheal'],fuse:['even','heavy','crowd','swift','fragile','noheal'],std:['crowd','heavy','swift','even','fragile','noheal']}[P.cards]||[];
          const sc=el=>{const i=PR.indexOf(el.dataset.cu);return (i<0?9:i)+(P.cards==='chaos'?Math.random()*4:0);};cards.sort((x,y)=>sc(x)-sc(y));cards[0].click();(R.qc||(R.qc={})).botCu=(R.qc.botCu||'')+cards[0].dataset.cu+' ';K.step(DT);return;} // 13h curse window: pick by personality
        if(!H.names){H.names={};const W=E('WEAPONS'),PS=E('PASSIVES');for(const id in W)H.names[W[id].name]=['w',id];for(const id in PS)H.names[PS[id].name]=['p',id];}
        const fus=JSON.parse(H.fus),own=R.W,hp=R.p.hp/R.p.max;let best=null,bs=-1e9;
        for(const el of cards){const h3=el.querySelector('h3'),nm=h3.firstChild?h3.firstChild.textContent.trim():h3.textContent,f=el.classList.contains('fuse'),info=H.names[nm]||['?',''],[k,id]=info,have=k==='w'&&own[id];
          const partner=k==='w'&&fus.some(x=>(x.a===id&&own[x.b])||(x.b===id&&own[x.a]));let sc;
          switch(P.cards){
           case'chaos':sc=f?40:Math.random()*20;break;
           case'safe':sc=f?60:k==='p'&&(P.safeSet||['heart','shield','regen']).includes(id)?14:have?10:k==='w'?6:4;break;
           case'dmg':sc=f?90:k==='p'&&['power','haste','eye'].includes(id)?14:have?13:k==='w'?10:3;break;
           case'greed':sc=f?80:k==='p'&&['magnet','greed'].includes(id)?15:have?11:k==='w'?7:4;break;
           case'fuse':sc=f?100:partner?20:have?12:k==='w'?8:4;break;
           case'expert':sc=f?100:partner?16:have&&own[id].lv>=4?14:k==='p'&&['power','haste'].includes(id)?11:have?10:k==='w'?9:k==='p'&&id==='heart'&&hp<.5?12:5;break;
           default:sc=f?100:have?12:k==='w'?8:4;}
          sc+=Math.random()*(P.cards==='chaos'?0:5);if(sc>bs){bs=sc;best=el;}}
        best.click();}
      function towers(K,R,P){const lim=Math.min(P.towers,R.hero&&R.hero.builder?6:P.towers);
        if(R.coins>=(R.crystal?90:60)&&R.towers.length<lim&&!(R.crystal&&R.crystal.hp<R.crystal.max*.7)&&R.deck&&R.deck.length)K.buildTower(R.deck[R.towers.length%R.deck.length]);
        if(P.upgrade&&R.nearTower&&R.nearTower.lv<3&&R.coins>=120)K.upgradeTower();
        if(R.crystal&&R.nearCrystal&&R.crystal.hp<R.crystal.max*.75&&Math.random()<(P.aware))K.repairCrystal();}
    });
    if(st==='over')break;if(st!=='run'&&st!=='play'&&st!=='levelup'&&st!=='fuse')await p.waitForTimeout(40);}
  const r=await p.evaluate(()=>{const K=window.__krypta,R=K.run;if(!R.over)K.finish(false);const H=window.__hb;return Object.assign({},K.lastRun||K.tmRow('death'),{gain:R.gain,cap:R.t>R.map.dur+390,bossHp:R.boss?Math.round(R.boss.hp/R.boss.max*100):null,t1:H.t1,c90:H.c90,vAvg:H.akN?H.akS/H.akN:null,ndAvg:H.akN?H.ndS/H.akN:null});});
  return Object.assign(r,{pov:J.pov,acc:J.acc,ci:J.ci});}
let ji=0;await Promise.all(pages.map(async p=>{while(ji<jobs.length){const J=jobs[ji++];try{rows.push(await runOne(p,J));}catch(e){errs.push(String(e).slice(0,200));}
  if(++done%10===0)process.stdout.write(done+' ');}}));
console.log('\n'+rows.length+' běhů za '+Math.round((Date.now()-t0)/1000)+' s');
fs.writeFileSync('hraci-results.json',JSON.stringify(rows));
// ----- report -----
const pad=(s,n)=>String(s).padEnd(n),pct=(a)=>a.length?Math.round(a.filter(r=>r.won).length/a.length*100):null,med=a=>{a=a.slice().sort((x,y)=>x-y);return a.length?a[a.length>>1]:0;},fmt=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const P=pov;
const maps=[...new Set(rows.map(r=>r.map))];
for(const acc of ['vstup','grind']){const R0=rows.filter(r=>r.acc===acc);if(!R0.length)continue;
  console.log('\n'+(acc==='vstup'?'ÚČET PŘI VSTUPU DO KAPITOLY':'ÚČET PO GRINDU NOČNÍCH MŮR')+' – výhry %');
  console.log(pad('mapa',12)+P.map(k=>pad(POVAHY[k].name.slice(0,9),10)).join('')+'průměr');
  for(const m of maps){const R=R0.filter(r=>r.map===m);if(!R.length)continue;const v=P.map(k=>pct(R.filter(r=>r.pov===k)));
    console.log(pad(m,12)+v.map(x=>pad(x==null?'-':x+' %',10)).join('')+pct(R)+' %');}}
// 13h: kills per map (bots that win by kiting instead of killing = enemies too tough)
console.log('\nZABITÍ (medián všech běhů / vítězů) a výhry:');
for(const acc of ['vstup','grind'])for(const m of maps){const R=rows.filter(r=>r.map===m&&r.acc===acc);if(!R.length)continue;const W=R.filter(r=>r.won);console.log('  '+pad(m+' '+acc,20)+pad('výhry '+W.length+'/'+R.length,14)+'zabití '+med(R.map(r=>r.kills||0))+' / vítězové '+(W.length?med(W.map(r=>r.kills||0)):'-'));}
// verdict: each chapter should be a wall at entry and get beatable after grinding
console.log('\nVERDIKT (střední povahy = bez nováčka a experta):');
const mid=r=>r.pov!=='novacek'&&r.pov!=='expert';
for(const m of maps){const v=pct(rows.filter(r=>r.map===m&&r.acc==='vstup'&&mid(r))),g=pct(rows.filter(r=>r.map===m&&r.acc==='grind'&&mid(r))),fin=rows.find(r=>r.map===m&&r.ci!=null)&&chs.some(c=>c.maps[4]===m);
  let t=v==null?'':v>(fin?45:65)?'moc lehké při vstupu':v<(fin?0:5)&&(g==null||g<15)?'moc tvrdé i po grindu':g!=null&&g<v+10?'grind skoro nepomáhá':'zeď funguje';
  console.log('  '+pad(m,12)+pad('vstup '+(v==null?'-':v+' %'),14)+pad('grind '+(g==null?'-':g+' %'),14)+t);}
// odd strategies: one personality far ahead of the others
const odd=[];for(const m of maps){const all=pct(rows.filter(r=>r.map===m));for(const k of P){const RK=rows.filter(r=>r.map===m&&r.pov===k),x=pct(RK);if(x!=null&&RK.length>=3&&k!=='expert'&&x-all>=40)odd.push(m+': '+POVAHY[k].name+' '+x+' % proti průměru '+all+' %');}}
if(odd.length)console.log('\nPODEZŘELE SNADNÁ STRATEGIE:\n  '+odd.join('\n  '));
// how they die
console.log('\nCO ZABÍJÍ (prohry, top 3 na mapu):');
for(const m of maps){const L=rows.filter(r=>r.map===m&&!r.won),cs={};L.forEach(r=>cs[r.cause]=(cs[r.cause]||0)+1);const cap=L.filter(r=>r.cap).length;console.log('  '+pad(m,12)+Object.entries(cs).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,v])=>k+' ×'+v).join(', ')+(cap?', NEDOHRÁNO (kitování bez konce) ×'+cap:'')+'  | medián přežití '+fmt(med(L.map(r=>r.t))));}
console.log('\nchyby:',errs.slice(0,5));await b.close();})();
