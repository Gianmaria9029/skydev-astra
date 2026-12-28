'use strict';
function input(e){
 const k=e.key.toLowerCase().replace('arrow','');
 return ({w:'up',s:'down',a:'left',d:'right'})[k]||k;
}
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 if(state==='pilot'){
  e.preventDefault();
  if(!e.repeat||e.key==='Backspace')key(e.key.toLowerCase());
  return;
 }
 const k=input(e);
 if(!['up','down','left','right','enter','escape','p','m',' '].includes(k))return;
 e.preventDefault();if(e.repeat)return;
 unlock();held.add(k);key(k);
});
addEventListener('pointerdown',unlock);
addEventListener('keyup',e=>held.delete(input(e)));
addEventListener('blur',()=>{held.clear();if(state==='play')go('pause')});
let last=0,carry=0;
function frame(now){
 carry+=Math.min(.1,(now-last)/1000);last=now;
 while(carry>=1/60){tick(1/60);carry-=1/60}
 draw();music();requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
