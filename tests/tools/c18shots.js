// kapitola XVIII (13h): každou mapu odehraje s Kalamářem, setem Výbava kronikáře, Perem osudu, relikvií a Probuzenou Révou; vyfotí běh (kaňky, kruhy a řádky),
// okno kletby (první na každé mapě) a bosse, u finále přepsání kletby Kronikářkou ve fázích a dohraje do výhry.
// node c18shots.js prefix [mapy] [sekundy před bossem] [hrdina] [cs|en]
const {chromium}=require('playwright');const pre=process.argv[2]||'c18',maps=(process.argv[3]||'regaly,pisarna,kanky,archiv,osud').split(','),secs=+(process.argv[4]||100),hero=process.argv[5]||'reva',lang=process.argv[6]||'cs';
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:393,height:852},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 await c.addInitScript(l=>localStorage.setItem('pixel-krypta-lang',l),lang);
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+__dirname+'/off.html');await p.waitForTimeout(700);
 let m='',cshot=0;
 const play=async n=>{for(let k=0;k<n;k++){const st=await p.evaluate(()=>{const K=window.__krypta;for(let i=0;i<60;i++){if(K.state!=='play')break;const a=K.run.t*.9;K.force={x:Math.cos(a),y:Math.sin(a)};K.step(1/60);}return K.state;});
   if(st==='levelup'||st==='fuse'){const cu=await p.$('#luList button[data-cu]');if(cu&&cshot<1){cshot++;await p.waitForTimeout(250);await p.screenshot({path:pre+'_'+m+'_kletba.png'});console.log(' kletba',await p.evaluate(()=>[...document.querySelectorAll('#luList button')].map(b=>b.dataset.cu).join(',')));}
     const bt=await p.$('#luList button');if(bt)await bt.click();else await p.evaluate(()=>window.__krypta._ev("setState('play')"));await p.waitForTimeout(30);}
   else if(st!=='play')return st;}return 'play';};
 const info=()=>p.evaluate(()=>{const R=window.__krypta.run,B=R.boss;return {state:window.__krypta.state,boss:B?B.id+' '+Math.round(B.hp/B.max*100)+'%':null,
   ink:R.kink?R.kink.L.length:null,inkKill:R.qc&&R.qc.kink,marks:R.klib?R.klib.mk.length+'/'+R.klib.ln.length:null,curses:R.kcu?R.kcu.L.join(','):null,hp:Math.round(R.p.hp),en:R.enemies.length,kills:R.killCnt,won:R.won};});
 for(m of maps){const t0=Date.now();cshot=0;
   await p.evaluate(([m,h])=>{const K=window.__krypta,E=K._ev;K.save.sound=false;K.save.music=false;K.save.tut=1;K.god=true;K.save.heroes[h]=true;K.save.awk=Object.assign(K.save.awk||{},{[h]:2});K.save.rel={lastpage:1};K.save.rq={};K.save.rq[h]='lastpage';K.startRun(h,m);
     E("st.lg.slr2=1;st.lg.slr4=1;st.lg.fatepen=1;");const R=K.run,C=R.map.size/2;['inkwell','inkwell'].forEach((t,i)=>E("addTower('"+t+"',"+(C+40*(i?1:-1))+","+(C+30)+",null)"));},[m,hero]);
   await play(secs);await p.waitForTimeout(120);await p.screenshot({path:pre+'_'+m+'.png'});console.log(m,'run',JSON.stringify(await info()));
   await p.evaluate(()=>{const K=window.__krypta,R=K.run;R.t=R.map.dur-1;});await play(6);
   await p.evaluate(()=>{const R=window.__krypta.run,B=R.boss;if(B){R.p.x=B.x;R.p.y=B.y+70;}});
   if(m==='osud'){await play(14);await p.screenshot({path:pre+'_'+m+'_p1.png'});console.log(' p1',JSON.stringify(await info()));
     await p.evaluate(()=>{const B=window.__krypta.run.boss;if(B)B.hp=B.max*.45;});await play(12);await p.screenshot({path:pre+'_'+m+'_p2.png'});console.log(' p2',JSON.stringify(await info()));
     let st='play';for(let k=0;k<8&&st==='play';k++){const gone=await p.evaluate(()=>{const R=window.__krypta.run;if(!R.boss)return 1;window.__krypta._ev("hurtEnemy(run.boss,run.boss.max,0,0)");return 0;});st=await play(gone?4:1);}
     await p.waitForTimeout(300);console.log(' end',st,JSON.stringify(await info()));}
   else{const bi=await p.evaluate(()=>{const B=window.__krypta.run.boss;if(B)B.hp=B.max*.45;return B?B.id:null;});await play(10);console.log(' boss',bi,JSON.stringify(await info()));}
   await p.waitForTimeout(120);await p.screenshot({path:pre+'_'+m+'_boss.png'});console.log(' ',Date.now()-t0+'ms');}
 console.log('errors',errs.slice(0,5));await b.close();})();
