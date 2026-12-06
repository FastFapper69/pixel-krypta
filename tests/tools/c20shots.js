// kapitola XX (13g): každou mapu odehraje s Dvojníkem (stín o takt pozadu), setem Výbava uspávače, Spáčovým víčkem a Tónem ukolébavky; vyfotí běh,
// zlatý sen (varování a probuzená kopie tyrana), bosse; u finále všechny fáze Spáče: otevřené oko, varování, zavřené víčko (štít), tvůj stín, ukolébavka (0, 4, 8 tónů),
// zásah mimo dobu (nesmí se počítat), výhru, kartu konce aktu II. Komiks fotí komiks.js obe oko.
// node c20shots.js prefix [mapy] [sekundy před bossem] [hrdina] [cs|en] [šířkaxvýška]
const {chromium}=require('playwright');const pre=process.argv[2]||'c20',maps=(process.argv[3]||'rasy,duhovka,slzy,vicko,oko').split(','),secs=+(process.argv[4]||100),hero=process.argv[5]||'doppel',lang=process.argv[6]||'cs',
  vp=(process.argv[7]||'375x667').split('x').map(Number);
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:vp[0],height:vp[1]},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 await c.addInitScript(l=>localStorage.setItem('pixel-krypta-lang',l),lang);
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+__dirname+'/off.html');await p.waitForTimeout(700);
 let m='';
 const play=async n=>{for(let k=0;k<n;k++){const st=await p.evaluate(()=>{const K=window.__krypta;for(let i=0;i<60;i++){if(K.state!=='play')break;const a=K.run.t*.9;K.force={x:Math.cos(a),y:Math.sin(a)};K.step(1/60);}return K.state;});
   if(st==='levelup'||st==='fuse'){const bt=await p.$('#luList button');if(bt)await bt.click();else await p.evaluate(()=>window.__krypta._ev("setState('play')"));await p.waitForTimeout(30);}
   else if(st!=='play')return st;}return 'play';};
 const steps=async n=>{await settle();await p.evaluate(n=>{const K=window.__krypta;for(let i=0;i<n;i++){if(K.state!=='play')break;K.force={x:0,y:0};K.step(1/60);}},n);await settle();};
 const info=()=>p.evaluate(()=>{const K=window.__krypta,R=K.run,B=R.boss,S=R.sleeperSt;return {state:K.state,boss:B?B.id+' '+Math.round(B.hp/B.max*100)+'%'+(B.inv?' inv':''):null,
   sl:S?{ph:S.ph,lid:S.lid,n:S.n,sh:S.sh?Math.round(S.sh.hp/S.sh.max*100)+'%'+(S.sh.dead?' dead':''):null}:null,gilt:R.kgilt?R.kgilt.mk.length+'/'+R.kgilt.ln.length+'/'+R.kgilt.dr.length:null,
   gold:R.enemies.filter(e=>e.id==='goldecho'&&!e.dead).map(e=>e.tid).join(','),dop:R.doppelPos?1:0,shots:R.shots.length,hp:Math.round(R.p.hp),en:R.enemies.length,won:R.won};});
 const settle=async()=>{for(let i=0;i<14;i++){const st=await p.evaluate(()=>window.__krypta.state);if(st!=='levelup'&&st!=='fuse')break;const bt=await p.$('#luList button');if(bt)await bt.click();else await p.evaluate(()=>window.__krypta._ev("setState('play')"));await p.waitForTimeout(40);}};
 const near=async()=>{await settle();await p.evaluate(()=>{const R=window.__krypta.run,B=R.boss;if(B){R.p.x=B.x+20;R.p.y=B.y-45;}});};
 // for the finale shots: only the boss, your shadow and golden dreams stay (the fast-forward piles up hundreds of foes)
 const clean=()=>p.evaluate(()=>{const R=window.__krypta.run;for(const e of R.enemies)if(!e.boss&&e.id!=='shadowhero'&&e.id!=='goldecho')e.dead=1;R.enemies=R.enemies.filter(e=>!e.dead);R.eshots.length=0;});
 for(m of maps){const t0=Date.now();
   await p.evaluate(([m,h])=>{const K=window.__krypta,E=K._ev;K.save.sound=false;K.save.music=false;K.save.tut=1;K.god=true;K.save.heroes[h]=true;K.save.rel={dreamnote:1};K.save.rq={};K.save.rq[h]='dreamnote';K.startRun(h,m);
     E("st.lg.slu4=1;st.lg.slu6=1;st.lg.eyelid=1;");},[m,hero]);
   await play(secs);await p.waitForTimeout(120);await p.screenshot({path:pre+'_'+m+'.png'});console.log(m,'run',JSON.stringify(await info()));
   // a golden dream right next to the hero: the warning, then the statue wakes
   await p.evaluate(m=>{const K=window.__krypta,E=K._ev;E("KIT_MECH.gilt.dream("+(m==='duhovka'?2:m==='slzy'?4:m==='vicko'?6:0)+",run.p.x+70,run.p.y-20)");},m);await steps(40);await p.screenshot({path:pre+'_'+m+'_dream.png'});
   await steps(130);await p.screenshot({path:pre+'_'+m+'_gold.png'});console.log(' gold',JSON.stringify(await info()));
   await p.evaluate(()=>{const K=window.__krypta,R=K.run;R.t=R.map.dur-1;});await play(6);await near();
   if(m==='oko'){
     // phase 1: wait for each lid state and photograph it
     for(const [lid,nm] of [[0,'open'],[1,'warn'],[2,'lid']]){await p.evaluate(lid=>{const K=window.__krypta,R=K.run;for(let i=0;i<400;i++){K.step(1/60);const S=R.sleeperSt;if(S&&S.lid===lid&&R.boss)break;}},lid);await clean();await near();await steps(2);
       await p.screenshot({path:pre+'_'+m+'_'+nm+'.png'});console.log(' '+nm,JSON.stringify(await info()));}
     const shield=await p.evaluate(()=>{const K=window.__krypta,R=K.run,B=R.boss;const h=B.hp;K._ev("hurtEnemy(run.boss,500,0,0)");return B.inv?(B.hp===h?'shield ok':'SHIELD LEAK'):'open';});console.log(' shield',shield);
     // phase 2: your shadow
     await p.evaluate(()=>{const B=window.__krypta.run.boss;B.hp=B.max*.59;});await steps(30);await play(4);await clean();await near();await steps(40);await p.screenshot({path:pre+'_'+m+'_shadow.png'});console.log(' shadow',JSON.stringify(await info()));
     await p.evaluate(()=>{const K=window.__krypta,R=K.run,S=R.sleeperSt;if(S&&S.sh&&!S.sh.dead){S.sh.hp=1;K._ev("hurtEnemy(run.sleeperSt.sh,99999,0,0)");}});await steps(30);await clean();await near();await steps(10);await p.screenshot({path:pre+'_'+m+'_lull0.png'});console.log(' lull0',JSON.stringify(await info()));
     // a hit off the beat must not count
     const off=await p.evaluate(()=>{const K=window.__krypta,E=K._ev,R=K.run,S=R.sleeperSt;for(let i=0;i<200&&E('slpWin()');i++)K.step(1/60);const n=S.n,h=R.boss.hp;E("hurtEnemy(run.boss,500,0,0)");return S.n===n&&R.boss.hp===h?'off-beat ignored':'OFF-BEAT COUNTED';});console.log(' ',off);
     // notes on the glowing beat
     const note=async k=>p.evaluate(k=>{const K=window.__krypta,E=K._ev,R=K.run;const S1=()=>{if(K.state==='levelup'||K.state==='fuse')E("setState('play')");K.force={x:0,y:0};K.step(1/60);};for(let j=0;j<k;j++){for(let i=0;i<300&&!E('slpWin()');i++)S1();if(!R.boss)break;E("hurtEnemy(run.boss,50,0,0)");if(R.boss)E("hurtEnemy(run.boss,50,0,0)");for(let i=0;i<200&&E('slpWin()');i++)S1();}},k);
     await note(4);await clean();await near();await steps(4);await p.screenshot({path:pre+'_'+m+'_lull4.png'});console.log(' lull4',JSON.stringify(await info()));
     await note(3);await clean();await near();for(let i=0;i<200;i++){const w=await p.evaluate(()=>window.__krypta._ev('slpWin()'));if(w)break;await steps(1);}await p.screenshot({path:pre+'_'+m+'_lull7.png'});console.log(' lull7',JSON.stringify(await info()));
     await note(1);await p.waitForTimeout(100);await steps(20);await p.screenshot({path:pre+'_'+m+'_win.png'});
     const st=await play(8);await p.waitForTimeout(400);console.log(' end',st,JSON.stringify(await info()));await p.screenshot({path:pre+'_'+m+'_end.png'});
     await p.evaluate(()=>window.__krypta._ev("actEndShow('oko',true)"));await p.waitForTimeout(900);await p.screenshot({path:pre+'_'+m+'_card.png'});}
   else{const bi=await p.evaluate(()=>{const B=window.__krypta.run.boss;if(B)B.hp=B.max*.45;return B?B.id:null;});await play(10);await near();await steps(20);await p.waitForTimeout(120);await p.screenshot({path:pre+'_'+m+'_boss.png'});console.log(' boss',bi,JSON.stringify(await info()));}
   console.log(' ',Date.now()-t0+'ms');}
 console.log('errors',errs.slice(0,5));await b.close();})();
