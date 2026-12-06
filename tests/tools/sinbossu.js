// 13f: Síň bossů (run.hall) projde všech 5 bossů kapitoly XV a vyhraje; Šroub hraje s ozubenými koly a natahuje pero. node sinbossu.js
const L=require('./lib');
(async()=>{L.prep();const {p,E,errs,close}=await L.open({save:'late'});const bad=[];
 await E("save.fin=save.fin||{};save.fin.orloj=1;save.cleared.orloj=true;save.heroes.screw=true;persist();");
 await E("startRun('screw','orloj',{hall:1})");
 const H=await E("JSON.stringify({L:run.hall&&run.hall.L,trial:run.trial})");console.log('hall',H);
 if(!/clocktower/.test(H))bad.push('síň nemá bosse kapitoly');
 const seen=[];
 for(let i=0;i<4000;i++){
  const r=await p.evaluate(()=>{const k=window.__krypta;k.god=true;for(let j=0;j<30;j++)k.step(1/30);const R=k._ev('run');if(R.boss&&!R.boss.dead&&R.boss.born<R.t-2)R.boss.hp=1;return {s:k._ev('state'),b:R.boss&&R.boss.id,i:R.hall&&R.hall.i,w:+(R.wind||0).toFixed(2),g:R.shots.filter(s=>s.kind==='gear').length,won:!!R.won};});
  if(r.b&&!seen.includes(r.b))seen.push(r.b);
  if(r.s!=='play'&&r.s!=='lvl'&&r.s!=='levelup'){console.log('konec',r);break;}
  if(i%60===0)console.log(r);
  await E("if(state!=='play'&&typeof levelOptions==='function'){try{applyOption(levelOptions()[0]);}catch(e){}}");
 }
 console.log('bossové',seen);if(seen.length!==5)bad.push('bossů '+seen.length);
 const rw=await E("JSON.stringify({won:run.won,rw:run.rw,hall:save.hall,cl:save.cleared.orloj})");console.log(rw);
 if(!/"hall":1/.test(rw))bad.push('odměna síně');
 console.log(bad.length?'CHYBA '+bad.join('; '):'OK',errs);await close();})();
