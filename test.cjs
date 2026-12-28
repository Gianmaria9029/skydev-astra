const fs=require('node:fs'),vm=require('node:vm');
const ctx={console,assert:require('node:assert/strict'),localStorage:{},sound(){}};
const code=['core','scores','combat','level','boss'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n');
vm.runInNewContext(code+`
Math.random=generator(100);
assert.equal(state,'title');key('enter');
assert.equal(state,'pilot');key('m');key('a');key('x');key('enter');
assert.equal(scores.name,'MAX');assert.equal(prefs.mute,false);
assert.deepEqual(jets.map(j=>j.id),['cat','raptor','eagle','fulcrum']);
key('left');assert.equal(plane,jets.length-1);
for(let i=0;i<jets.length;i++){key('right');assert.equal(plane,i)}
key('right');assert.equal(plane,0);key('right');key('enter');
const step=()=>tick(1/60);
assert.equal(fieldWidth*3,fieldHeight*4);assert.equal(g.p.x,fieldWidth/2);
held.add('right');step();assert(g.p.x>midX);assert.equal(g.shots.length,2);
key('p');const t=g.t;step();assert.equal(g.t,t);key('escape');assert.equal(state,'play');
g.p.x=20;for(let i=0;i<100;i++)step();assert.equal(g.next,5);assert(g.enemies[0].y>g.enemies[1].y);
const p=g.p;p.safe=0;g.danger.push({x:p.x,y:p.y,v:0,w:0,r:5});step();assert.equal(p.lives,2);damage();assert.equal(p.lives,2);
g.items.push({x:p.x,y:p.y,type:'P'});step();assert.equal(p.power,2);
const e=g.enemies[0];e.hp=1;e.drop='B';g.shots.push({x:e.x,y:e.y+10,v:0,r:3});step();
assert(e.dead);assert.equal(g.score,600);assert.equal(g.items[0].type,'B');
g.danger.push({});key(' ');assert.equal(g.danger.length,0);assert.equal(p.bombs,2);
for(let i=0;i<2;i++){p.safe=0;damage()}
for(let i=0;i<160;i++)step();assert.equal(state,'over');key('enter');key('enter');
assert.equal(g.score,0);assert.equal(g.p.lives,3);
g.shots.push({x:20,y:-40,r:1,v:0});step();assert(g.shots.every(visible));
key('p');key('down');key('enter');assert.equal(g.t,0);assert.equal(g.shots.length,0);
go('settings');key('right');assert.equal(JSON.parse(localStorage.skydev).music,6);
start();spawnBoss();g.t=184;platform(1/60);hurt(g.boss.parts[0],74);
assert.equal(g.boss.parts[0].dead,true);assert.equal(g.boss.parts[2].hp,310);
go('select');key('up');assert.equal(stage,3);key('enter');assert.equal(g.p.power,2);
discharge(midX,false);g.p.safe=0;for(let i=0;i<85;i++)step();assert.equal(g.p.lives,3);
key('p');const delay=g.strikes[0].delay;step();assert.equal(g.strikes[0].delay,delay);key('p');
for(let i=0;i<12;i++)step();assert.equal(g.p.lives,2);
discharge(midX,true);bomb();assert.equal(g.strikes.length,0);go('select');key('down');key('down');key('enter');
assert.equal(stage,1);assert.equal(g.p.power,2);
const original=new Set(missions[0].waves.map(e=>e.type));
assert(missions[1].waves.every(e=>!original.has(e.type)));
for(const m of missions.slice(1)){
 assert(m.waves.length/m.duration>missions[0].waves.length/missions[0].duration);
 assert(m.interval<missions[0].interval);assert(m.bonus>missions[0].bonus);
 assert.equal(new Set(m.rounds).size,2);assert(!m.rounds.includes('bullet'));
}
for(const type of ['S','R'])g.items.push({type,x:g.p.x,y:g.p.y});
step();assert.equal(g.score,1500);assert.equal(g.p.shield,5);assert.equal(g.p.rapid,8);
key('p');step();assert.equal(g.p.rapid,8);key('p');
g.p.cd=0;step();assert(g.p.cd<jets[plane].rate*.65);
for(let i=0;i<298;i++)step();
damage();assert.equal(g.p.lives,3);
step();step();assert.equal(g.p.shield,0);damage();assert.equal(g.p.lives,2);
for(let i=0;i<180;i++)step();
assert.equal(g.p.rapid,0);
key('p');key('down');key('enter');assert.equal(stage,1);assert.equal(g.score,0);
assert.equal(g.p.rapid,0);assert.equal(g.p.shield,0);
go('select');key('up');assert.equal(stage,0);
// The fifth pickup tier adds a pair of seekers without widening the gun volley.
start();g.p.power=4;
const dummy=x=>({x,y:280,w:12,h:12,hp:20,value:100});
const first=dummy(midX-140),second=dummy(midX+140),locked=dummy(midX);
locked.lock=true;g.enemies.push(first,second,locked);
g.items.push({...launch,type:'P'});collide(1/60);
assert.equal(g.p.power,5);assert.equal(g.missiles.length,0);
g.items.push({...launch,type:'P'});collide(1/60);
assert.equal(g.p.power,6);assert.equal(g.missiles.length,2);
g.items.push({...launch,type:'P'});collide(1/60);assert.equal(g.p.power,6);
assert.equal(g.missiles[0].target,first);assert.equal(g.missiles[1].target,second);
flight(1/60);assert.equal(g.shots.length,8);
assert(g.shots.every(b=>b.charged&&b.r===(b.v?4:5)));g.shots=[];
first.dead=true;collide(1/60);
assert.equal(g.missiles[0].target,second);
for(let i=0;i<65;i++){second.x-=1;collide(1/60)}
assert.equal(second.hp,12);assert.equal(locked.hp,20);assert.equal(g.missiles.length,0);
for(let i=0;i<10;i++)collide(1/60);
assert.equal(g.missiles.length,2);
g.p.safe=0;damage();assert.equal(g.p.power,5);
g.p.cd=0;flight(1/60);assert(g.shots.every(b=>!b.charged&&b.r===(b.v?3:4)));g.shots=[];
g.p.safe=0;damage();assert.equal(g.p.power,4);
for(let i=0;i<160;i++)collide(1/60);
assert.equal(g.missiles.length,0);assert.equal(second.hp,4);
start();g.p.power=5;step();assert.equal(g.missiles.length,0);
key(' ');key(' ');assert.equal(g.p.bombs,2);
held.add('right');step();assert.notEqual(g.p.x,g.blast.x);assert.deepEqual(g.blast,launch);
const duration=g.wave;key('p');step();assert.equal(g.wave,duration);key('p');
for(let i=0;i<48;i++)step();assert.equal(g.wave,0);
start();assert.equal(g.blast,null);assert.equal(g.p.missileCd,0);
spawnBoss();g.boss.parts[2].lock=false;g.boss.parts[2].y=130;g.boss.parts[2].hp=1;
bomb();assert.equal(state,'finish');
for(let i=0;i<50;i++)step();assert.equal(g.wave,0);
function checkContacts(){
 const [,w,h]=units.dart;
 function impact(dx,dy,enemy=false,bank=0){
  start();
  const p=g.p;p.safe=0;p.bank=bank;
  if(enemy)g.enemies.push({x:p.x+dx,y:p.y+dy,w,h});
  else{
   shoot({x:p.x+dx,y:p.y-100},0,180);
   g.danger[0].y=p.y+dy-3;
  }
  collide(1/60);
  return p.lives;
 }
 for(const [x,y] of [[0,-30],[-16,10],[16,10],[6,24]])assert.equal(impact(x,y),2);
 assert.equal(impact(20,-23),3);
 assert.equal(impact(0,44),3);
 assert.equal(impact(0,-36,true),2);
 assert.equal(impact(26,9,true),2);
 assert.equal(impact(40,9,true),3);
 if(jets[plane].id==='raptor'){
  for(const s of [-1,1]){
   assert.equal(impact(s*26,8,false,s),3);
   assert.equal(impact(s*26,8,false,-s),2);
  }
 }
 start();
 g.enemies.push({x:g.p.x,y:g.p.y,w,h,hp:30});
 collide(1/60);assert.equal(g.p.lives,3);
 g.p.safe=0;bomb();collide(1/60);assert.equal(g.p.lives,3);assert.equal(g.enemies[0].hp,5);
 g.p.safe=0;g.danger.push({x:g.p.x,y:g.p.y,v:0,w:0,r:8});
 collide(1/60);collide(1/60);assert.equal(g.p.lives,2);
 // A moving round aimed off-center must hit the wing after launch protection expires.
 start();
 shoot({x:g.p.x+16,y:100},0,180);
 for(let i=0;i<120;i++)step();
 assert.equal(g.p.lives,3);
 for(let i=0;i<35;i++)step();
 assert.equal(g.p.lives,2);
}
{
 start();
 const kill=()=>hurt({...launch,hp:1,w:12,value:100},1);
 g.heartRoll=()=>0;
 kill();assert.equal(g.items.length,0);
 g.p.lives=1;
 kill();assert.equal(g.items[0].type,g.mission.rewards[0]);g.items=[];
 g.heartRoll=()=>.003;
 kill();assert.equal(g.items.length,0);
 g.heartRoll=()=>.00299;
 kill();assert.equal(g.items[0].type,'heart');
 collide(0);assert.equal(g.p.lives,2);
 for(let i=0;i<2;i++){
  g.items.push({...launch,type:'heart'});collide(0);assert.equal(g.p.lives,3);
 }
 start(g);assert.equal(g.p.lives,3);
 g.p.lives=1;g.p.safe=0;g.items.push({...launch,type:'heart'});
 g.danger.push({...launch,v:0,w:0,r:5});collide(0);
 assert.equal(g.p.lives,0);assert.equal(state,'dying');
}
// Look ahead along each possible horizontal path. Bomb only when all are blocked.
function steer(p,j,target){
 // Collect upgrades and defensive supplies when they come within reach.
 const pickup=g.items.find(a=>a.y<=p.y&&p.y-a.y<160&&
  (a.type==='P'&&p.power<maxPower||a.type==='heart'||a.type==='S'||a.type==='B'&&p.bombs<6));
 if(pickup)target=pickup.x;
 const lane=g.strikes.find(a=>Math.abs(a.x-p.x)<58);
 if(lane)target=lane.x+(lane.x>fieldWidth-80||lane.x>80&&p.x<lane.x?-75:75);
 else if(g.strikes.some(a=>Math.abs(a.x-p.x)<80&&(target-a.x)*(p.x-a.x)<=0))target=p.x;
 const dir=Math.abs(p.x-target)>j.speed*laneScale/120?Math.sign(target-p.x):0;
 const unsafe=(d,frames=16)=>g.enemies.some(e=>{
  if(e.part||Math.abs(p.y-e.y)>120)return false;
  const vx=e.pattern==='cross'?e.side*.66*e.speed*laneScale:0;
  for(let f=1;f<=frames;f++){
   const t=f/60,x=clamp(p.x+d*j.speed*laneScale*t,26,fieldWidth-26);
   if(touchesJet(e.x+vx*t-x,e.y+e.speed*t-p.y,3,e.w,e.h))return true;
  }
  return false;
 })||g.danger.some(a=>{
  if(Math.abs(p.y-a.y)>120)return false;
  for(let f=1;f<=frames;f++){
   const t=f/60,x=clamp(p.x+d*j.speed*laneScale*t,26,fieldWidth-26);
   for(let k=0;k<=a.trail;k++){
    const time=t-k/50;
    if(touchesJet(a.x+a.v*time-x,a.y+a.w*time-p.y,k?7:a.r+3))return true;
   }
  }
  return false;
 });
 let move=dir;
 if(p.safe<=0&&unsafe(dir)){
  const dodge=[16,8,...(p.bombs?[]:[4])].map(frames=>[0,-1,1].find(d=>!unsafe(d,frames))).find(d=>d!==undefined);
  if(dodge===undefined)bomb();else move=dodge;
 }
 held.clear();if(move)held.add(move>0?'right':'left');
}
for(const [i,j] of jets.entries()){
 plane=i;checkContacts();
 for(const side of ['left','right']){
  start();held.add(side);
  for(let f=0;f<120;f++)step();
  assert.equal(g.p.x,side==='left'?26:fieldWidth-26);
  assert(g.shots.some(b=>Math.abs(b.x-g.p.x)<=6));
  g.p.safe=0;damage();assert.equal(g.p.x,midX);
 }
 go('select');key('enter');
 g.p.power=4;held.add('left');step();
 assert.equal(g.p.x,midX-j.speed*laneScale/60);assert.equal(g.shots.length,8);
 assert.equal(g.shots[1].v,-j.spread*.56);
 assert.equal(g.p.cd,j.rate-1/60);
 key('p');key('down');key('enter');assert.equal(plane,i);
 for(let mission=0;mission<missions.length;mission++){
 assert.equal(stage,mission);assert.equal(g.mission,missions[mission]);
 let phases=new Set(),colors=new Set(),peak=0;
 for(let i=0;i<16000&&state!=='clear';i++){
  if(state==='play'){
   const p=g.p,b=g.boss;
   steer(p,j,b?b.x:midX+190*laneScale*Math.sin(g.t*1.18));
   if(b)phases.add(b.phase);
   for(const bullet of g.danger)colors.add(bullet.round);
  }
  step();peak=Math.max(peak,g.danger.length+g.shots.length+g.missiles.length+g.dust.length+g.enemies.length);
 }
 console.log(jets[plane].name,state,g.t,g.next,g.p.lives,g.score,peak,[...phases]);
 assert.equal(g.next,g.mission.waves.length);assert.equal(phases.size,4);assert.equal(state,'clear');assert(peak<500);
 assert.deepEqual(colors,new Set(g.mission.rounds));
 const {score,kills,p}=g;
 for(let f=0;f<65;f++)step();
 key('enter');
 if(mission<missions.length-1){
  assert.equal(state,'play');assert.equal(g.score,score);assert.equal(g.kills,kills);
  assert.equal(g.p.lives,Math.min(3,p.lives+1));assert.equal(g.p.bombs,Math.min(6,p.bombs+2));
  assert.equal(g.p.power,1);assert.equal(g.next,0);assert.equal(g.danger.length,0);assert.equal(g.missiles.length,0);
 }else{assert.equal(state,'select');assert.equal(stage,0)}
 }
}
`,ctx);
vm.runInNewContext(code+';assert.equal(prefs.music,6);assert(prefs.best>0)',{...ctx});
console.log('All assertions passed');
