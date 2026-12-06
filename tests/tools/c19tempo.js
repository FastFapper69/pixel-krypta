// kapitola XIX: tempo srdce (Tep) se po konci mapy, v menu a na další mapě vrátí na vlastní tempo skladby. node c19tempo.js
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+__dirname+'/off.html');await p.waitForTimeout(700);
 const r=await p.evaluate(()=>{const K=window.__krypta,E=K._ev,o={},sd=()=>+E('M.stepDur').toFixed(4)+' song '+E('M.song.bpm');K.save.sound=false;K.save.music=false;K.save.tut=1;K.god=true;K.save.heroes.paladin=true;
   const go=s=>{for(let i=0;i<60*s;i++){if(K.state==='levelup'||K.state==='fuse')E("pickCard&&0");if(K.state!=='play'){const bt=document.querySelector('#luList button');if(bt)bt.click();else E("setState('play')");}K.step(1/60);}};
   K.startRun('paladin','nervy');const R=K.run;go(25);R.ktep.nx=150;R.ktep.tgt=150;go(8);o.fast=sd()+' bpm '+Math.round(R.ktep.bpm)+' st '+K.state;
   o.qsteps=E('qsteps(1)');R.ktep.tgt=90;go(8);o.slow=sd()+' bpm '+Math.round(R.ktep.bpm)+' qsteps '+E('qsteps(1)');R.ktep.tgt=150;go(8);
   E("run.over=1");go(3);o.over=sd();E("openMenu()");o.menu=sd();K.startRun('paladin','regaly');go(3);o.next=sd();
   K.startRun('paladin','nervy');go(1);o.again=sd()+' bpm '+Math.round(K.run.ktep.bpm);return o;});
 console.log(JSON.stringify(r,null,1));console.log('errors',errs.slice(0,5));await b.close();})();
