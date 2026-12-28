'use strict';
// HP, collision half extents, cruise speed, points
const units={dart:[3,13,11,120,100],heavy:[12,20,15,82,300],needle:[3,10,14,207,180],
 rotor:[9,13,16,63,240],wing:[26,31,18,53,600],ship:[20,13,34,58,450],
 talon:[4,14,12,135,150],wasp:[3,10,14,214,220],crawler:[17,15,20,68,480],
 mantis:[12,20,15,91,380],ray:[23,29,17,64,750],phantom:[5,16,15,155,260],thunder:[10,16,20,105,410],
 swarm:[2,10,9,175,170],zeppelin:[31,30,27,51,950],shard:[5,13,15,167,240]};
const strikeWidth=32,strikeWarning=1.55;
const missions=[
 {name:'PACIFIC STRIKE',boss:'KRAKEN',hp:310,duration:180,rounds:['bullet','bullet'],interval:11,rewards:['P'],bonus:500},
 {name:'ASHFALL CITY',boss:'TITAN',hp:340,duration:120,rounds:['acid','plasma'],interval:8,rewards:['P','R','P','S','B'],bonus:750},
 {name:'FROST RIFT',boss:'AURORA',hp:365,duration:120,rounds:['flare','violet'],interval:7,rewards:['P','S','P','R','B'],bonus:900},
 {name:'STORM FRONT',boss:'TEMPEST',hp:405,duration:120,rounds:['spark','pulse'],interval:7,rewards:['P','R','P','S','B'],bonus:1100}
];
function schedule(mission){
 const waves=mission.waves=[];
 return function group(at,type,pattern,n=1,center=240,side=1,drop){
 for(let i=0;i<n;i++){
  const j=i-(n-1)/2,delay=pattern==='v'?Math.abs(j)*.25:pattern==='line'?0:i*.34;
  const lane=['v','line'].includes(pattern)?center+j*62:center;
  waves.push({at:at+delay,type,pattern,side,x:lane*laneScale,drop:i===0?drop:null});
 }
 };
}
{
const group=schedule(missions[0]);
group(1,'dart','v',5);group(6,'dart','sine',5,95);
group(11,'dart','line',5);group(15,'heavy','v',3);
group(21,'needle','cross',5,35);group(24,'needle','cross',5,445,-1);
group(29,'rotor','line',3,150);group(32,'dart','sine',5,365,-1);
group(38,'ship','line',1,330,1,'B');group(40,'ship','line',1,135);
group(43,'dart','v',5);group(47,'heavy','sine',3,225);
group(54,'wing','line',1,240,1,'P');group(56,'needle','v',3,88);group(59,'needle','v',3,392);
group(66,'rotor','line',4);group(69,'dart','cross',5,40);group(69,'dart','cross',5,440,-1);
group(77,'heavy','v',5);group(81,'needle','sine',6,180);
group(88,'wing','line',1,115,1,'B');group(89,'wing','line',1,365);
group(93,'dart','v',5);group(98,'needle','cross',6,445,-1);
group(105,'ship','line',1,85);group(105,'ship','line',1,395);group(107,'rotor','line',3);
group(111,'heavy','sine',4,280,-1);group(115,'needle','v',7);
group(123,'wing','line',1,230,1,'B');group(125,'dart','cross',6,35);group(129,'dart','cross',6,445,-1);
group(135,'heavy','line',5);group(138,'rotor','sine',3,140);
group(142,'needle','sine',6,360,-1);group(148,'ship','line',1,240,1,'B');
group(149,'wing','line',1,90);group(150,'wing','line',1,390);
group(154,'dart','v',7);group(158,'needle','cross',6,445,-1);
group(160,'needle','cross',6,35);group(165,'heavy','v',5);
group(169,'dart','sine',6,315,-1);group(172,'needle','v',7);
}
{
const group=schedule(missions[1]);
group(1,'talon','v',5,240,1,'R');group(5,'wasp','cross',5,35);
group(8,'wasp','cross',5,445,-1);group(12,'mantis','line',3,240,1,'P');
group(16,'crawler','line',1,104,1,'B');group(17,'crawler','line',1,376);
group(20,'talon','sine',5,240);group(25,'wasp','v',7);
group(29,'ray','line',1,240,1,'S');group(32,'talon','cross',5,440,-1);
group(36,'mantis','sine',3,160);group(39,'wasp','sine',5,350,-1);
group(44,'crawler','line',3,240,1,'R');group(47,'talon','v',5);
group(51,'wasp','cross',5,30);group(53,'wasp','cross',5,450,-1);
group(57,'ray','line',1,115,1,'B');group(58,'ray','line',1,365);
group(62,'talon','sine',6,240);group(67,'mantis','v',5,240,1,'S');
group(71,'wasp','line',7);group(75,'crawler','line',1,90);
group(75,'crawler','line',1,390,1,'B');group(78,'talon','cross',6,40);
group(81,'talon','cross',6,440,-1);group(85,'mantis','line',4,240,1,'R');
group(89,'wasp','v',7);group(93,'ray','line',1,240,1,'P');
group(95,'talon','sine',5,145);group(97,'talon','sine',5,335,-1);
group(102,'mantis','v',5,240,1,'B');group(106,'wasp','cross',6,440,-1);
group(108,'wasp','cross',6,40);group(112,'talon','v',7,240,1,'S');

}
{
const group=schedule(missions[2]);
group(1,'shard','line',5,240,1,'P');group(5,'shard','sine',6,160);
group(8,'shard','sine',6,320,-1);group(12,'ray','line',1,240,1,'R');
group(14,'wasp','v',7);group(18,'mantis','v',4);
group(22,'shard','cross',6,40);group(24,'shard','cross',6,440,-1);
group(29,'crawler','line',1,150,1,'S');group(29,'crawler','line',1,330);
group(31,'talon','v',5);group(35,'wasp','line',7);
group(38,'shard','v',7,240,1,'B');group(42,'mantis','sine',4,240,-1);
group(46,'ray','line',1,108);group(46,'ray','line',1,372,1,'R');
group(50,'wasp','cross',6,35);group(52,'wasp','cross',6,445,-1);
group(56,'shard','sine',6,240);group(61,'mantis','line',5,240,1,'S');
group(65,'shard','v',7);group(69,'talon','cross',5,30);
group(70,'talon','cross',5,450,-1);group(75,'ray','line',1,240,1,'B');
group(76,'crawler','line',1,80);group(76,'crawler','line',1,400);
group(79,'wasp','v',7);group(83,'mantis','v',4,240,1,'R');
group(87,'shard','sine',6,140);group(89,'shard','sine',6,340,-1);
group(94,'ray','line',1,150,1,'S');group(95,'ray','line',1,330);
group(98,'talon','line',6);group(102,'mantis','v',5,240,1,'B');
group(106,'wasp','cross',6,35);group(108,'wasp','cross',6,445,-1);
group(112,'shard','v',7,240,1,'R');
}
{
 const group=schedule(missions[3]);
 for(let i=0;i<3;i++){
  const t=i*20,s=i%2?-1:1,near=s>0?105:375;
  group(t+1,'phantom',['v','sine','line'][i],5,240,s,i===0?'P':'R');
  group(t+4,'swarm','split',7,near,s);
  group(t+6,'thunder','line',3,480-near,-s);
  group(t+8,'zeppelin','line',1,near,s,i%2?'B':'S');
  group(t+10,'phantom','cross',5,s>0?440:40,-s);
  if(i%2)group(t+12,'thunder','v',3);
  group(t+14,'swarm',i===1?'v':'split',7,i===1?240:480-near,-s);
  if(i%2===0)group(t+16,'phantom','line',3,240,s,'P');
 }
 // Twin carriers, crossing escorts, then a final wall of interceptors.
 group(61,'zeppelin','line',1,110,1,'R');group(61,'zeppelin','line',1,370,-1,'B');
 group(62,'phantom','line',5,240,1,'S');group(65,'swarm','cross',5,35);
 group(67,'swarm','cross',5,445,-1);group(71,'thunder','v',3,240,1,'P');
 group(75,'phantom','sine',5,145);group(77,'phantom','sine',5,335,-1);
 group(81,'swarm','line',7,240,1,'P');group(84,'thunder','sine',4,310,-1);
 group(87,'phantom','cross',6,40);group(88,'phantom','cross',6,440,-1);
 group(91,'zeppelin','line',1,240,1,'B');group(94,'swarm','v',7);
 group(100,'thunder','line',5,240,1,'S');group(103,'swarm','split',5,95);
 group(104,'swarm','split',5,385,-1);group(107,'phantom','v',7,240,1,'B');
 group(111,'thunder','v',3);group(114,'phantom','line',5,240,1,'R');
}
function discharge(center,triple){
 for(const dx of triple?[-155,0,155]:[0]){
  const x=center+dx;
  if(x>=0&&x<=fieldWidth)g.strikes.push({x,delay:strikeWarning});
 }
 sound('charge');
}
function storm(dt){
 if(g.t>=g.nextStrike&&g.t<116){
  discharge(g.p.x,g.t>60);
  g.nextStrike+=g.t<50?12:9;
 }
 const first=g.strikes[0];
 if(first&&first.delay>0&&first.delay<=dt)sound('thunder');
 for(const a of g.strikes)a.delay-=dt;
 g.strikes=g.strikes.filter(a=>a.delay>-.28);
}
function launchDrones(e){
 const [hp,w,h,speed,value]=units.swarm;
 for(const side of [-1,1]){
  const x=e.x+side*28;
  g.enemies.push({type:'swarm',pattern:'split',side,x,origin:x,y:e.y+18,
   hp,w,h,speed,value,round:0,time:0,cd:1,flash:0,count:0});
 }
}
for(const m of missions)m.waves.sort((a,b)=>a.at-b.at);
function level(dt){
 const {waves,duration}=g.mission;
 if(stage===3)storm(dt);
 while(g.next<waves.length&&waves[g.next].at<=g.t){
  const a=waves[g.next++],[hp,w,h,speed,value]=units[a.type];
  const round=['crawler','mantis','ray','thunder','zeppelin'].includes(a.type)?1:0;
  g.enemies.push({...a,hp,w,h,speed,value,round,origin:a.x,y:-44,time:0,cd:Math.max(.82,114/speed),flash:0,count:0});
 }
 for(const e of g.enemies){
  e.flash-=dt;if(e.part)continue;
  const t=e.time+=dt;
  e.y+=dt*e.speed*(e.type==='rotor'&&t>3&&t<5?.08:1);
  let drift=0;
  if(e.pattern==='split')drift=e.side*(85*Math.sin(t*1.65)+35*t);
  else if(e.pattern==='sine')drift=e.side*90*Math.sin(t*1.6);
  else if(e.pattern==='cross')drift=e.side*.66*(e.y+44);
  else if(e.type==='rotor')drift=48*Math.sin(t*2);
  else if(e.type==='heavy')drift=35*Math.sin(t);
  else if(e.type==='mantis')drift=42*Math.sin(t*1.6);
  else if(e.type==='ray')drift=62*Math.sin(t*1.1);
  else if(e.type==='shard')drift=24*Math.sin(t*3);
  if(e.type==='phantom')e.lock=t<.75;
  e.x=e.origin+drift*laneScale;
  if((e.cd-=dt)<=0){
   e.count++;
   switch(e.type){
    case 'phantom':fan(e,2,.19,164);e.cd=2.5;break;
    case 'thunder':shoot(e,0,232,11);e.cd=e.count%2?.24:2.5;break;
    case 'swarm':fan(e,1,0,155,0);e.cd=5;break;
    case 'zeppelin':
     fan(e,5,.24,126);
     if(e.count===1)launchDrones(e);
     e.cd=2.3;break;
    case 'dart':fan(e,1,0,131);e.cd=5;break;
    case 'needle':fan(e,1,0,177,0);e.cd=4;break;
    case 'heavy':fan(e,3,.29,143);e.cd=2;break;
    case 'rotor':fan(e,1,0,159);e.cd=e.count%3?.18:2.6;break;
    case 'wing':fan(e,7,.28,112,0);e.cd=2.2;break;
    case 'ship':fan(e,3,.16,118);e.cd=2.5;break;
    case 'talon':fan(e,1,0,146);e.cd=3.3;break;
    case 'wasp':fan(e,2,.22,181,0);e.cd=4;break;
    case 'crawler':fan(e,3,.21,130);e.cd=2.3;break;
    case 'mantis':fan(e,2,.25,149);e.cd=e.count%2?.35:3.2;break;
    case 'ray':fan(e,6,.29,126,.23*Math.sin(t));e.cd=2;break;
    case 'shard':fan(e,1,0,160);e.cd=2.2;
   }
  }
 }
 if(g.t>=duration-3&&!g.warn){g.warn=true;sound('alarm')}
 if(g.t>=duration&&!g.boss)spawnBoss();
}
