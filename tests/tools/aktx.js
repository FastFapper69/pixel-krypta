// 11p konec aktu I: úvod finále aktu (prasknutí obrazovky), karta Konec aktu s Paladinem, oslava hrdiny a zamčený Paladin v okně hrdiny
// 13g konec aktu II: úvod Spáče jako finále aktu (prasknutí, stuha FINÁLE AKTU II), karta Konec aktu II (akt III se připravuje, žádný hrdina),
// přepínač aktů (kapitola XX patří do aktu II) a Nekonečná krypta na Spáčově oku (nový Spáč začne znovu od víčka)
// node aktx.js prefix [cs|en] [telefon]
const L=require('./lib');const pre=process.argv[2]||'aktx',lang=process.argv[3]||'cs',phone=process.argv[4]||'se';
(async()=>{const {p,E,errs,close}=await L.open({lang,phone,save:'late'});
 await E("delete save.heroes.paladin;openMenu();$('#mPlay').click();confirmHero('paladin')");await p.waitForTimeout(300);await L.shot(p,pre+'_lock.png');
 await E("$('#buyNo').click();save.sound=false;save.music=false;startRun('knight','korunace');run.t=run.map.dur-1;");
 const st=async n=>{for(let i=0;i<n;i++)await E("for(let k=0;k<6;k++)window.__krypta.step(1/60)");};
 await st(4);await L.shot(p,pre+'_crack.png');await st(14);await L.shot(p,pre+'_card.png');
 await E("finish(true)");await p.waitForTimeout(400);const own=await E("!!save.heroes.paladin");
 await E("openMenu();storyShow('korunace')");await p.waitForTimeout(700);await L.shot(p,pre+'_end.png');
 await E("const sk=document.querySelector('#comic .cm-skip');if(sk&&!document.querySelector('#comic').hidden)sk.click()");await p.waitForTimeout(900);await L.shot(p,pre+'_end1.png'); // 12d: the comic comes first
 await E("$('#fcOk')&&$('#fcOk').click()");await p.waitForTimeout(900);await L.shot(p,pre+'_hero.png');
 console.log('paladin owned',own,'errors',errs);
 // ---- act II: the Sleeper ----
 await E("document.querySelectorAll('#featPop,#comic').forEach(el=>el.hidden=true);save.sound=false;save.music=false;startRun('knight','oko');run.t=run.map.dur-1;");
 await E("for(let k=0;k<600&&!run.boss;k++)window.__krypta.step(1/60)");await st(4);const act=await E("!!(BI&&BI.act)");await L.shot(p,pre+'_crack2.png');await st(14);await L.shot(p,pre+'_card2.png');
 const h0=Object.keys(await E("save.heroes")).length;await E("finish(true)");await p.waitForTimeout(400);const story=await E("save.storyNew");
 await E("openMenu();storyShow('oko')");await p.waitForTimeout(800);await L.shot(p,pre+'_comic2.png');
 await E("const sk=document.querySelector('#comic .cm-skip');if(sk)sk.click()");await p.waitForTimeout(900);await L.shot(p,pre+'_end2.png');
 const txt=await E("($('#featPop')&&$('#featPop').textContent)||''");await E("$('#fcOk')&&$('#fcOk').click()");await p.waitForTimeout(600);const h1=Object.keys(await E("save.heroes")).length;
 const acts=await E("[actOf(CH_OF.oko.i),actOf(CH_OF.komora.i),CHAPTERS.length,ACTS[1].to]");
 // Nekonečná krypta on the finale: the second Sleeper must start with his lid again
 await E("window.__krypta.god=true;save.fin=save.fin||{};save.fin.oko=1;startRun('knight','oko',{endless:true});run.t=40;");await E("for(let k=0;k<900&&!run.boss;k++)window.__krypta.step(1/60)");await E("for(let k=0;k<60*12;k++){window.__krypta.step(1/60);if(BI)bossIntroTick(1/60);}");
 const en=await E("(()=>{const B=run.boss;if(!B)return 'no boss';run.sleeperSt.ph=3;run.sleeperSt.done=1;B.slpI=1;killEnemy(B);for(let k=0;k<60*30&&!run.boss;k++){window.__krypta.step(1/60);if(BI)bossIntroTick(1/60);}for(let k=0;k<60*12;k++){window.__krypta.step(1/60);if(BI)bossIntroTick(1/60);}const B2=run.boss;if(!B2)return 'no 2nd boss t'+(run.t|0)+' next'+run.enNext+' BI'+!!BI+' over'+run.over+' st'+window.__krypta.state+' enW'+run.enW;for(let k=0;k<30;k++)window.__krypta.step(1/60);return B2.id+' ph'+(run.sleeperSt&&run.sleeperSt.ph)+' evo'+B2.evo;})()");
 console.log('act II intro',act,'storyNew',story,'heroes before/after',h0,h1,'acts [XX,XIX,chapters,to]',JSON.stringify(acts),'endless',en);
 console.log('card text',txt.replace(/\s+/g,' ').slice(0,200));console.log('errors',errs);await close();})();
