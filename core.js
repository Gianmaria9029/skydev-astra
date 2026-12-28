'use strict';
const fieldWidth=864,fieldHeight=648,midX=fieldWidth/2;
const fieldTop=32; // First visible row in flight coordinates.
// Horizontal travel and formation spacing use the original 480-unit mission chart.
const laneScale=fieldWidth/480;
const launch={x:midX,y:fieldHeight-100};
const maxLives=3;
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h)), tau=Math.PI*2;
function generator(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
const prefs={music:5,fx:7,mute:false,best:0};
try{
 const saved=JSON.parse(localStorage.skydev);
 for(const k in prefs)if(typeof saved[k]===typeof prefs[k])prefs[k]=saved[k];
}catch{}
function save(){try{localStorage.skydev=JSON.stringify(prefs)}catch{}}
let state='title',cursor=0,plane=0,stage=0,g,clock=0,age=0;
const held=new Set(), menus={title:['START MISSION','HIGH SCORES','CONTROLS','SETTINGS'],pause:['RESUME','RESTART','TITLE SCREEN'],settings:['MUSIC','SFX','BACK']};
function go(s){state=s;cursor=age=0;held.clear()}
function start(previous=null){
 const mission=missions[stage],p=previous?.p;
 g={mission,t:0,seed:generator(555),score:previous?.score??0,chain:0,combo:0,kills:previous?.kills??0,next:0,stageKills:0,
 heartRoll:Math.random,
 p:{...launch,lives:p?Math.min(maxLives,p.lives+1):maxLives,power:!previous&&stage>0?2:1,
 bombs:p?Math.min(6,p.bombs+2):3,safe:2,rapid:0,shield:0,cd:0,missileCd:0,bank:0},
 strikes:[],nextStrike:9,enemies:[],shots:[],missiles:[],danger:[],items:[],dust:[],shake:0,wave:0,blast:null,boss:null};
 go('play');
}
function key(k){
 if(state==='pilot')return scores.type(k);
 if(state==='scores')return scores.navigate(k);
 if(k==='m'){prefs.mute=!prefs.mute;save();return}
 const d=['up','left'].includes(k)?-1:['down','right'].includes(k)?1:0;
 const ok=k==='enter',back=k==='escape';
 if(state==='play'){
  if(back||k==='p'){go('pause');sound('menu')}
  else if(k===' ')bomb();
  return;
 }
 if(!d&&!ok&&!back&&k!=='p')return;
 sound('menu');
 if(state==='pause'&&(back||k==='p'))return go('play');
 if(back)return go('title');
 if(state==='select'){
  if(k==='left'||k==='right')plane=(plane+d+jets.length)%jets.length;
  if(k==='up'||k==='down')stage=(stage+d+missions.length)%missions.length;
  if(ok)start();
 }else if(menus[state]){
  if(state==='settings'&&cursor<2&&['left','right'].includes(k)){
   const v=cursor?'fx':'music';prefs[v]=clamp(prefs[v]+d,0,10);save();
  }else if(d)cursor=(cursor+d+menus[state].length)%menus[state].length;
  if(ok){
   if(state==='title'){
    stage=0;
    if(cursor===0)scores.begin();
    else if(cursor===1)scores.open();
    else go(cursor===2?'controls':'settings');
   }
   else if(state==='pause')cursor===1?start():go(cursor?'title':'play');
   else if(cursor===2)go('title');
  }
 }else if(ok){
  if(state==='controls')go('title');
  else if(age>1&&state==='clear'&&stage<missions.length-1){stage++;start(g)}
  else if(age>1&&['clear','over'].includes(state)){if(state==='clear')stage=0;go('select')}
 }
}
function tick(dt){
 clock+=dt;age+=dt;
 if((state==='play'||state==='finish'||state==='dying')&&g.wave>0)g.wave=Math.max(0,g.wave-dt);
 if(state==='dying'||state==='finish'){
  effects(dt);
  if(state==='finish'){
   if(age<2.6&&Math.floor(age*12)!==Math.floor((age-dt)*12)){
    burst(g.boss.x+g.seed()*220-110,g.boss.y+g.seed()*92-46,24);sound('boom');
   }
   if(age>=2.6&&age-dt<2.6){burst(g.boss.x,g.boss.y,80);sound('bomb')}
   if(age>3)g.p.y-=340*dt;
  }
  if(age>(state==='finish'?5:1.4)){
   go(state==='finish'?'clear':'over');
   if(state==='over'||stage===missions.length-1)scores.record(g);
   sound(state);
  }
 }else if(state==='play'){
  g.t+=dt;g.combo=Math.max(0,g.combo-dt);
  flight(dt);level(dt);if(g.boss)platform(dt);
  collide(dt);effects(dt);
 }
}
