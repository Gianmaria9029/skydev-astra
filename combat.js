'use strict';
// Speed and spread in pixels per second, rate in seconds between volleys.
const jets=[
 {id:'cat',name:'F-14 TOMCAT',speed:246,rate:.120,spread:120},
 {id:'raptor',name:'F-22 RAPTOR',speed:155,rate:.084,spread:150},
 {id:'eagle',name:'F-15 EAGLE',speed:187,rate:.105,spread:135},
 {id:'fulcrum',name:'MIG-29 FULCRUM',speed:159,rate:.119,spread:135}
];
// Inset strips in flight pixels [top, bottom, half-width, optional central gap per side].
const airframes={
 cat:    [[-33,-17,2],[-17,-8,5],[-8,3,11],[3,12,14],[12,19,18],[19,27,10],[24,29,16,4]],
 raptor: [[-32,-21,2],[-21,-13,5],[-13,-5,9],[-5,3,15],[3,12,22],[12,16,16],[16,26,13],[21,28,16,8],[28,32,12,9]],
 eagle:  [[-33,-14,2],[-14,-4,8],[-4,5,13],[5,14,21],[14,24,9],[24,30,15]],
 fulcrum:[[-32,-30,1],[-30,-16,2],[-16,-7,5],[-7,2,9],[2,6,14],[6,13,20],[13,24,9],[21,26,14,3],[26,29,7,3]]
};
function bankScale(bank,side){return bank?(side===bank ? .73 : .93):1}
// Distance from a round (radius r) or enemy box (half extents w,h) to each strip.
function touchesJet(dx,dy,r,w=0,h=0){
 if(Math.abs(dy)>40+h+r||Math.abs(dx)>40+w+r)return false;
 const scale=bankScale(Math.round(g.p.bank),Math.sign(dx)),x=Math.abs(dx);
 for(const [top,bottom,width,inner=0] of airframes[jets[plane].id]){
  const gapY=Math.max(0,top-dy-h,dy-bottom-h);
  if(gapY>r)continue;
  const gapX=Math.max(0,x-Math.round(width*scale)-w,Math.round(inner*scale)-x-w);
  if(gapX*gapX+gapY*gapY<=r*r)return true;
 }
 return false;
}
const shotSpeed=580,gunLevels=4,missilePower=gunLevels+1,maxPower=missilePower+1,bombDuration=.8;
function flight(dt){
 const p=g.p,j=jets[plane],dx=held.has('right')-held.has('left'),dy=held.has('down')-held.has('up');
 const speed=j.speed*dt/(dx&&dy?Math.SQRT2:1);
 p.x=clamp(p.x+dx*speed*laneScale,26,fieldWidth-26);p.y=clamp(p.y+dy*speed,68,fieldHeight-38);
 p.bank+=clamp(dx-p.bank,-dt*9,dt*9);
 p.safe-=dt;p.rapid=Math.max(0,p.rapid-dt);p.shield=Math.max(0,p.shield-dt);
 p.cd-=dt;
 if(p.cd<=0){
  p.cd+=j.rate*(p.rapid>0?.65:1);sound('fire');
  const charged=p.power===maxPower;
  for(const s of [-1,1]){
   g.shots.push({x:p.x+s*6,y:p.y-17,v:0,r:charged?5:4,charged});
   for(let i=1;i<Math.min(p.power,gunLevels);i++)g.shots.push({x:p.x+s*(9+i*3),y:p.y-7,v:s*i*j.spread*.56,r:charged?4:3,charged});
  }
 }
}
function targetable(e){
 return !e.dead&&!e.lock&&e.x>=0&&e.x<=fieldWidth&&e.y>=fieldTop&&e.y<fieldHeight;
}
function nearestTarget(x,y,skip){
 let best=null,dist=Infinity;
 for(const e of g.enemies){
  if(e===skip||!targetable(e))continue;
  const d=(e.x-x)**2+(e.y-y)**2;
  if(d<dist){best=e;dist=d}
 }
 return best;
}
function updateMissiles(dt){
 const p=g.p;
 p.missileCd=Math.max(0,p.missileCd-dt);
 if(p.power>=missilePower&&!p.missileCd){
  const left=nearestTarget(p.x-20,p.y);
  if(left){
   // Split the pair across two targets when possible.
   const right=nearestTarget(p.x+20,p.y,left)||left;
   for(const s of [-1,1])g.missiles.push({
    x:p.x+s*20,y:p.y+5,r:5,angle:s*.83,target:s<0?left:right,life:2.5,trail:[]
   });
   p.missileCd=1.2;sound('missile');
  }
 }
 if(!g.missiles.length)return;
 for(const m of g.missiles){
  m.life-=dt;
  if(!m.target||!targetable(m.target))m.target=nearestTarget(m.x,m.y);
  if(m.target){
   const dx=m.target.x-m.x,dy=m.target.y-m.y;
   const turn=Math.atan2(dx,-dy)-m.angle;
   // Close the last gap directly so the missile cannot circle a nearby target.
   const arc=Math.hypot(dx,dy)<64?Math.PI:dt*7;
   m.angle+=clamp(Math.atan2(Math.sin(turn),Math.cos(turn)),-arc,arc);
  }
  m.trail.push({x:m.x,y:m.y});
  if(m.trail.length>9)m.trail.shift();
  m.x+=Math.sin(m.angle)*460*dt;m.y-=Math.cos(m.angle)*460*dt;
  for(const e of g.enemies)if(targetable(e)&&hit(m,e)){
   hurt(e,4);m.life=0;
   if(state!=='play')return;
   if(!e.dead)for(let i=0;i<5;i++)spark(m.x,m.y);
   break;
  }
 }
 g.missiles=g.missiles.filter(m=>m.life>0&&(m.target||visible(m)));
}
function score(n){
 g.score+=n;
 if(g.score>prefs.best){prefs.best=g.score;save()}
}
function bomb(){
 const p=g.p;if(!p.bombs||g.wave>0)return;
 p.bombs--;p.safe=Math.max(p.safe,1.8);g.wave=bombDuration;g.blast={x:p.x,y:p.y};g.shake=5;sound('bomb');
 g.danger.length=0;g.strikes.length=0;
 for(const e of g.enemies)if(e.y>0&&!e.dead)hurt(e,e.part?32:25);
}
function shoot(e,angle,speed=130,trail=0){
 if(g.wave>0||e.y<8||e.y>fieldHeight-75||Math.hypot(e.x-g.p.x,e.y-g.p.y)<86)return;
 const round=g.mission.rounds[e.round??0];
 g.danger.push({x:e.x,y:e.y,v:Math.sin(angle)*speed,w:Math.cos(angle)*speed,r:8,round,trail});
}
function fan(e,n,step,speed,base=Math.atan2(g.p.x-e.x,g.p.y-e.y)){
 for(let i=0;i<n;i++)shoot(e,base+(i-(n-1)/2)*step,speed);
}
function hurt(e,n){
 if(e.dead||e.lock)return;
 e.flash=.055;e.hp-=n;
 if(e.hp>0){if(n===1){spark(e.x,e.y+e.h);if(e.hp%4===0)sound('hit')}return}
 e.dead=true;burst(e.x,e.y,e.w);sound('boom');
 g.chain=g.combo?Math.min(5,g.chain+1):1;g.combo=2;g.kills++;g.stageKills++;
 score(e.part?5000:e.value*g.chain);
 if(e.core){
  score(20000+5000*g.p.lives);g.strikes=[];g.danger=[];g.shots=[];g.missiles=[];g.items=[];go('finish');return;
 }
 const {interval,rewards}=g.mission;
 const bonus=g.stageKills%interval===2?rewards[Math.floor(g.stageKills/interval)%rewards.length]:null;
 const type=e.drop||bonus||(!e.part&&g.p.lives<maxLives&&g.heartRoll()<.003?'heart':null);
 if(type)g.items.push({x:clamp(e.x,16,fieldWidth-16),y:e.y,type});
}
function hit(o,e){
 return Math.abs(o.x-e.x)<e.w+o.r&&Math.abs(o.y-e.y)<e.h+o.r;
}
function damage(){
 const p=g.p;if(p.safe>0||state!=='play')return;
 burst(p.x,p.y,32);sound('bomb');g.danger.length=0;
 if(--p.lives===0){g.missiles=[];go('dying');return}
 Object.assign(p,{safe:3.2,...launch,power:Math.max(1,p.power-1),bombs:Math.max(2,p.bombs)});
}
function collide(dt){
 const p=g.p;
 for(const b of g.shots){
  b.x+=b.v*dt;b.y-=shotSpeed*dt;
  for(const e of g.enemies)if(!e.dead&&hit(b,e)){
   hurt(e,1);b.y=-100;break;
  }
 }
 if(state!=='play')return;
 updateMissiles(dt);
 if(state!=='play')return;
 for(const b of g.danger){
  b.x+=b.v*dt;b.y+=b.w*dt;
  if(p.safe>0)continue;
  if(touchesJet(b.x-p.x,b.y-p.y,b.r))damage();
  for(let i=1;i<=b.trail&&p.safe<=0;i++){
   if(touchesJet(b.x-p.x-b.v*i/50,b.y-p.y-b.w*i/50,4))damage();
  }
 }
 for(const a of g.strikes)if(a.delay<=0&&touchesJet(a.x-p.x,0,0,strikeWidth/2,40))damage();
 for(const e of g.enemies)if(!e.dead&&(!e.lock||e.part)&&p.safe<=0&&touchesJet(e.x-p.x,e.y-p.y,0,e.w,e.h))damage();
 for(const a of g.items){
  a.y+=88*dt;
  const d=Math.hypot(a.x-p.x,a.y-p.y);
  if(d<80){a.x+=(p.x-a.x)*dt*6;a.y+=(p.y-a.y)*dt*6}
  if(d<26&&p.lives>0){
   if(a.type==='heart')p.lives=Math.min(maxLives,p.lives+1);
   else if(a.type==='P')p.power=Math.min(maxPower,p.power+1);
   else if(a.type==='B')p.bombs=Math.min(6,p.bombs+1);
   else if(a.type==='R')p.rapid=8;
   else if(a.type==='S'){p.shield=5;p.safe=Math.max(p.safe,p.shield)}
   score(g.mission.bonus);sound('up');a.y=800;
  }
 }
 g.items=g.items.filter(a=>a.y<fieldHeight+20);
 g.shots=g.shots.filter(visible);g.danger=g.danger.filter(visible);
 g.enemies=g.enemies.filter(e=>!e.dead&&e.y<fieldHeight+80&&e.x>-100&&e.x<fieldWidth+100);
}
const visible=b=>b.x>-16&&b.x<fieldWidth+16&&b.y>-30&&b.y<fieldHeight+20;
const visual=generator(990);
function spark(x,y){g.dust.push({x,y,v:visual()*150-75,w:80*visual(),life:.15,max:.15,size:2})}
function burst(x,y,size){
 g.shake=Math.max(g.shake,Math.min(5,size/7));
 for(let i=0;i<Math.min(50,size);i++){
  const a=visual()*tau,s=visual()*158,t=.22+visual()*.55;
  g.dust.push({x,y,v:Math.cos(a)*s,w:Math.sin(a)*s,life:t,max:t,size:i%4?2:Math.ceil(size/14)*7});
 }
}
function effects(dt){
 g.shake=Math.max(0,g.shake-dt*14);
 for(const a of g.dust){a.x+=a.v*dt;a.y+=a.w*dt;a.life-=dt}
 g.dust=g.dust.filter(a=>a.life>0);
}
