// kapitola XIX (13h): každou mapu odehraje s Paladinem (Probuzené kopí), Bubnem, setem Tepající výstroj, Tlukotem obra a Srdeční chlopní; vyfotí běh (tep vpravo nahoře,
// kruhy a výboje, protilátky u věží), pohlcení bílou krvinkou a bosse; u finále obě fáze Srdce a dohraje do výhry. Tempo po mapě ověřuje c19tempo.js.
// node c19shots.js prefix [mapy] [sekundy před bossem] [hrdina] [cs|en]
const {chromium}=require('playwright');const pre=process.argv[2]||'c19',maps=(process.argv[3]||'zily,zebra,nervy,plice,komora').split(','),secs=+(process.argv[4]||100),hero=process.argv[5]||'paladin',lang=process.argv[6]||'cs';
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:393,height:852},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 await c.addInitScript(l=>localStorage.setItem('pixel-krypta-lang',l),lang);
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+__dirname+'/off.html');await p.waitForTimeout(700);
 let m='';
 const play=async n=>{for(let k=0;k<n;k++){const st=await p.evaluate(()=>{const K=window.__krypta;for(let i=0;i<60;i++){if(K.state!=='play')break;const a=K.run.t*.9;K.force={x:Math.cos(a),y:Math.sin(a)};K.step(1/60);}return K.state;});
   if(st==='levelup'||st==='fuse'){const bt=await p.$('#luList button');if(bt)await bt.click();else await p.evaluate(()=>window.__krypta._ev("setState('play')"));await p.waitForTimeout(30);}
   else if(st!=='play')return st;}return 'play';};
 const info=()=>p.evaluate(()=>{const K=window.__krypta,R=K.run,B=R.boss;return {state:K.state,boss:B?B.id+' '+Math.round(B.hp/B.max*100)+'%'+(B.inv?' inv':''):null,
   tep:R.ktep?Math.round(R.ktep.bpm)+'>'+R.ktep.tgt+(R.ktep.nx?' nx'+R.ktep.nx:''):null,sd:K._ev?+K._ev('M.stepDur').toFixed(4):null,anti:R.kanti?R.kanti.L.length:null,ab:R.enemies.filter(e=>e.id==='antibody').length,
   marks:R.kfl?R.kfl.mk.length+'/'+R.kfl.ln.length:null,towers:R.towers.map(t=>Math.round(t.hp/t.max*100)).join(','),hp:Math.round(R.p.hp),en:R.enemies.length,kills:R.killCnt,won:R.won};});
 for(m of maps){const t0=Date.now();
   await p.evaluate(([m,h])=>{const K=window.__krypta,E=K._ev;K.save.sound=false;K.save.music=false;K.save.tut=1;K.god=true;K.save.heroes[h]=true;K.save.awk=Object.assign(K.save.awk||{},{[h]:2});K.save.rel={heartvalve:1};K.save.rq={};K.save.rq[h]='heartvalve';K.startRun(h,m);
     E("st.lg.svn2=1;st.lg.svn4=1;st.lg.giantbeat=1;");const R=K.run,C=R.map.size/2;['drumtower','drumtower'].forEach((t,i)=>E("addTower('"+t+"',"+(C+40*(i?1:-1))+","+(C+30)+",null)"));},[m,hero]);
   await play(secs);await p.waitForTimeout(120);await p.screenshot({path:pre+'_'+m+'.png'});console.log(m,'run',JSON.stringify(await info()));
   // pohlcení: postav bílou krvinku na hrdinu (bez god, aby se dotkla)
   const eng=await p.evaluate(()=>{const K=window.__krypta,E=K._ev,R=K.run;for(const e of R.enemies)if(!e.boss)e.dead=1;R.enemies=R.enemies.filter(e=>e.boss);R.eshots.length=0;K.god=false;R.p.inv=0;R.p.hp=R.p.max;E("run.enemies.push(makeEnemy('whitecell',run.p.x+4,run.p.y,false))");
     for(let i=0;i<20;i++)K.step(1/60);return !!(R.p.engT>R.t);});
   if(eng){await p.waitForTimeout(80);await p.screenshot({path:pre+'_'+m+'_engulf.png'});}
   const rel=await p.evaluate(()=>{const K=window.__krypta,R=K.run;for(let i=0;i<180;i++)K.step(1/60);K.god=true;return !(R.p.engT>R.t);});console.log(' engulf',eng,'released',rel);
   await p.evaluate(()=>{const K=window.__krypta,R=K.run;R.t=R.map.dur-1;});await play(6);
   await p.evaluate(()=>{const R=window.__krypta.run,B=R.boss;if(B){R.p.x=B.x;R.p.y=B.y+70;}});
   if(m==='komora'){await play(14);await p.evaluate(()=>{const K=window.__krypta,R=K.run,B=R.boss;if(B){R.p.x=B.x+40;R.p.y=B.y+80;}for(let i=0;i<20;i++)K.step(1/60);});await p.screenshot({path:pre+'_'+m+'_p1.png'});console.log(' p1',JSON.stringify(await info()));
     await p.evaluate(()=>{const B=window.__krypta.run.boss;if(B)B.hp=B.max*.45;});await play(12);await p.evaluate(()=>{const K=window.__krypta,R=K.run,B=R.boss;if(B){R.p.x=B.x+40;R.p.y=B.y+80;}for(let i=0;i<20;i++)K.step(1/60);});await p.screenshot({path:pre+'_'+m+'_p2.png'});console.log(' p2',JSON.stringify(await info()));
     let st='play';for(let k=0;k<16&&st==='play';k++){const gone=await p.evaluate(()=>{const R=window.__krypta.run;if(!R.boss)return 1;window.__krypta._ev("hurtEnemy(run.boss,run.boss.max,0,0)");return 0;});st=await play(gone?4:1);}
     await p.waitForTimeout(300);console.log(' end',st,JSON.stringify(await info()));}
   else{const bi=await p.evaluate(()=>{const B=window.__krypta.run.boss;if(B)B.hp=B.max*.45;return B?B.id:null;});await play(10);console.log(' boss',bi,JSON.stringify(await info()));}
   if(m!=='komora')await p.evaluate(()=>{const K=window.__krypta,R=K.run,B=R.boss;if(B){R.p.x=B.x+40;R.p.y=B.y+80;}for(let i=0;i<20;i++)K.step(1/60);});await p.waitForTimeout(120);await p.screenshot({path:pre+'_'+m+'_boss.png'});console.log(' ',Date.now()-t0+'ms');}
 console.log('errors',errs.slice(0,5));await b.close();})();
