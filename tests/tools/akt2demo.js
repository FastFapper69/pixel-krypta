// 13e: ukázka vzhledu map aktu II (kit.look v2) – zkušební mapa „Mělký sen“ jen v testu, do hry nic nepřidává.
// node akt2demo.js <prefix>   → <prefix>_full.png (celá mapa), <prefix>_run.png (pohled z běhu na telefonu)
const L=require('./lib');L.prep();const pre=process.argv[2]||'a2';
const DEF=`(()=>{
 const T=(k,pal,hue)=>{KIT_ART[k]={W:56,H:74,seed:hue,parts:[{r:[[24,40,8,32,'#5a3f6e'],[25,40,3,32,'#8a64a0'],[20,70,16,3,'#5a3f6e']]},{b:[[28,22,22,16],[13,31,12,10],[43,31,12,10],[28,36,17,10]],pal}]};};
 T('a2_tree1',['#9a4a8a','#c060a0','#e884b8','#ffb0d0','#ffdcea'],1);T('a2_tree2',['#3a8a8a','#52a8a0','#74c8b4','#a0e4cc','#d8fff0'],2);T('a2_tree3',['#b07a3a','#d89a4a','#f0bc64','#ffdc8c','#fff4c8'],3);
 KIT_ART.a2_pillow={W:40,H:26,seed:4,parts:[{b:[[20,15,18,9]],pal:['#8a7aa8','#b0a4cc','#d8d0ec','#f4f0ff','#ffffff']},{r:[[3,14,2,2,'#e884b8'],[35,14,2,2,'#e884b8']]}]};
 KIT_ART.a2_bush={W:30,H:22,seed:5,parts:[{b:[[10,13,9,7],[20,12,9,8]],pal:['#3a8a8a','#52a8a0','#74c8b4','#a0e4cc']},{r:[[8,9,2,2,'#fff4c8'],[20,7,2,2,'#ffb0d0'],[24,13,2,2,'#fff4c8']]}]};
 KIT_ART.a2_lamp={W:22,H:50,seed:6,parts:[{r:[[10,18,3,30,'#4a3a6a'],[7,47,9,3,'#4a3a6a']]},{b:[[11,10,9,9]],pal:['#e0a030','#ffd040','#ffe880','#fffbe0']},{r:[[13,3,8,13,'rgba(0,0,0,0)']]}]};
 KIT_ART.a2_bed={W:124,H:100,seed:7,parts:[
   {r:[[6,10,8,84,'#4a2f5e'],[110,10,8,84,'#4a2f5e'],[8,10,3,84,'#7a5488'],[112,10,3,84,'#7a5488'],[6,6,112,8,'#5a3f6e'],[6,6,112,2,'#a06a98'],[14,14,96,36,'#6a4a80'],[18,18,88,28,'#8f66a8'],[18,18,88,3,'#c888a8'],[40,22,44,20,'#7a5488'],[58,26,8,12,'#ffd878'],[10,52,104,40,'#4a2f5e']]},
   {b:[[62,70,50,20]],pal:['#3a5aa0','#4a78c0','#6a9ae0','#9ac0f8','#d0e4ff'],cap:9},
   {b:[[36,54,16,8],[84,54,16,8]],pal:['#b0a4cc','#d8d0ec','#f4f0ff','#ffffff']},
   {r:[[30,72,3,3,'#fff4c8'],[60,80,3,3,'#fff4c8'],[88,70,3,3,'#fff4c8'],[46,64,2,2,'#fff4c8'],[76,84,2,2,'#fff4c8'],[2,2,8,8,'#ffd040'],[114,2,8,8,'#ffd040']]}]};
 KIT_ART.a2_door={W:60,H:92,seed:8,parts:[{r:[[4,6,52,84,'#4a2f5e'],[8,10,44,80,'#2a2458'],[8,10,44,80,'#3a2f70'],[12,14,36,76,'#ffe9a8'],[12,14,36,6,'#fffbe0'],[16,40,28,50,'#ffd878'],[4,88,52,4,'#5a3f6e'],[42,52,4,4,'#4a2f5e'],[0,2,60,6,'#7a5488'],[0,2,60,2,'#c888a8']]}]};
 KIT_ART.a2_ward={W:56,H:96,seed:9,parts:[{r:[[6,4,44,62,'#5a3a2a'],[8,6,40,58,'#8a5a3a'],[10,8,17,54,'#a8744a'],[29,8,17,54,'#a8744a'],[10,8,36,2,'#c89a64'],[24,32,3,6,'#ffd040'],[29,32,3,6,'#ffd040'],[6,2,44,4,'#c89a64'],[8,66,6,6,'#5a3a2a'],[42,66,6,6,'#5a3a2a']]}]};
 KIT_ART.a2_pot={W:76,H:70,seed:10,parts:[{r:[[60,26,14,5,'#d8d0ec'],[68,18,6,10,'#d8d0ec'],[2,30,8,18,'#b0a4cc'],[0,34,4,10,'#b0a4cc']]},{b:[[36,40,26,24]],pal:['#8a7aa8','#b0a4cc','#d8d0ec','#f4f0ff','#ffffff'],cap:10},{r:[[22,14,28,5,'#e884b8'],[32,8,8,6,'#e884b8'],[18,40,36,3,'#e884b8'],[18,46,36,2,'#ffb0d0']]}]};
 MAPS.melky=Object.assign({},MAPS.rozbresk,{name:'Mělký sen',seed:1107,size:1000,grade:'#ffc8e8',gradeA:.10,dark:.30,amb:'#2a2458',ambient:'mote',
  kit:{ground:['#7f6cae','#8d7aba','#9b88c6','#a996d0','#b6a4da'],path:['#6a5a86','#b4a2a0','#d6c6b4','#ecdfc8','#f8eedc'],accent:['#8f7cc0','#a590d4'],shadow:'#2a1c4a',spark:'#fff4c8',
   layout:'paths',paths:4,pathW:26,plaza:62,pathTurn:.5,
   look:{rim:1,cobble:8,edge:1,cliff:['#3a2858','#5a3f6e','#7a5488','#a06a98','#c888a8','#f0b8c0','#ffe0d8'],sky:['#2a2458','#34296a','#44357e','#5a4494'],
     relief:{cells:150,thr:[.5,.66],face:9,flat:150},meadow:{pal:['#5aa89c','#6cbcaa','#80ceb8','#98dec8'],fl:['#fff4c8','#ffb0d0','#ffffff'],cells:95,thr:.66}},
   bits:[['#6a5a9a','#c8b8ec'],['#5a4a8a','#ffb0d0']],
   decor:[{d:'mosaic',r:50,rays:12,pal:['#6a5a86','#ffd878','#f8eedc','#ffe9a8']}],
   set:[{k:'a2_bed',x:-235,y:-170,light:{r:90,col:'#9ac0f8',a:.6,dy:20}},{k:'a2_door',x:250,y:-200,light:{r:110,col:'#ffe9a8',a:.9,dy:20}},{k:'a2_pot',x:230,y:240,light:{r:60,col:'#ffb0d0',a:.5}},{k:'a2_ward',x:-250,y:230,sh:.4}],
   rows:[{k:'a2_lamp',along:'path',step:120,gap:8,skip:90,light:{r:54,col:'#ffe880',a:.85,dy:18}}],
   camp:{k:'a2_lamp',light:{r:44,col:'#ffe880',a:.8,dy:18}},
   props:[{k:['a2_tree1','a2_tree1','a2_tree2'],at:'grove',n:60,per:6,gr:44,out:190,tall:1,r:17,sh:.34,patch:'#6f5ca0'},{k:'a2_tree3',at:'grove',n:12,per:3,gr:30,out:260,tall:1,r:18,sh:.34,patch:'#6f5ca0'},
     {k:'a2_bush',at:'grove',n:40,per:5,gr:30,out:150,r:12},{k:'a2_pillow',n:16,r:60}]}});
 CH_OF.melky=CH_OF.rozbresk;})()`;
(async()=>{const {p,E,errs,close}=await L.open({save:'late',phone:'15'});await E(DEF);
 const url=await p.evaluate(()=>window.__krypta._ev(`(()=>{startRun('knight','melky');const R=run,B=R.built,sz=R.map.size;const c=document.createElement('canvas');c.width=c.height=sz;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(B.canvas,0,0,sz,sz);
   for(const L of B.lights||[]){const gr=g.createRadialGradient(L.x,L.y,0,L.x,L.y,L.r);gr.addColorStop(0,L.col+'55');gr.addColorStop(1,L.col+'00');g.fillStyle=gr;g.fillRect(L.x-L.r,L.y-L.r,L.r*2,L.r*2);}
   const P=(B.props||[]).slice().sort((a,b)=>a.y-b.y);for(const q of P){const s=q.spr;g.drawImage(s.c,Math.round(q.x-s.w/2),Math.round(q.y-s.h),s.w,s.h);}return c.toDataURL();})()`));
 require('fs').writeFileSync(pre+'_full.png',Buffer.from(url.split(',')[1],'base64'));
 const at=async(x,y,n)=>{await E(`run.p.x=${x};run.p.y=${y};run.enemies.length=0;for(let i=0;i<20;i++)tick(1/30);`);await p.waitForTimeout(300);await L.shot(p,pre+'_run'+n+'.png');};
 await E("for(let i=0;i<120;i++)tick(1/30)");await at(500,500,1);await at(300,340,2);await at(720,330,3);await at(700,720,4);
 console.log(errs);await close();})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
