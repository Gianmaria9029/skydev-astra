'use strict';
const font={};
'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-./:< >!?+'.split('').forEach((ch,i)=>{
 font[ch]='0e11111f111111 1e11111e11111e 0f10101010100f 1e11111111111e 1f10101e10101f 1f10101e101010 0f10101711110f 1111111f111111 1f04040404041f 0702020212120c 11121418141211 1010101010101f 111b1515111111 11191513111111 0e11111111110e 1e11111e101010 0e11111115120d 1e11111e141211 0f10100e01011e 1f040404040404 1111111111110e 11111111110a04 11111115151b11 11110a040a1111 11110a04040404 1f01020408101f 0e11131519110e 040c040404040e 0e11010204081f 1e01010e01011e 02060a121f0202 1f10101e01011e 0f10101e11110e 1f010204080808 0e11110e11110e 0e11110f01011e 0000001f000000 00000000000606 01010204081010 00040000000400 02040810080402 00000000000000 08040201020408 04040404040004 0e110102040004 0004041f040400'.split(' ')[i].match(/../g).map(x=>parseInt(x,16));
});
const labels=new Map();
function label(word,x,y,s=2,col=white,align=0){
 word=String(word);const id=word+col;
 if(!labels.has(id)){
  const a=surface(word.length*6-1,7);
  [...word].forEach((ch,i)=>font[ch]?.forEach((row,j)=>{
   for(let k=0;k<5;k++)if(row&(16>>k))box(i*6+k,j,1,1,col,a);
  }));
  if(labels.size>320)labels.clear();labels.set(id,a.canvas);
 }
 const img=labels.get(id),w=img.width*s,l=Math.round(x-w*(align+1)/2);
 c.drawImage(img,l,Math.round(y),w,7*s);
}
function logo(){
 const chrome=['#ffffff','#d8ffff','#8ce9ff','#2476ac','#fffbd6','#ffce46','#ff742a'];
 for(const [dy,border] of [[9,5],[0,4],[0,0]])[...'SKYDEV'].forEach((ch,i)=>font[ch].forEach((bits,j)=>{
  for(let k=0;k<5;k++)if(bits&(16>>k))
   box(midX-220+i*72+k*12+(6-j)*3-border,78+j*12+dy-border,13+border*2,12+border*2,border?dy?'#af3722':ink:chrome[j]);
 }));
}
function jet(x,y,z=1,bank=0){
 const model=fleet[jets[plane].id+(bank||'')];
 const left=Math.round(x-40.5*z)+40*z,top=Math.round(y-40.5*z)+40*z;
 c.save();c.globalAlpha*=.38;
 stamp(model.shadow,x+4*z,y+6*z,z);c.restore();
 const {trail}=model;
 for(const dx of model.exhaust){
  const h=7+Math.round(2*Math.sin(clock*47+Math.sign(dx)));
  const u=left+dx*z,v=top+(model.exit+1)*z;
  box(u-2*z,v,z*5,(h-3)*z,trail.edge);
  box(u-z,v,z*3,h*z,trail.body);
  box(u,v,z,(h+2)*z,trail.hot);
  box(u-z,v,z*3,(h-5)*z,trail.hot);
  box(u,v,z,(h-2)*z,trail.core);
 }
 stamp(model.body,x,y,z);
}
function panel(y,h){
 box(0,y,fieldWidth,h,'#08132bea');box(0,y,fieldWidth,2,'#50779c');box(0,y+h-2,fieldWidth,2,'#50779c');
}
function menu(y){
 menus[state].forEach((name,i)=>{
  const active=i===cursor,Y=y+i*39;
  if(active){box(midX-158,Y-7,316,34,'#163659');label('>',midX-139+3*Math.sin(clock*9),Y,3,gold)}
  if(state==='settings'&&i<2){
   label(name,midX-108,Y,2,active?gold:white,-1);
   for(let j=0;j<10;j++)box(midX-18+j*15,Y,12,15,j<(i?prefs.fx:prefs.music)?aqua:'#354566');
  }else label(name,midX,Y,3,active?gold:white);
 });
}
function footer(text='ENTER / CONFIRM    ESC / BACK'){label(text,midX,fieldHeight-40,2,aqua)}
const digits=n=>String(n).padStart(8,'0');
const measures=[['SPEED',j=>j.speed],['SPREAD',j=>j.spread],['FIRE RATE',j=>1/j.rate]];
const ratings=measures.map(([label,value])=>{
 const max=Math.max(...jets.map(value));
 return {label,bars:jets.map(j=>Math.round(10*value(j)/max))};
});
function screens(){
 const results=state==='clear'||state==='over',next=state==='clear'&&stage<missions.length-1;
 backdrop(clock*.55,state==='select'||results?stage:0);
 if(state==='title'){
  box(0,0,fieldWidth,36,ink);label('HI '+digits(prefs.best),midX,11,2,gold);
  for(let s of [-1,1]){
   for(let i=0;i<100;i++)box(midX+s*(16+i*1.52),357+i,7+i*.16,1,'#e3ffff77');
   const wingman=jets[(plane+jets.length+s)%jets.length];
   c.save();c.translate(midX+s*236,339+Math.sin(clock*2+s)*5);c.rotate(s*.26);
   stamp(fleet[wingman.id].body,0,0,1);c.restore();
  }
  logo();box(midX-160,182,320,26,ink);label('- PACIFIC STRIKE -',midX,188,2,white);
  jet(midX,326+Math.sin(clock*2)*2,3);
  panel(416,fieldHeight-416);menu(431);footer('ARROWS / SELECT    ENTER / GO');
  c.save();
  c.font='bold 14px monospace';c.textAlign='center';c.fillStyle='#a1b7ce';
  c.fillText('© 2026 - Games dev by Gianmaria Gori',midX,fieldHeight-9);
  c.restore();return;
 }
 if(state==='pilot'){
  panel(106,424);
  label('PILOT NAME',midX,151,5,gold);
  label('A-Z / 0-9 / DASH     12 MAX',midX,219,2,aqua);
  box(192,263,480,72,ink);
  label(scores.draft||'GUEST',midX,285,4,scores.draft?white:'#7394b6');
  label('TYPE TO REPLACE    BACKSPACE / EDIT',midX,354,2);
  label(scores.enabled?(scores.share?'< PUBLIC SCORE >':'< LOCAL ONLY >'):'LOCAL ONLY',midX,407,3,gold);
  label(scores.share?'NAME AND RESULT WILL BE PUBLIC':'USE A NICKNAME',midX,461,2,aqua);
  panel(586,62);footer();return;
 }
 if(state==='scores'){
  panel(24,624);
  label('HIGH SCORES',midX,48,5,gold);
  label(scores.enabled?(scores.online?'< ONLINE >':'< LOCAL >'):'LOCAL',midX,106,3,aqua);
  function line(y,color,...values){
   values.forEach((v,i)=>label(v,[68,130,320,480,584,674][i],y,2,color,-1));
  }
  line(157,aqua,'NO','PILOT','JET','STAGE','KILLS','SCORE');
  scores.rows.forEach((r,i)=>{
   const y=191+i*32;
   if(i%2===0)box(53,y-8,758,30,'#163659');
   line(y,i===0?gold:white,String(i+1),r.name,jets.find(j=>j.id===r.jet).name.split(' ')[0],r.stage,r.kills,digits(r.score));
  });
  if(scores.notice)label(scores.notice,midX,315,2,white);
  const p=scores.stats;
  if(p&&!scores.online)label(p.name+'   RUNS '+p.games+'   KILLS '+p.total+'   BEST '+digits(p.score),midX,535,2,gold);
  footer(scores.enabled?'LEFT / RIGHT TO SWITCH    ESC / BACK':'ESC / BACK');return;
 }
 if(state==='select'){
  const j=jets[plane];
  panel(0,72);label('SELECT AIRCRAFT',midX,23,4,gold);
  for(const s of [-1,1]){
   const x=midX+s*212;
   box(x-21,181,42,50,ink);label(s<0?'<':'>',x+s*2,192,4,gold);
  }
  jet(midX,184+Math.sin(clock*3)*4,3);
  panel(308,fieldHeight-308);
  label(j.name,midX,322,4,white);
  const left=midX-250,right=midX+250;
  label('FLEET',left,368,2,aqua);
  label('PILOT',midX,368,2,aqua);
  label('PERFORMANCE',right,368,2,aqua);
  jets.forEach(({id},i)=>{
   const x=left+(i%2?50:-50),y=474+(i<2?-43:43),active=i===plane;
   box(x-46,y-39,92,78,active?gold:'#355574');
   box(x-44,y-37,88,74,active?'#185179':'#102744');
   stamp(fleet[id].body,x,y,1);
   if(active)box(x-14,y+36,28,5,gold);
  });
  box(midX-82,392,164,164,'#50779c');
  stamp(pilots[j.id],midX,474);
  for(const s of [-1,1])for(const t of [-1,1]){
   box(midX+s*74-10,474+t*82-2,20,4,gold);
   box(midX+s*82-2,474+t*74-10,4,20,gold);
  }
  const {name,flag}=pilotProfiles[j.id];
  const nameWidth=name?(name.length*6-1)*3+12:0;
  stamp(flag,midX-nameWidth/2,575,1);
  if(name)label(name,midX+(flag.width+12)/2,565,3,white);
  ratings.forEach((v,i)=>{
   const y=398+i*58;
   label(v.label,right-93,y,2,white,-1);
   for(let k=0;k<10;k++)box(right-93+19*k,y+22,15,14,k<v.bars[plane]?gold:'#304468');
  });
  box(0,593,fieldWidth,26,ink);
  label('STAGE '+(stage+1)+' / '+missions[stage].name,midX,599,2,gold);
  label('L/R JET   UP/DOWN STAGE   ENTER FLY',midX,625,2,aqua);return;
 }
 panel(98,448);
 if(state==='controls'){
  label('FLIGHT MANUAL',midX,133,4,gold);
  ['MOVE       WASD / ARROWS','FIRE           AUTOMATIC','BOMB               SPACE','PAUSE            ESC / P','MUTE                   M','P   POWER / LV5 MISSILES','P          LV6 RED SHOTS','B             EXTRA BOMB','R          RAPID FIRE 8S','S              SHIELD 5S'].forEach((v,i)=>label(v,midX,192+29*i,2,pickups[v[0]]&&i>4?pickups[v[0]]:white));
  stamp(sprites.heart,midX-132,489);
  label('+1 LIFE    MAX 3',midX+36,482,2,pickups.heart);
  label('KEEP WINGS AND BODY CLEAR',midX,520,2,gold);
 }else if(state==='settings'){
  label('AUDIO',midX,156,5,gold);menu(262);label('LEFT / RIGHT TO ADJUST',midX,454,2,aqua);
 }else{
  label(state==='over'?'GAME OVER':next?'STAGE CLEAR':'MISSION CLEAR',midX,138,5,gold);
  label((stage+1)+' / '+g.mission.name,midX,196,2,white);
  label(jets[plane].name,midX,228,3,aqua);
  label('KILLS    '+String(g.kills).padStart(3,'0'),midX,286,3);
  label('SCORE '+digits(g.score),midX,332,3);
  label('BEST  '+digits(prefs.best),midX,378,3,gold);
  if(!next){
   label(scores.name+'   PERSONAL BEST '+digits(scores.stats.score),midX,430,2,white);
   label(scores.status,midX,463,2,aqua);
  }
  if(next){
   label('NEXT / '+missions[stage+1].name,midX,436,2,gold);
   label('+',midX-144,466);stamp(instruments.heart,midX-122,473);
   label('+',midX-90,466);stamp(instruments.bomb,midX-68,473);stamp(instruments.bomb,midX-42,473);
   label('POWER RESET',midX+54,466);
  }
  if(age>1)label(next?'ENTER / CONTINUE':'ENTER / FLY AGAIN',midX,500,2,aqua);
 }
 box(0,fieldHeight-62,fieldWidth,62,ink);footer(state==='over'||state==='clear'?'ESC / TITLE':'ENTER OR ESC / BACK');
}
function drawEnemy(e){
 const x=Math.round(e.x),y=Math.round(e.y);
 if(e.type==='ship'){
  for(let i=0;i<40;i++)for(let s of [-1,1])box(x+s*(13+i*.33),y-i,3,2,'#a2fdfb88');
 }
 if(!e.part&&!['ship','rotor','crawler'].includes(e.type)){
  const d=stage?2:e.type==='wing'?8:6;
  for(let s of [-1,1])box(x+s*d-1,y-e.h-9,3,6+Math.floor(Math.sin(g.t*41)*2),gold);
 }
 if(e.type==='phantom'||e.type==='thunder'){
  for(const s of [-1,1])for(let i=0;i<5;i++)box(x+s*14-1,y-e.h-9*i,2,9,['#edfaff88','#edfaff66','#edfaff44','#edfaff22','#edfaff11'][i]);
 }
 if(e.lock)c.globalAlpha=.32;
 stamp(squadrons[stage][e.type],x,y);
 if(e.lock)c.globalAlpha=1;
 if(e.type==='rotor'){
  c.save();c.translate(x,y);c.rotate(g.t*35);
  box(-25,-1,50,3,'#ecffffaa');box(-1,-25,3,50,'#ecffffaa');box(-3,-3,6,6,ink);c.restore();
 }
 if(e.flash>0){c.globalAlpha=.6;stamp(sprites.fire,x,y,1);c.globalAlpha=1}
}
function drawMissile(m){
 for(let i=m.trail.length-1;i>=1;i--){
  const a=m.trail[m.trail.length-1-i];
  if(i>=4)box(a.x-4,a.y-4,8,8,i<6?'#ffdfa688':i<8?'#dce4f266':'#c3d6ea33');
  else stamp(sprites.plume,a.x,a.y,1.35-i*.16);
 }
 c.save();c.translate(Math.round(m.x),Math.round(m.y));c.rotate(m.angle);
 stamp(sprites.missile,0,0);c.restore();
}
function drawBlast(){
 const {x,y}=g.blast,t=1-g.wave/bombDuration;
 const r=t*Math.hypot(fieldWidth,fieldHeight);
 c.save();c.translate(Math.round(x),Math.round(y));
 c.globalAlpha=1-t;
 c.beginPath();c.arc(0,0,r,0,tau);
 c.strokeStyle='#38eaff55';c.lineWidth=18;c.stroke();
 c.strokeStyle='#ceffff';c.lineWidth=4;c.stroke();
 for(let i=0;i<42;i++){
  const angle=i*2.4,d=(1-(1-t)**3)*(100+i%7*26);
  const dx=Math.cos(angle),dy=Math.sin(angle);
  box(dx*d-2,dy*d-2,4,4,i%2?white:gold);
  box(dx*(d-7),dy*(d-7),3,3,'#ff7326');
 }
 c.globalAlpha=Math.min(1,(1-t)*1.6);
 stamp(blastFrames[Math.floor(t*blastFrames.length)],0,0,3);
 c.restore();
}
function scene(){
 if(stage===0)sea(g.t,true,g.boss);
 else if(stage===1&&g.boss){
  const elapsed=g.t-g.mission.duration;
  const age=(elapsed-Math.PI/10)%(Math.PI/5);
  const shake=age>0&&elapsed<3.1?Math.round(5*Math.sin(age*69)*Math.max(0,1-age*4)):0;
  backdrop(g.t+shake/54,stage);
  titanLanding(g.t);
 }else backdrop(g.t,stage);
 if(stage===3&&g.p.lives)drawCondensation(g.p,g.t);
 for(const a of g.strikes)drawStrike(a,g.t);
 const p=g.p,b=g.boss;
 if(b&&(state!=='finish'||age<2.6)){
  if(stage===0&&b.phase===0)surfaceKraken(b,g.t-g.mission.duration);
  else drawBoss(b);
 }
 for(const e of g.enemies)if(!e.part)drawEnemy(e);
 for(const a of g.shots)stamp(boltSprite(a.v,a.charged),a.x,a.y,1);
 for(const m of g.missiles)drawMissile(m);
 for(const a of g.dust){
  if(a.size===2)box(a.x,a.y,3,3,a.life>.2?white:gold);
  else{
   const f=a.life/a.max;c.globalAlpha=Math.min(.91,f*2);
   if(f<.4)box(a.x-5,a.y-5,10,10,'#4b4354');
   else stamp(sprites.fire,a.x,a.y,Math.ceil(a.size*f/7));
   c.globalAlpha=1;
  }
 }
 if(g.wave>0)drawBlast();
 for(const a of g.items)stamp(sprites[a.type],a.x,a.y);
 if(p.lives){
  if(p.safe>0&&p.shield<1&&Math.floor(clock*12)%2)c.globalAlpha=.48;
  jet(p.x,p.y,1,Math.round(p.bank));c.globalAlpha=1;
  if(p.cd>.075&&state!=='finish')for(let s of [-1,1])stamp(sprites.fire,p.x+s*7,p.y-17,.65);
 }
 for(const a of g.danger){
  if(!a.trail)continue;
  for(let i=a.trail;i>0;i--){
   const x=a.x-a.v*i/50,y=a.y-a.w*i/50;
   box(x-4,y-4,9,9,stage?'#ff5005':'#e51672');
   box(x-1,y-1,3,3,white);
  }
 }
 for(const a of g.danger)stamp(sprites[a.round],a.x,a.y);
 if(p.lives&&p.safe>0){
  const count=p.shield?32:12;
  for(let i=0;i<count;i++){
   const angle=i*tau/count+clock*3;
   box(p.x+36*Math.sin(angle),p.y+36*Math.cos(angle),3,3,p.shield?pickups.S:aqua);
  }
 }
}
// Move the old top margin below the scene without changing flight coordinates.
const hudHeight=fieldTop;
function flightPanel(){
 const p=g.p,top=fieldHeight-hudHeight,y=top+17;
 box(0,top,fieldWidth,hudHeight,ink);
 box(0,top,fieldWidth,2,'#50779c');
 for(const x of [188,316,444,624,730])box(x,y-10,2,20,'#304766');
 stamp(instruments.star,22,y);
 label(digits(g.score),44,y-7,2,white,-1);
 if(g.combo>0)label('X'+g.chain,163,y-7,2,gold);
 label('STAGE '+(stage+1)+'/'+missions.length,253,y-7,2,aqua);

 // Fixed positions keep the other reserves still when one runs out.
 for(let i=0;i<p.lives;i++)stamp(instruments.heart,339+i*28,y);
 for(let i=0;i<p.bombs;i++)stamp(instruments.bomb,466+i*28,y);
 for(let i=0;i<p.power;i++)stamp(instruments.power,638+i*16,y);
 function timer(key,x,remaining,seconds){
  const dim='#354a69';
  label(key,x,y-7,2,remaining?pickups[key]:dim,-1);
  for(let i=0;i<seconds;i++)box(x+16+i*5,y-6,4,12,i<remaining?pickups[key]:dim);
 }
 timer('R',742,p.rapid,8);
 timer('S',811,p.shield,5);
}
function draw(){
 if(!['play','pause','finish','dying'].includes(state))screens();
 else{
  c.save();
  if(g.shake>0){box(0,0,fieldWidth,fieldHeight,ink);c.translate(Math.round(Math.sin(clock*110)*g.shake),Math.round(Math.cos(clock*137)*g.shake))}
  c.translate(0,-hudHeight);
  scene();c.restore();
  flightPanel();
  if(g.boss){
   box(0,0,fieldWidth,23,ink);label(g.mission.boss+' '+g.boss.phase,9,5,2,white,-1);
   box(116,6,fieldWidth-126,11,'#443149');box(116,6,(fieldWidth-126)*Math.max(0,g.boss.parts[2].hp/g.mission.hp),11,red);
  }else if(g.warn){panel(142,128);label('WARNING',midX,160,7,Math.sin(clock*15)>0?red:gold);label(g.mission.boss+' APPROACHING',midX,232,2)}
  if(state==='pause'){panel(185,270);label('PAUSED',midX,218,5,gold);menu(299)}
 }
 if(prefs.mute)label('MUTE',fieldWidth-37,60,2,gold);
}
