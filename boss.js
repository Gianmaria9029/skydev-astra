'use strict';
function spawnBoss(){
 const parts=[-1,1,0].map(side=>({
  side,part:true,core:!side,round:side?1:0,hp:side?74:g.mission.hp,
  w:side?28:37,h:side?29:41,x:midX,y:-120,flash:0,lock:true
 }));
 g.boss={x:midX,y:-120,parts,phase:0,cd:1,count:0,step:0,sweep:0};
 g.enemies.push(...parts);
}
function titanOffset(t){return 145*Math.sin((t-.09*Math.sin(t*10))*.68)}
function platform(dt){
 const b=g.boss,t=g.t-g.mission.duration,core=b.parts[2];
 const health=core.hp/g.mission.hp;
 b.phase=t<3?0:health>2/3?1:health>1/3?2:3;
 const entry=clamp(t/3,0,1);
 b.y=172-292*(1-entry)**2;
 let offset=0,span=112;
 if(stage===0){
  offset=170*Math.sin(t*.51);
  b.y+=5*Math.sin(t*2);
 }else if(stage===1){
  b.step=Math.sin(t*5);
  offset=titanOffset(t);
  b.y+=5*b.step*b.step;
  span=88;
 }else if(stage===3){
  offset=194*Math.sin(t*.59);
  b.y+=22*Math.sin(t*1.18);
  span=136;
  if(b.phase===3)for(const part of b.parts){
   if(part.side&&!part.dead){part.dead=true;burst(part.x,part.y,32)}
  }
 }else{
  offset=164*Math.tanh(1.7*Math.sin(t*.93));
  b.y+=25+14*Math.cos(t*1.86);
  if(b.phase===3)b.sweep=Math.min(1,b.sweep+dt*1.8);
  span=110;
 }
 b.x=midX+entry*offset;
 for(const a of b.parts){
  a.x=b.x+a.side*span;
  a.y=b.y+(a.side?[0,5,-10,0][stage]:0);
  a.lock=t<3;
 }
 if(t<3)return;
 b.cd-=dt;
 if(b.cd>0)return;
 const i=b.count++;
 for(const a of b.parts)if(a.side&&!a.dead){
  if(stage===0){
   for(const dx of [-20,20]){
    const x=a.x+dx;
    const aim=clamp(Math.atan2(g.p.x-x,g.p.y-a.y),-.85,.85);
    shoot({x:x+44*Math.sin(aim),y:a.y+44*Math.cos(aim),round:1},aim,150);
   }
  }else if(stage===1){
   fan({x:a.x,y:b.y+82,round:1},3,.14,169);
  }else if(stage===3){
   fan(a,3,.18,155);
   if(b.phase===1&&i%4===0)launchDrones(a);
  }else fan(a,2,.19,141);
 }
 if(stage===0){
  if(i%2===0)fan(core,7+b.phase*2,.21,128+b.phase*6,.28*Math.sin(i));
  else{
   const aim=Math.atan2(g.p.x-b.x,g.p.y-b.y);
   for(let j=0;j<2+b.phase;j++)shoot(core,aim+(j-(1+b.phase)/2)*.17,196,5);
  }
  b.cd=[0,1.32,1.04,.8][b.phase];
 }else if(stage===1){
  // Leave a moving corridor between the rows of shells.
  const gap=Math.round(3*Math.sin(i*1.7));
  for(let lane=-6;lane<=6;lane++){
   if(Math.abs(lane-gap)<=1)continue;
   shoot({x:b.x+lane*28,y:b.y,round:0},lane*.072,142+b.phase*9);
  }
  if(b.phase>1)fan(core,b.phase,.16,192);
  b.cd=[0,1.38,1.13,.91][b.phase];
 }else if(stage===3){
  if(b.phase===1)fan(core,7,.22,132,0);
  else if(b.phase===2){
   if(i%3===0)discharge(g.p.x,true);
   fan(core,5,.18,160);
  }else{
   for(let j=0;j<9;j++)shoot(core,j*tau/9+i*.23,144);
  }
  b.cd=[0,1.35,1.12,.46][b.phase];
 }else{
  const n=14+b.phase*3;
  for(let j=0;j<n;j++)shoot(core,j*tau/n+i*.31,122);
  const sweep=.41*Math.sin(i*.85);
  for(let j=0;j<=b.phase;j++)shoot(core,sweep+(j-b.phase/2)*.18,205,9);
  b.cd=[0,1.34,1.08,.82][b.phase];
 }
}
