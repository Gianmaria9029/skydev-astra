'use strict';
const canvas=document.querySelector('canvas'),c=canvas.getContext('2d',{alpha:false});
c.imageSmoothingEnabled=false;
const ink='#09142b',white='#fffbe0',gold='#ffd34d',aqua='#57faf4',red='#ff5340';
function surface(w,h){
 const a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d');
}
function box(x,y,w,h,color,ctx=c){
 ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h);
}
function stamp(a,x,y,z=2){
 c.drawImage(a,Math.round(x-a.width*z/2),Math.round(y-a.height*z/2),a.width*z,a.height*z);
}
// Scan convert mirrored plates without antialiasing.
function rasterPlate(rect,n,...p){
  const ys=p.filter((_,i)=>i%2),end=Math.max(...ys);
  for(let y=Math.min(...ys);y<end;y++){
   let xs=[];
   for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    if((p[i+1]>y)!==(p[j+1]>y))xs.push(p[i]+(y-p[i+1])*(p[j]-p[i])/(p[j+1]-p[i+1]));
   }
   xs.sort((a,b)=>a-b);
   for(let k=0;k<xs.length;k+=2)rect(n,Math.round(xs[k]),y,Math.round(xs[k+1])-Math.round(xs[k])+1,1);
  }
 }
function craft(type){
 const a=surface(49,49),cx=a.canvas.width>>1,cy=a.canvas.height>>1;
 // Warm enamel against water, with a dark keyline for the surf and sand.
 const pal=['#100d24','#27132a','#a02525','#ff4920','#ff9614','#fff4ac','#8f1936','#ff3031','#ffe438','#e8ffff','#49395a'];
 if(type==='needle'||type==='rotor')pal.splice(3,3,'#ff7912','#ffce21','#fffaca');
 let side=1;
 function rect(n,x,y,w,h){box(cx+(side>0?x:1-x-w),cy+y,w,h,pal[n],a)}
 const plate=rasterPlate.bind(null,rect);
 for(side of [1,-1]){
  const lit=side<0?1:0;
  if(type==='ship'){
   const h=22,w=7;
   plate(1,0,-h,w,-h+6,w,h-8,0,h);
   plate(3+lit,0,2-h,w-1,7-h,w-1,h-8,0,h-2);
   rect(1,1,4-h,w-2,8);rect(4,2,5-h,w-4,5);
   rect(2,w-2,-4,2,11);rect(8,w-2,-3,1,4);
   rect(0,0,-4,6,12);rect(3,0,-3,5,9);rect(5,0,-3,5,1);
   rect(1,1,3,2,11);rect(8,1,12,2,2);
   continue;
  }
  if(type==='rotor'){
   rect(1,0,-13,2,17);rect(4,0,-13,1,14);rect(1,0,-12,5,2);
   rect(1,0,-3,10,4);rect(3,6,-4,3,8);rect(8,6,2,3,2);
   plate(1,0,-8,5,-4,5,7,0,13);plate(3+lit,0,-6,4,-3,4,7,0,11);
   rect(1,0,4,4,4);rect(9,0,5,3,1);rect(5,0,-3,2,4);rect(8,7,-4,2,5);continue;
  }
  const bomber=type==='wing',heavy=type==='heavy',needle=type==='needle';
  const w=bomber?21:heavy?15:needle?8:10;
  const tip=bomber?1:needle?8:heavy?5:3;
  const h=bomber?14:heavy?12:needle?11:9;
  plate(0,0,-9,w,tip,w,tip+4,3,7,0,11);
  plate(3+lit,1,-7,w-1,tip,w-1,tip+3,2,6);
  plate(4+lit,2,-7,w-1,tip,4,1);
  plate(2,4,2,w-3,tip+2,5,5);
  rect(8,w-3,tip,2,3);
  if(heavy||bomber){
   rect(1,w-5,0,4,8);rect(4,w-4,0,2,6);rect(8,w-4,1,2,1);
  }
  rect(1,w,tip-2,1,6);rect(5,w,tip-2,1,2);
  rect(8,w-2,tip,2,3);rect(5,w-2,tip,2,1);
  plate(1,0,3,w*.58,10,w*.58,13,0,11);
  plate(3+lit,1,4,w*.58-1,10,w*.58-1,12,1,10);
  for(const x of bomber?[4,11]:[3]){
   rect(0,x-2,-4,5,h+4);rect(2,x-1,-3,3,h+2);
   rect(4,x-1,-3,3,2);rect(3+lit,x-1,1,2,h-4);
   rect(5,x-1,1,1,5);rect(1,x-1,h-2,3,2);
   rect(8,x-1,h-1,3,1);
   plate(1,x,5,x+2,3,x+2,12,x,10);
   rect(8,x+1,5,1,4);
  }
  plate(1,0,-h-3,2,-h+3,3,3,0,h-2);
  plate(3+lit,0,-h-2,1,-h+3,2,3,0,h-4);
  rect(5,0,-h,1,h+6);
  rect(1,0,3-h,2,7);rect(10,0,4-h,2,4);
  rect(9,0,4-h,1,3);rect(5,0,4-h,1,1);
 }
 if(!['ship','rotor'].includes(type)){
  const b=surface(49,49);b.translate(49,49);b.scale(1,-1);b.drawImage(a.canvas,-49,0);return b.canvas;
 }
 return a.canvas;
}
// Raiders share a split hull and a glowing sensor. The polar squadron has
// golden armor and the city machines wear high-contrast turquoise.
function raider(type,polar){
 const a=surface(49,49);
 const cx=a.canvas.width>>1,cy=a.canvas.height>>1;
 const armor=polar?'#ffae00':'#00cace',edge=polar?'#fffbd3':'#edffff';
 const shadow=polar?'#643442':'#07618d',lit=polar?'#ffe72b':'#56fff0';
 const eye=polar?'#ff4468':'#ff4673',metal=polar?'#da780e':'#51adc9',dark=polar?'#232333':'#29213e';
 for(const side of [-1,1]){
  const r=(col,x,y,w=1,h=1)=>box(cx+(side>0?x:1-x-w),cy+y,w,h,col,a);
  const p=rasterPlate.bind(null,r),base=side<0?lit:armor;
  const vent=(x,y,n)=>{r(ink,x,y,4,2*n+1);for(let i=0;i<n;i++)r(metal,x,y+1+i*2,3)};
  if(type==='crawler'){
   const h=10;
   r(ink,0,-h,9,h*2);r(base,1,-h+1,6,h*2-2);
   r(ink,5,-h-1,4,h*2+2);r(shadow,6,-h,2,h*2);
   for(let i=-h;i<h;i+=3)r(metal,6,i,2);
   r(ink,1,1,3,h+2);r(edge,2,4,1,h-2);
   p(ink,0,-7,5,-4,5,4,0,7);r(base,0,-4,4,7);r(eye,0,-3,3,2);
   continue;
  }
  if(type==='ray'){
   p(ink,0,-6,17,-13,15,1,6,9,0,11);
   p(base,0,-5,16,-11,14,1,6,8,0,10);
   p(edge,0,-5,16,-11,8,-5);
   p(shadow,3,-3,14,-7,11,1,4,6);
   vent(8,-5,3);r(eye,12,-2,2,2);
  }else if(type==='mantis'){
   p(ink,0,-5,11,-9,12,4,7,11,6,1,0,5);
   p(base,0,-4,10,-7,11,4,8,8,7,0,0,4);
   vent(6,-5,3);r(edge,10,1,1,4);
  }else if(type==='talon'){
   p(ink,0,1,9,-7,8,4,4,7,0,4);
   p(base,1,1,8,-5,7,4,5,6);
   p(edge,1,1,8,-5,6,-1);r(shadow,5,1,2,3);
  }else if(type==='wasp'){
   p(ink,0,4,5,-9,6,1,3,9,0,5);
   p(base,0,4,5,-6,4,3,3,7);r(edge,4,-3,1,5);
  }else{
   p(ink,0,0,7,-9,8,6,2,4,0,10);
   p(base,0,0,6,-6,7,5,2,3,0,9);
   p(edge,1,0,6,-6,4,1);
  }
  p(ink,0,-8,4,-3,3,5,0,9);
  p(shadow,0,-6,3,-2,2,4,0,7);
  r(base,0,-5,1,4);r(ink,0,0,3,4);r(eye,0,1,2,2);r(white,0,1);
 }
 return a.canvas;
}
function stormCraft(type){
 const a=surface(41,41);
 for(const side of [-1,1]){
  const r=(col,x,y,w=1,h=1)=>box(20+(side>0?x:1-x-w),20+y,w,h,col,a);
  const p=rasterPlate.bind(null,r),base=side<0?'#ffe177':'#ff9637',dark='#983748';
  if(type==='zeppelin'){
   p(ink,0,-12,16,-7,16,6,0,11);
   r(dark,0,-6,16,11);
   for(const x of [0,10]){
    const h=x?12:16;
    p(ink,x,-h,x+4,-h+2,x+6,3,x+4,h-2,x,h,x-3,h-4,x-3,-h+4);
    p(base,x,-h+1,x+3,-h+3,x+5,3,x+3,h-3,x,h-1,x-2,h-4,x-2,-h+4);
    r(white,x,-h+4,1,h);r(dark,x-2,3,7,3);r(ink,x,4,3,4);r(red,x,5,2);
   }
   r(ink,0,-7,4,15);r('#697998',0,-6,3,8);r(aqua,0,4,2,2);
   continue;
  }
  if(type==='phantom'){
   p(ink,0,-5,10,-10,8,2,0,10);
   p(base,0,-4,9,-8,7,2,0,9);
   p(dark,2,-3,8,-6,4,3);r(white,7,-5,1,4);
  }else if(type==='thunder'){
   p(ink,0,1,7,-12,9,6,5,11,4,3,0,8);
   p(base,1,1,7,-9,8,5,6,8,5,1,0,7);
   r(dark,6,-3,2,7);r(white,6,-6,1,5);
   r(ink,0,6,2,7);r('#ff52ea',0,8,1,4);
  }else{
   p(ink,0,-2,6,-5,5,4,0,6);
   p(base,0,-1,5,-3,4,3,0,5);
  }
  r(ink,0,-4,3,8);r(dark,0,-3,2,6);r(white,0,0,2,2);r(red,0,2,2);
 }
 return a.canvas;
}
const sprites={},ashSprites={},iceSprites={},stormSprites={};
for(const [i,squadron] of [sprites,ashSprites,iceSprites,stormSprites].entries()){
 const types=new Set(missions[i].waves.map(e=>e.type));
 for(const name of types)squadron[name]=i===3?stormCraft(name):i?raider(name,i===2):craft(name);
}
const squadrons=[sprites,ashSprites,iceSprites,stormSprites];
// Player aircraft use one logical pixel per screen pixel in flight.
// Each drawing describes half a planform, with (0,0) at the flight origin.
const blueTrail={edge:'#1025af',body:'#164aff',hot:'#559aff',core:'#cceaff'};
const redTrail={edge:'#9c0924',body:'#ff1026',hot:'#ff604c',core:'#ffb49a'};
const nigeriaGreen='#008751';
const greenTrail={edge:nigeriaGreen,body:'#00e878',hot:'#73ffac',core:'#e1ffed'};
const fighters={
 cat:    {engine:7,exit:30,paint:tomcat,trail:redTrail},
 raptor: {engine:4,exit:26,paint:raptor},
 eagle:  {engine:4,exit:31,paint:eagle,trail:blueTrail},
 fulcrum:{engine:6,exit:29,paint:fulcrum,trail:greenTrail}
};
const carbon='#1b2942',slate='#3c516f',steel='#647f9b',alloy='#94afc4',
 silver='#c4d9e3',ice='#f4ffff',scarlet='#ed3c39',blue='#2579cb';

function fighterSprite(model,bank){
 const a=surface(81,81),exhaust=[];
 const trail=model.trail||{edge:'#186cd5',body:'#0ebafa',hot:aqua,core:white};
 for(const side of [1,-1]){
  const low=side===bank,lit=side<0;
  const scale=bankScale(bank,side);
  const project=x=>Math.round(x*scale);
  function r(color,x,y,w=1,h=1){
   const start=project(x),end=project(x+w-1);
   box(40+(lit?-end:start),40+y,end-start+1,h,color,a);
  }
  const p=rasterPlate.bind(null,r);
  const bright=bank?!low:lit;
  const light=low?alloy:bright?ice:silver,base=low?steel:bright?silver:alloy,shade=low?slate:bright?alloy:steel;
  const x=model.engine,y=model.exit;
  exhaust.push(side*project(x));
  // Hot metal and cooling rings. The Raptor has flat, notched nozzles.
  r(carbon,x-3,y-9,7,10);
  if(model.paint===raptor){
   p(steel,x-3,y-5,x+3,y-5,x+3,y,x,y-2,x-3,y);
   p(slate,x-2,y-4,x+2,y-4,x+2,y-1,x,y-3,x-2,y-1);
  }else{
   r(slate,x-2,y-6,5,6);
   r(steel,x-2,y-5,1,4);r(alloy,x,y-5,1,3);
   r(shade,x-3,y-6,7,1);r(carbon,x-3,y-4,7,1);
  }
  r(model.trail?trail.edge:'#1986d6',x-2,y,5);r(trail.hot,x-1,y,3);
  // Port and starboard share canopy facets, with a glint to port.
  function glass(top,bottom,amber=false){
   const mid=top+4;
   p(ink,0,top-1,2,top+1,3,mid,2,bottom-1,0,bottom+2);
   p(amber?'#a44729':'#145684',0,top,1,top+1,2,mid,1,bottom-1,0,bottom);
   p(amber?gold:'#29d6ec',0,top+1,1,mid,0,bottom-1);
   if(lit){r(ice,1,mid-2,1,3);r(white,0,top+1)}
  }
  model.paint({p,r,light,base,shade,glass,bright});
 }
 // Trace the finished silhouette, including the gaps between the engines.
 const mask=surface(81,81),body=surface(81,81);
 for(const [x,y] of [[-1,0],[1,0],[0,-1],[0,1]])mask.drawImage(a.canvas,x,y);
 mask.globalCompositeOperation='source-in';box(0,0,81,81,ink,mask);
 body.drawImage(mask.canvas,0,0);body.drawImage(a.canvas,0,0);
 return {body:body.canvas,shadow:mask.canvas,exhaust,trail,exit:model.exit};
}

function tomcat({p,r,bright}){
 const black='#06080f',dark='#303749',mid=bright?'#969fb4':'#77839e';
 const grey=bright?'#c3cad9':'#a2afc6',rim=bright?'#ffffff':'#dae5f7';
 // Swept wings with twin black bands and a narrow gap above each tailplane.
 p(dark,9,-7,13,0,21,21,19,25,9,15);
 p(mid,10,-4,13,0,21,21,19,24,10,14);
 p(grey,11,-4,13,0,21,21,19,21,11,7);
 p(rim,12,-2,13,0,21,21,20,20);
 p(black,15,16,19,13,20,15,16,18);
 p(black,17,19,20,16,20,17,18,20);
 p(dark,8,15,16,24,17,29,16,31,8,29);
 p(grey,9,18,16,25,16,30,9,28);
 p(rim,9,17,16,24,16,26,9,20);
 p(mid,10,23,16,29,10,28);
 // Nacelles and the fairing between the engines.
 p(dark,0,-13,9,-6,10,25,4,26,2,30,0,30);
 p(mid,0,0,7,5,4,24,2,29,0,29);
 p(grey,0,3,5,6,2,22,0,27);
 r(mid,0,17,2,9);r(grey,0,23,2,1);
 r(black,2,16,6);
 p(grey,4,8,9,10,9,24,5,24);
 p(rim,4,10,6,11,8,17,7,22);
 r(mid,5,20,1,5);r(steel,5,24,4);
 // The slim black fins extend past the nozzles.
 p(black,8,12,10,16,10,34,8,29);
 r(dark,9,17,1,13);r(rim,8,24,1,4);
 // Fixed shoulders, intake lips and inset access panels.
 p(dark,2,-17,6,-17,10,-8,13,2,11,10,3,15,1,12);
 p(grey,3,-16,6,-16,10,-7,12,2,10,9,3,14);
 p(rim,5,-16,6,-16,12,2,11,3,6,-8);
 p(mid,4,-6,7,-4,11,6,10,9,4,12);
 p(grey,4,1,7,2,10,9,4,12);
 r(black,3,-17,4);r(rim,4,-16,2,2);
 r(steel,4,-8,3,2);r(rim,4,-8,2);
 r(dark,5,-2,3,2);r(grey,5,-2,2);
 r(dark,12,-2,1,6);r(rim,12,-1,1,2);
 r(mid,6,4,1,5);r(rim,5,5,1,4);
 // Long pointed radome, tandem canopy and tapered dorsal spine.
 p(dark,0,-36,3,-26,3,-6,2,7,0,14);
 p(grey,0,-35,2,-27,2,-6,1,6,0,12);
 p(rim,0,-35,1,-29,1,-25,0,-26);
 r(rim,0,-10,1,16);r(mid,1,-9,1,11);
 p(black,0,-28,2,-25,2,-12,1,-10,0,-10);
 p('#0080a4',0,-27,1,-25,1,-11,0,-11);
 r('#19e5fb',0,-26,1,14);
 if(bright){r(ice,1,-25,1,3);r(ice,1,-20,1,4);r(aqua,1,-14,1,2)}
 r(black,0,-22,3);r(black,0,-16,3);
}

function raptor({p,r,bright,glass}){
 // Fluorescent paint over black panels, with a brighter sunward edge.
 const light=bright?'#ff92dd':'#ff42b9',base=bright?'#ff009d':'#e60081';
 const shade=bright?'#ac005c':'#710347',steel='#400d37',slate='#180e23',carbon='#080711';
 // Clipped diamond wings with angled control surfaces.
 p(slate,5,-14,24,5,24,11,12,18,6,14);
 p(light,6,-13,24,5,24,10,12,16,6,11);
 p(shade,7,-10,23,6,23,10,12,16,6,8);
 p(base,8,-8,21,6,12,4,8,8);
 p(steel,12,4,21,6,16,9,10,8);
 p(slate,10,12,23,7,23,9,12,15);
 p(base,12,12,21,9,16,13,12,15);
 p(slate,13,1,18,5,15,5,13,4);
 p(shade,11,-4,20,5,18,5,12,0);
 r(light,18,6,3);r(steel,19,9,1,2);
 r(ice,23,6,1,3);
 // Swept stabilators project behind the rectangular exhausts.
 p(carbon,7,14,13,15,18,21,18,27,9,34,6,23);
 p(base,8,15,13,16,17,21,17,26,9,32,7,23);
 p(shade,8,17,16,22,16,25,9,30);
 p(slate,9,22,16,25,9,29);
 p(light,9,30,17,24,17,26,9,32);
 p(slate,0,-34,4,-23,10,-13,12,6,7,21,0,23);
 p(base,0,-34,4,-22,9,-13,8,-3,0,5);
 p(light,0,-33,1,-28,4,-23,1,-24);
 p(carbon,4,-17,10,-12,10,-4,6,-7);
 p(light,4,-18,10,-12,10,-10,4,-15);
 p(shade,4,-14,9,-9,12,5,7,18,0,20,0,-7);
 p(slate,5,-12,9,-8,9,-5,5,-9);
 p(base,5,-8,9,-4,10,4,6,0);
 p(steel,0,-11,6,-4,8,10,7,21,1,21);
 p(base,2,0,5,3,7,13,6,20,2,20);
 p(shade,4,4,7,13,6,20,4,17);
 p(light,0,-13,3,-8,3,2,0,14);
 p(base,0,-6,2,-3,0,12);
 r(slate,0,13,1,8);r(light,2,18,4);
 p(steel,0,1,2,3,0,10);
 p(light,0,-4,2,-2,0,2);
 p(slate,2,10,3,9,6,15,4,14,2,16);
 r(steel,2,16,4);r(carbon,1,20,6);r(alloy,2,21,4);
 // Canted fins and fluorescent identification chevrons.
 p(carbon,7,6,14,13,14,20,8,24);
 p(shade,8,8,13,13,13,20,9,22);
 p(slate,9,13,13,16,13,20,10,21);
 p(light,8,8,13,13,13,15,8,11);
 p(base,10,14,13,16,13,18,10,16);
 r(ice,6,-3,1,2);
 glass(-23,-13,true);
}

function eagle({p,r,light,base,shade,glass}){
 // Broad, nearly straight trailing edges and clipped tips.
 p(slate,6,-9,23,6,23,12,20,15,6,15);
 p(base,7,-8,22,6,22,12,20,14,7,14);
 p(light,7,-8,22,6,22,8,7,-5);
 p(shade,9,-2,18,6,14,9,10,8);
 p(steel,10,9,22,11,20,14,10,14);
 p(base,11,10,21,12,20,14,11,13);
 p(blue,17,2,21,5,21,11,18,10);
 r(ice,19,6,1,4);r(carbon,22,4,1,8);r(light,22,5,1,5);
 r(slate,14,10,1,4);r(light,15,11,3);
 p(blue,11,0,15,4,13,4,11,3);
 r(slate,11,6,3);r(white,11,7,2);
 // Dogtooth at the leading edge of each stabilator.
 p(slate,8,15,13,20,12,20,17,25,17,32,8,29);
 p(base,9,17,12,20,11,20,16,25,16,31,9,28);
 p(light,9,17,12,20,11,20,16,25,16,27,9,22);
 p(blue,11,24,16,28,16,31,11,28);
 r(ice,15,28,1,2);
 // Square intake ramps stand proud of the narrow forward fuselage.
 p(carbon,0,-12,4,-15,9,-13,10,5,9,27,7,29,6,22,0,22);
 p(base,4,-14,9,-12,9,7,6,19,0,18,0,-8);
 p(slate,4,-13,9,-11,9,-7,4,-8);
 p(light,4,-15,9,-13,9,-11,4,-13);
 p(shade,4,-8,9,-7,9,10,5,15);
 r(light,5,-7,1,11);r(steel,6,-5,3);
 r(slate,6,-2,2);r(slate,6,0,2);
 p(slate,0,1,5,3,7,8,7,23,1,23);
 p(base,1,4,4,5,6,9,6,22,1,22);
 r(shade,4,8,3,14);r(light,2,8,1,13);
 r(steel,1,18,6);r(slate,1,21,6);
 r(steel,1,13,6);r(light,2,14,2);r(slate,6,14,1,7);
 r(carbon,1,22,6);r(steel,2,24,4);
 r(alloy,2,23,4);r(carbon,0,15,1,9);
 // Parallel fins with blue caps.
 p(carbon,8,8,10,15,10,28,8,28);
 r(steel,8,12,1,13);r(light,9,14,1,12);
 r(carbon,8,11,1,15);r(blue,9,14,2,8);r(ice,9,20,2);r(blue,9,24,2,2);
 r(ink,10,21,1,7);
 p(slate,0,-35,2,-28,3,-20,4,-6,4,4,0,12);
 p(base,0,-35,2,-27,3,-16,3,3,0,10);
 p(light,0,-34,1,-29,2,-22,0,-22);
 r(steel,0,-25,2);
 p(light,0,-12,2,-9,2,5,0,8);
 p(shade,0,-5,2,-3,2,4,0,6);r(base,0,-3,1,7);
 r(blue,3,-8,1,4);
 glass(-23,-13);
}

function fulcrum({p,r,bright,glass}){
 const carbon='#030509',slate='#151925',steel='#3b4558',alloy='#69798c';
 const light=bright?'#596478':'#363f50',base=bright?'#242935':'#171b26';
 const shade='#080a10',panel=bright?'#10131c':'#070910',mist=bright?'#292f3b':'#1c202b';
 // Black swept panels with graphite edges.
 p(slate,6,-6,21,7,21,14,7,12);
 p(mist,7,-5,21,7,21,13,7,11);
 p(light,8,-4,20,6,20,8,8,-2);
 p(panel,8,-2,14,3,14,5,19,7,17,11,10,8);
 p(shade,9,7,20,10,20,13,9,11);
 p(base,10,8,18,10,17,12,10,11);
 r(carbon,21,5,1,10);r(light,21,6,1,6);r(scarlet,19,7,2,5);
 r(ice,18,8,2);
 r(slate,13,9,1,3);r(ice,14,10,3);
 p(mist,11,2,15,6,13,7,11,5);
 p(slate,8,13,15,21,15,27,8,25);
 p(mist,9,15,14,21,14,26,9,24);
 p(panel,10,19,14,22,14,25,10,23);
 r(scarlet,14,22,1,4);
 // The spine ends well ahead of the widely spaced round nozzles.
 p(carbon,0,-19,8,-7,9,16,8,23,4,22,2,20,1,24,0,24);
 p(shade,0,-17,8,-6,9,13,6,20,2,18,0,23);
 p(panel,0,-2,6,3,5,11,0,17);
 p(base,3,1,7,-2,9,6,8,21,4,21);
 p(shade,6,5,9,4,8,21,6,21);
 r(light,4,7,1,12);r(steel,4,17,5);r(slate,4,20,5);
 r(slate,3,8,1,11);r(panel,5,11,3,3);r(slate,6,14,2);
 r(light,5,18,2);r(alloy,4,22,5);
 // Curved wing roots with five auxiliary inlet louvres per side.
 p(mist,2,-19,4,-16,5,-12,8,-7,11,0,10,6,4,9,2,0);
 p(light,2,-19,4,-16,5,-12,8,-7,11,0,7,-4,4,-10);
 p(panel,3,-10,7,-6,9,0,6,5,4,3);
 for(let i=0;i<5;i++)r(slate,4,-6+2*i,i<2?3:4);
 p(carbon,8,6,10,10,11,24,9,23,8,16);
 p(panel,9,9,10,12,10,22,9,20);
 r(scarlet,9,13,2,6);r(white,9,16,2);r(carbon,8,9,1,12);
 r(ice,9,10,1,3);r(ink,10,19,1,5);
 p(slate,0,-32,2,-25,3,-18,3,6,1,15,0,19);
 p(mist,0,-31,2,-24,2,6,0,17);
 p(light,0,-15,2,-11,1,5,0,14);
 p(steel,0,-32,2,-25,2,-23,0,-24);
 r(ice,0,-34,1,6);r(slate,0,10,1,6);
 r(panel,1,-9,1,6);r(white,0,-10,1,4);
 glass(-22,-14);
 // Each side carries half the X so it foreshortens with the bank.
 for(let y=-5;y<=5;y++){
  const x=Math.abs(y);
  r(nigeriaGreen,Math.max(0,x-1),y+2,x?3:2);
  r('#00ca79',x,y+2);
 }
}

const fleet={};
for(const {id} of jets){
 for(const bank of [-1,0,1])fleet[id+(bank||'')]=fighterSprite(fighters[id],bank);
}

const pickups={P:aqua,B:gold,R:'#ff9353',S:'#9dff90',heart:'#ff526d'};
// Palette keys map each character to one pixel. Unmapped keys stay transparent.
function pixelSprite(rows,palette){
 const a=surface(rows[0].length,rows.length);
 rows.forEach((row,y)=>[...row].forEach((key,x)=>{
  if(palette[key])box(x,y,1,1,palette[key],a);
 }));
 return a.canvas;
}
const instruments={
 heart:pixelSprite([
  '.ppp...ppp.',
  'pwwwp.ppprp',
  'pwwrrprrrrd',
  'pwrrrrrrrrd',
  'prrrrrrrrdd',
  '.prrrrrrdd.',
  '..prrrrdd..',
  '...prrdd...',
  '....pdd....',
  '.....d.....'
 ],{p:'#ff9291',w:white,r:'#ff3850',d:'#bd1741'}),
 bomb:pixelSprite([
  '..........r.',
  '......fffgwg',
  '.....f....r.',
  '...gggf.....',
  '..sssss.....',
  '.swwbbbo....',
  'swbbbbboo...',
  'ssbbbbbdo...',
  'sbbbbbddo...',
  '.obbbddo....',
  '..odddo.....',
  '...ooo......'
 ],{s:'#c3e3ff',w:'#ffffff',b:'#445780',d:'#223451',o:'#8aadcd',g:gold,f:'#ef9937',r:red}),
 power:pixelSprite([
  '...wwww.',
  '...waad.',
  '..waad..',
  '..waa...',
  '.waaaaaa',
  '.aaaaaad',
  '....aad.',
  '...aad..',
  '..aad...',
  '..ad....',
  '.d......'
 ],{w:white,a:pickups.P,d:'#009cd8'}),
 star:pixelSprite([
  '.....w.....',
  '....wgg....',
  '....wgg....',
  'wwwwggggggg',
  '.wgggggggo.',
  '..wgggggo..',
  '...ggggo...',
  '..wgggggo..',
  '..wgo.ogo..',
  '..o.....o..'
 ],{w:white,g:gold,o:'#f59027'})
};
const rounds={
 bullet:['#ff3a85','#7b073b','#ffc5ed'],acid:['#91ff13','#245304','#eeff8d'],
 plasma:['#b15cff','#411678','#ffccff'],flare:['#ff4924','#94122e','#ffda7c'],
 spark:['#ff7917','#8b1620','#ffdd72'],pulse:['#ff16a8','#62094c','#ffade5'],
 violet:['#ff38cf','#621153','#ffc4fe']
};
function icon(type){
 const a=surface(15,15);
 for(let y=-7;y<=7;y++)for(let x=-7;x<=7;x++){
  const r=Math.hypot(x,y),n=r+Math.sin(x*27+y*13)*.85;
  let col;
  if(type==='fire')col=n<3?white:n<4.8?gold:n<6?red:n<7?'#942942':null;
  else if(rounds[type]){
   const [body,border,halo]=rounds[type];
   col=r<2.4?'#ffffff':r<4.2?body:r<5?border:r<6?halo:null;
  }
  if(col)box(x+7,y+7,1,1,col,a);
 }
 return a.canvas;
}
for(const k of ['fire',...Object.keys(rounds)])sprites[k]=icon(k);

// Avionics badges, with nine rows of seven bits per letter.
function badge(type,shade,rows){
 const a=surface(15,15),color=pickups[type];
 for(let y=0;y<15;y++)for(let x=0;x<15;x++){
  const dx=Math.abs(x-7),dy=Math.abs(y-7);
  const edge=Math.min(7-dx,7-dy,12-dx-dy);
  if(edge<0)continue;
  const rim=y<=2||y===7?white:y>=12?shade:color;
  box(x,y,1,1,edge===0?'#050f24':edge===1?rim:ink,a);
 }
 if(type==='heart')a.drawImage(instruments.heart,2,3);
 else rows.forEach((bits,y)=>{
  for(let x=0;x<7;x++)if(bits&(64>>x))box(4+x,3+y,1,1,y===8?color:'#ffffff',a);
 });
 return a.canvas;
}
sprites.P=badge('P','#087caa',[126,127,99,99,127,126,96,96,96]);
sprites.B=badge('B','#cc690f',[124,126,99,99,126,99,99,126,124]);
sprites.R=badge('R','#ca3930',[126,127,99,99,126,124,110,103,99]);
sprites.S=badge('S','#249853',[62,127,96,112,62,7,3,127,62]);
sprites.heart=badge('heart','#bd1741');

// Cache the glow and stepped trail once per firing angle, even during rapid fire.
const bolts=new Map(),chargedBolts=new Map();
function boltSprite(vx,charged=false){
 const cache=charged?chargedBolts:bolts;
 if(cache.has(vx))return cache.get(vx);
 const a=surface(29,43),cx=14,cy=21;
 const glow=a.createRadialGradient(cx+.5,cy-2,0,cx+.5,cy-2,11);
 glow.addColorStop(0,charged?'#ff9470':'#83ffff');
 glow.addColorStop(.46,charged?'#ff132599':'#00eaff80');
 glow.addColorStop(1,charged?'#ff001000':'#008aff00');
 box(0,0,29,43,glow,a);
 for(let y=-9;y<=20;y++){
  const x=cx-Math.round(y*vx/shotSpeed);
  const stripe=(r,color)=>box(x-r,cy+y,2*r+1,1,color,a);
  if(y<-7){stripe(charged?2:1,charged?'#ff3030bb':'#20eaff88');continue}
  if(y>6){
   a.globalAlpha=(21-y)/14;
   stripe(y<13?2:1,charged?'#cf001dc0':'#009affb0');
   stripe(y<11?1:0,charged?'#ff4430':'#54ffff');
   continue;
  }
  const tip=y<-5;
  if(charged)stripe(tip?3:4,'#830d29');
  stripe(tip?2:3,charged?'#ff1022':'#0061db');
  stripe(tip?1:2,charged?'#ff3224':'#15ffff');
  stripe(tip||y>3?0:1,'#ffffff');
 }
 cache.set(vx,a.canvas);
 return a.canvas;
}

sprites.missile=pixelSprite([
 '...k...',
 '..krk..',
 '..krk..',
 '..kwb..',
 '..kwb..',
 '..kwb..',
 '..kwb..',
 '.krwrk.',
 '.kwbwk.',
 'krkbkrk',
 'kk.g.kk',
 '...w...',
 '...g...'
],{k:ink,r:red,w:'#ffffff',b:'#8eacc4',g:gold});
{
 const a=surface(21,21),flame=a.createRadialGradient(10.5,10.5,0,10.5,10.5,10);
 flame.addColorStop(0,'#ffffe8');flame.addColorStop(.24,'#ffec62');
 flame.addColorStop(.46,'#ff7711da');flame.addColorStop(1,'#ff450000');
 box(0,0,21,21,flame,a);sprites.plume=a.canvas;
}

// Overlapping lobes expand into a broken rim of fire and cooling smoke.
const blastFrames=Array.from({length:20},(_,frame)=>{
 const a=surface(81,81),t=frame/20;
 const radius=4+32*(1-(1-t)**3);
 for(let y=-40;y<=40;y++)for(let x=-40;x<=40;x++){
  const angle=Math.atan2(y,x);
  const edge=radius*(.91+.08*Math.sin(9*angle+3*t)+.06*Math.sin(15*angle-5*t));
  const d=Math.hypot(x,y)/edge;
  const heat=1-d+.06*Math.sin(x*1.7+y*.8)+.05*Math.cos(y*2.7-x*.5)-t*.42;
  if(d>1||d<1.82*t-.65+.09*Math.sin(11*angle))continue;
  const col=heat>.38?'#ffffea':heat>.22?'#fff487':heat>.1?gold:heat>0?'#ff852a':
   heat>-.12?'#ed4220':heat>-.2?'#a53233':heat>-.29?'#623242':'#362e40';
  box(x+40,y+40,1,1,col,a);
 }
 return a.canvas;
});

const swissFlag=surface(24,24),italianFlag=surface(36,24);
box(0,0,24,24,'#ed1324',swissFlag);
box(9,3,6,18,'#fff',swissFlag);
box(3,9,18,6,'#fff',swissFlag);
box(0,0,12,24,'#00965b',italianFlag);
box(12,0,12,24,'#fff',italianFlag);
box(24,0,12,24,'#e12338',italianFlag);
const nigerianFlag=surface(48,24);
box(0,0,48,24,nigeriaGreen,nigerianFlag);
box(16,0,16,24,'#fff',nigerianFlag);
const pilotProfiles={
 cat:{name:'GIAN',flag:swissFlag.canvas},
 raptor:{name:'LALLY',flag:italianFlag.canvas},
 eagle:{name:'TOMMY',flag:italianFlag.canvas},
 fulcrum:{name:'SUPRA',flag:nigerianFlag.canvas}
};

// The pilot sprites share the row format used for the flight instruments.
const pilots={
 cat:pixelSprite([
  '01111111101111111112111111110000000222345666654247653254201212221101112222111121',
  '11111111011111111111111100011100000475869AB9CA8544996485332003553011112222211122',
  '1111111110111011111110001000003203486DEEB9D789AE6769C8887843124D4201112222212111',
  '221111111001100001111010110333454FGC9D6568D877FECF77DHFD59G73038I401122222111122',
  '11111111110100001111110100036GF7GJJHF857776D6776GEF77FDG66JI7336E522212222121222',
  '11111111111110001111100034447FAEEIF58HAEF67555755DCI556D67GJI745C623302121122211',
  '11211111111110111111100025G99HGG877899HHE9ID677775DJ95766789C876C604402111121211',
  '11211111110111110111101224668AEIFDEGD87776DGHD86577IK975575DAD79A624401011111111',
  '1222211111101111111120356577IBF5FBIDDD87775FDEBBD565DCG57575G95B9745402211111111',
  '12221111111111111001004DC58EG878I55758F66DHI6555DE9D6F9F55578969I75F303401111111',
  '1111111111111111110234FEDIHDF6555866FDIGCG86F6586775DD8D67775GF9D78G436401111111',
  '1111111111111111000178AEHH8FF855IG6D9CLMDIGGIDGHD857766FGF657FGH87IG78F401111111',
  '111111111111111024445CCD65F8575GNIDCOPO9CPOOEIGIFIIGF777699578ED77988A4002111121',
  '111111111111111024D9ECD776675INQCIRPOOSTUOOR9JRRP9IIF85656D878I67GF8AD4224301111',
  '111111111111111103569D77885FESSRE9OOOOVWWXUKTYOORGCQFGGHD57858D57FDJI76865202211',
  '1111111111111110345F875F8FHECNMUEROOOOXWWWWWWZYaASURQJGF85886557789I7DHI82012222',
  '211111111111111045DI55DF6IHIGMRUCRObYXWcdceceWWeWZUUTIHMSI8F67778F66886730221222',
  '21111111111111037FG66DF6FD8ISUOORPOXeWefffffddcWXUUTCJRPSMQIF67566FI574302111222',
  '11111112111112046I88GGFFIID9JROOOOUXWWdfffddfffdeZWVUYORPUURCI67FF85774111111222',
  '1111111211221204886IHFFIIDEGEROOOOObXXWdffecccddccceWYUXZYOUCCD76575867311111222',
  '1111111121111037578GF8ICIGGCPOOOOObWWZZcddeeeecceeeeeeZXWZbJKOG76675GEG740111122',
  '111111111111111478IF8HJ99JROOOOOOZWeecdffceeeecceeeeeeeWWWWVYRGQ58F756II53021122',
  '11111112111110246HEDGACBJPUOOOOOUeWVggffffdceeecceeeeeeeeWeeVCSOI7DF577FD4011122',
  '11212111111110476HDGAEEKhPOOOPOYVKCIGAhgdfffdceeccceeeeeeWZXJKYOI78I872354021222',
  '11122111111110458DGAECKKROOOPSXVCDiEIIFiAhgdfdceecdceeeeeeXObYUUQ87FD54034021211',
  '1212111111112046DGCE9JAAROOORbVJKabRMGF578DHJgcceecfcWeeeeeZUUYbPi76I87323011122',
  '1222211111120376I9H9KKAhOOOLaWXWWYbRRLSQG8775DKeeecfddeeeeWYUUYbLG76D57300111111',
  '12221111111004789GIJhJAROOOLbWZbRSSSLbXYPMiD668QZccfffdeeeWUUUYbLG75844302111111',
  '111121111223456DIDCJAKhPOOObZZULSSSRbVWZXOLMQiDiRZcffffdeeeZUUULLG65734302112212',
  '122111112045TZWh8FJJEESOOOLYWYORSQMLUZeXORRSMSQiSYWecfddeeeWXUbLLIF5412111111222',
  '2221211113FKbTgdbC9C9GJOOOUXZYULNiiIGBJKPPMSQQSLbZZZWcWahXWWZYULMDF7401111111221',
  '1211112207JUiDNecWK9GAROOOZZZYUOQIFD6787FNMQQCLUZeeWZYPNiiJVeXUPME67312111122222',
  '1111112104JRiMNMeeXH9JUOOOZWcZXYOSPRMiDDjkDNNiSYeddeUSNI6759aXURQC64011111122221',
  '2111112124bMQZRNbXVIGJUUOZcdfdWZYMQLPUPMahIiMlMXcddXMNiiD5558AURNC54111211122221',
  '222111113HaNVeOQRYaHCOYUYdfdcWZZXYRNNQSLSMSMRMOYWccSIiNMQQi875iSQI42111111122111',
  '222111124RRRcceVMXJ9BbYYeddcceeZXYYURMNNNSPORYYYZWXNiNMLObPSED5GQD30211111111111',
  '221111124SSeWYMiNZBIJUUYeWWffdeWWZYUUUUUUXXXZXYYZWYMQQLUZXUOPMG8QD30211111111111',
  '222111124SZePQiiTeBGaYUYYZeccdfddceWWWWWWZZXYUYYWcXM8FIJZULPSLi8G730211111111111',
  '222212124RcVLMNKeeBHRUbUUXWZeffffccccceccZYUYYYYWcXMi86D6MPMQSN87402222112222111',
  '111111124aXXbOSTeaHIAaaUUUYYdfddeeeeeeccceXXUUUUZcXLMMi86FNQiQND7302222111222222',
  '111111124aLVcXMQehHEhTVYUUUXceeeeccccWXXXVbOPPUYZcVPSQLQBk7iiNQF4022221222222222',
  '111001117TbQVcVaWJHJJKZXUOYWWeeeeeYPPPOOLLOObUYWdcYLUQiLLQI6iNC53121211222222222',
  '110011104IWVYYWYUEEBBhaYObWWWeZYPMMLbXWbSUWeWZXdffeOOUQiNQQGiQk42111111111112222',
  '1100111026XeVVUUOABETaKOUXeWWPNiNSbWWeWYQLRACMUZdfdPOYYRNiiQMJ842111111111111122',
  '1110111024hajBaWSBJKJThKTVWZQ8FBJabaVVVbRQNG66NUYZbSbZXYYPSSLC530111111111111111',
  '11111110246JmAZbQEKTBJTJAVeR89AKAJAJJKJJTKMPURQLRQiMPeeZYYYPPG721111111110011111',
  '11111111104kjiQiAJTAJhVTKZZiHKBAJAAABHAEEB9AMLMNi66MSZcceZYOS8301111111111100111',
  '111111112033j47GEHAAaXaBHabDJJHAJJAAECBkH9H9IENQQiiNSOecccZOQ7201111111111100111',
  '111111111124FFGNBJKJaVTEBZTGKaCGNMSSLRSKAJEHDGHG9HQLPLXcccWON4021111111211111111',
  '111111112036QMMGAaKKaKTAEYaATXA75DIGNQSLLPREIIFI9HCPOMPZccZPN4021111111111111111',
  '111122212038LLQHJKhVahhk9VZKhaXF6iQMSKNQMSLPSJAIGGHCOSQUWWYS84021111111111111111',
  '11111111103FUOQEAABThVJBBVXJKVZaIKgggfadTQQQLLLMQ9GGMMiPYYYQ73011111111111111111',
  '11111211028SUOGBKKAJKaKJ9TZaAaZZaJgdfmfmggmhQQQMMSJ99AGQUYUN40211111111111111111',
  '0111111102FPOPIBHATKJAkAEAVJJXZZZSQKffmmfmmgggQNNQMQEAGIUYS540111111111111111111',
  '0001111204FOOPFAAABAkBABAkhAAaVZZXLMJGjfmmmmmfggNiiQCE9GUPQ401111110000111111211',
  '0011111037EUUPFKhkkK9AKBBDKJAaVZZZXRRLQQjffmmmmfgJ5IMAC9XRD401111000000011111122',
  '001000104GPUUPFJEHHHJBATABAHJVXZZYZYPOYVRMAjffmmfj77NT9JXM5301111000000111112112',
  '001110104EUXWP8DkJEHKkkK9ABIBaVZZOPXZXYWZULSQABjfk7GPKGaaN6211110010000111121111',
  '011111204EUXeYQ8JABAKAkBBEkHJaaXZYPPVZWXXYXYPLNiAiQYZCBZC84111110000001011111122',
  '111111004NUZeYS8AHkTBAAJKBlHAhaaZZYPTRKaYXXYUPLMQSXXTKVJC82011000000000001111222',
  '11111124iRYWWYR6IkETHBAAJEBDFBTVXWZUPSCEAhTbYPSSSOXTKVJED42011100000111011111122',
  '11112037RObWWZUG5DI9AEKAJJGFBEKahXZXURMEHH9JRbOOOObTTAHA630211110001000111111111',
  '11112037SPbeeWUSD66FEAAHBAHFBkATaVZZbRSJCCQQSSRRPbbTkHBI420111000000011111111111',
  '1111124QOPbeWWYRCl858IE9GBDIkBJhKTZZXZaRMRLRORRRPbKHIEG7302111110111001111111111',
  '1112037SOPbeWeWOSClF57IHEBkFIBBKBhKaXVVaVUPPOObKTKDF9ED4211111110000111101111111',
  '1112035SOPYeWeZUOSQkD556Fk98HkBAJhhJaaabWYVYUYaKT98HEE53021111111000111000000111',
  '1122138RPOWWWeWbUSQAklF57F9FDBBBABJaVaVVabVbUbaTA8IHI632111111111111111100001111',
  '122035ROPbWWWeWOURQQQEll676F8FkJhBTTAJhhaahTKAJAF8HD5401111111111111111110011112',
  '222037ROPbWWWeWYOUSQMMkllF6688FlBAJaahJJBKAJEGJB6DF54022111111111111111111111122',
  '22214iPOPbWWeeWWYURQQMQklll576FHGHkAhaEJAKBJJHAD66730221111111101111111110111222',
  '22125LOPOZWeXZWWXOOMMMMQCkllF576FHDDkK9HABKEEkE573102111111110111111111111111121',
  '12124ROPbeeebXeWWbUSRSQMMJlllDF756FFHIIkG9kkEF6730021111111111111111111111111121',
  '11125ROPYeeWOYeWeXURSPMMMMQllllk856556F8HHDHF77301111111111111111111111111111111',
  '11125ROYWeZYObWWWeYPSOPSQMMAlllllllF86576667653011111111101110111111111111111111',
  '11015ROWWWYPOOYWWeYOSRUPMQMMEk9lllllllDF666GQ52021110100000111111110111001111111',
  '111246aeWeYOOOPYeWYOPPOORQMMQlEAklllllllllCSQ53011110110010111011000011111111111',
  '111114HAZWbOOOObXWYOOROOORSMMElQQQEllllllCQSD30111111101111001111110001011111111',
  '11110247VYPOOOOOOZYOUMROOURMSMkEQQCllkklCMSLD30211110001111110011110001011111111',
  '1111100486CUOOOOObUUUPSOOOOSMMQCCACCCkkCMMLi720111011001111111011111001111111112',
  '11111112479OPPPOOPObbPMPOPOSMMMQCCCAElCQQSLI720110111101111110111111111111111111'
 ],{
  '0':'#014364','1':'#004162','2':'#003f60','3':'#032d50','4':'#05183a','5':'#140c24','6':'#211326','7':'#090620',
  '8':'#2f1a2a','9':'#6f3d3a','A':'#925245','B':'#814d45','C':'#89453d','D':'#462630','E':'#78423d','F':'#3b222f',
  'G':'#5d3132','H':'#633a3b','I':'#512b30','J':'#9f5a46','K':'#af644b','L':'#d66138','M':'#b35038','N':'#903a2d',
  'O':'#eb7b43','P':'#e27341','Q':'#a34635','R':'#d36b40','S':'#c35b39','T':'#c6714e','U':'#f48549','V':'#e78f5d',
  'W':'#fca86d','X':'#f8985d','Y':'#f78f52','Z':'#fba064','a':'#d58056','b':'#e9834e','c':'#fdb683','d':'#fcc398',
  'e':'#fdad75','f':'#f9d1b1','g':'#e2a488','h':'#ba6f52','i':'#74302a','j':'#a48a86','k':'#6f3f48','l':'#592c49',
  'm':'#f7e9d6',
 }),
 raptor:pixelSprite([
  '00000000000000000000000000000000000111104662110000000000000000000000000000000000',
  '000000000000000000000000000000000002446ciiij640000000000000000000000000000000000',
  '00000000000000000000000000000010204jLLLLsmnILLcE20000000000000000000000000000000',
  '0000000000000000000000000000014cQiCAaa95JOmm8nKi11211000000000000000000000000000',
  '000000000000000000000000001100jLAAkRFnmmOCHmmmmnKL14E110000000000000000000000000',
  '00000000000000000000000000E44iH9nmmmO5VMnmJAnOzmmzLjj441000000000000000000000000',
  '00000000000000000000000120LLL38a7kzmmn9HIRmDlAGkOmly9LiW000000000000000000000000',
  '00000000000000000000011EjLnmmmnOtCC58Rs935AkpRsBHOz8nmDLE22W10000000000000000000',
  '00000000000000000000126ilmmmpOVI5HJBq3ommnrmm9H5BJlC7nmALQQ041000000000000000000',
  '000000000000000000016jLOmnnFOnFrGG5CqnmXkrn9G5Saa9ysB5zOzAKijW100000000000000000',
  '00000000000000000016iVmmnmmmomF79nXrrmn5A337tAAKpX8R9qI5tYmFVj410000000000000000',
  '0000000000000000014jzommmmYVya73ommmmnI53A5IDsDKkDMSmsHR8C7nmL100000000000000000',
  '000000000000000014iOommm9HHICGCRmpIHtqI9aStHqGlamFq3nY9RR73Inni61000000000000000',
  '00000000000000014iOmmnYznnRIqGtnmH5ll355HMnmYMIJ3mXtSanRSnSr9zBiE100000000000000',
  '0000000000000000cImmRnmmmy5VmnmonBD99rSAIC3moomn85Rat5XRDm8mknmL1E10000000000000',
  '0000000000000016iznOmom87JtomnnY55BCGH3M3G5s7zmXOSJMAC9lknDz8rmGLj20000000000000',
  '000000W00000014jlnFoonp8AGXmrBGICJl5az898nFrS5HOSJ53ACA5KSH97G8OXL61000000000000',
  '00000100000001Ei9zmoYr8ACBXm3By8yJI79XmmmmmnRSJGS7B3J75333HHBHRmnL61000000000000',
  '00001100000014jKFmomXFtCq3nmtBA9nn7ACqymmmR7IIKII9a3k9ktDCB5k8OXAjE1000000000000',
  '000010000001EQLMmmmmRHC9mmmrqBCIVmmmFDBHAkR8D3yD8OYXmzzXXOHI75lHBi20100000000000',
  '000110000002QLRnnmopA5tomXkqkaaHCGIpnXOyICBJk73yXmmmmommmmmJA7SXm9i0W10000000000',
  '000100000014jkmpmonI9KpmrCCq53r8aas5I7r93KKADOnmooooooooooomI3HB9mFL120000000000',
  '00010000002QInzmomsX9CpmkCHysMYmmnnY8M7l99y9RmooobooNNbbduNoOtmMCBnnL10000000000',
  '00010000002jKmnmozmX5CkmsC3aSOmomM9SyyG5ADMXmmoouNueuu--vwTNm5kmriLnMjE100000000',
  '000000000W4LnnmonmmsCqrmsCBIKpmmOFR9AJ8zapmmooe_wwwwfwTT_gxubmIVmKQKkjEW00000000',
  '1110000000jKnpmmOmnC5mmXCqBt9pDamnppkzm8RmoooPefffffggggwwxT-m7HpnicMlc000000000',
  '1110000016LY8pmXMmMCMmpq3SssstKnYOz3OmrpmmooueffffffUggggUwxTo5alYlcVKc200000000',
  '000000002QKn3mmVOm5KrmtBAHss5HRy9YM9mpRmmmooveffffwwUxxxUgUxToKkJaMjKHc2000000W0',
  '000000016iR8GmmkOnJ7kn3CCCCGJMKIzr9R8YnmYobbTTxfwgxxxxUUxfgxv-ztAKlQLL2000000000',
  '000000016iOlBmmDrMkJqmaCt33syJCSr9rzXnORooovewwwgUUxxxUUgggxv-ztliAiL02000000000',
  '110000000cIGrmnHMt3Crm3GAHt5BBIVMR8FnSOmooPhhfffwxUUxxxxffUxv-zkKiKijE1000000000',
  '0011000016L3nmYIr7KHn3IMOSH557MOXXOFsFoobhhhxffffxgUxxfxfxUfv-msLii6010000000000',
  '000000014i5Ymm85Vr7HnGCKFmmmXnnzRMkHFmobuPPhfffffxgxUxfggUUfwuotjijE100000000000',
  '100000016LOmmm85ID3IX3J5C3YmmOks3A38mmoobvPhxffffffUxUxxffxffPNlijEW000000000000',
  '000000016iOmmmaIH3SIt9Is7CqAK5CGtlSXnmoZuueUwgfffffUUxxfwTwxxTbzC610000000000000',
  '00000000cLRmo99J753tGKtJS7H5CBA9DASOmobN-Pfff___wwfffwUf_uuTToO5C410000000100000',
  '00000014jSmmmHMJ7GG7tqt357DJID7A3sDmobbNhffumnmmmmoobuTxfTuum3zmJj41000000000000',
  '00000014jVmozG83K5Bq8mzICBCGKA7VktmoobZuPozpnz93k33anmuffTPoOmbmOlQ2W00000000000',
  '00000014jsmmV58aD5CzxffotBB53S75AmobbNZommoUgTPdoommmmbwxgozmznKlXL0000000000000',
  '00000014j7mmS73MStIbommozIABC5CkFoNNbNoobeeePboomooooo-wfuKzfoqLLX9Q200000000000',
  '00000014jqmmOkIrMkzomoomnKkJBBD9mNNuvNouPNNozKVmmDnooodxfmqmforLcVnL410000000000',
  '00000014jKmmn9AsDsmombPoz9qla939oNduT-ZbbomqGBmffonmoobxfmnmmomC4LnKj20000000000',
  '00000014jrmnm833KsmooufTmsD5H7DYobNTw_ZoomOmnnouoomooo-UfoooobmCWjVzi61000000000',
  '0000001EjVmnmR73I3VoofummztkDKMnmbPeeT-ooooooooooooooNuPffoooooHi6iri61000000000',
  '000000016LRFmmrVAABooxomoomKGARrmNu_eTTuNNoooooooooobuu-ffoobdPmi6jDlc2000000000',
  '100000016Lppomnr33HmouooomuonFpzmNdewewff_vdooooobbduuPuufTbuuToLc4LAQ2000000000',
  '100000016LpOmomOKlkVooooZmNomzRYmNNZPewffffTeu--uvPh-egeuffNuv_TVj6jBQ2000000000',
  '100000016Lp3mmom7DVqmoobomoomRnFmobNZheThfffxTThwgw__wTPuvUvu_wgzj4cLQE000000000',
  '000000016LaB8zmmMkl7VoodwomomnnYooobZduuPeffffU_wgggguNNN-hwuvUfoL61LjE000000000',
  '00000002QlOC7XFomF79GmNbuvmommFmooobZNNheTeffff_wwwebooob-Uw_NvfoL61jc2000000000',
  '00000014j9VClnammm8OVmoddPhNommooooobNNPeTwfffwwTPPboNbob-fffdNgoL61400000000000',
  '00000002iOKLGzVMmmmXHzmb_uuTNmmoooooob-vTeTwff_TPPdooPePN-fffbbTzL61100000000000',
  '0000000cKFLWBa9lXmonV5moobubvmmooooooobdvTTTwwhuhbuboommoooduobbljE0000000000000',
  '00000001l8j2C58Ip8mmzqVmmbbbbYmooooooooN--PeThPPbdgguoooomooooNmi610000000000000',
  '0000000clMj2IDyJROnmnsInmmooYzmooooooboobNdu-PPoNT__eTuNoooNuNbKQEW0000000000000',
  '00000002LL6iFptHz8FYnF3q7z8mzmmooooooZooNbbZudobPPvhPhTeu-TToPmL6100000001000000',
  '00000014jL1KmrA8nAOFnnRKCCAmmmmooooooZNNNbbTNobZPggwwTudbbooobBQ2000000000000000',
  '1000000EjjiRmsRmD5FznYnOABBGmoomoooooNNNbbufdoommooooooommmoTmBj2000000000000000',
  '1000000WEQImn7mnGlnFmzMY8tB3VooomoooobdNdbuweNbbooooooooooooTVrL4100000000000000',
  '000000014j9oyloMCVnOmnKnF95sHmbomoooooNNNbZ_whNb--booooooooTmGpL6100000000000000',
  '000000014jyo7nmHCVnmmpkaY3lIOVobomoooobZNZNu__-NbbNZbboobbevACm8jE10000000000000',
  '0000000000Lm9mmqCknom7AVnGSIaVmNoomoooob-NNNdeeZbbbbZd-uPvgoqDmnj610000000000000',
  '0010000016Ln8OnBCymmnDA7mK7k5FMoboomoooobbNZNvwuZdbbbNduuvgzq9mnj410000000000000',
  '00010000WEiMXJsiCOmmnDJAn9GaBkFmbboomooooob-dNhTudddZduPPTgzq9mOj410000000000000',
  '011000000W4LnHLjKmmnmyCHzFCMOBRkmZboomooooobNZZTTZZuhTTTTfoJHzYOj410000000000000',
  '001W0000002jyOijtmmmmDCH8nJ9mSVnlmbboommoooooNZdhvuhhuPe_fm5VnM8j410000000000000',
  '001100000002isi1Cmmmm3BBknOAmoVmlCzmooommoooobNZZPPPNoThTxztYOLIQ200000000000000',
  '0000000000001LI1imnOmtBqHOnJOomRVcjL8moommmoooobd-duudhvfotFm8Li6100000000000000',
  '0000000000002ELjQVOOmSICG3ODHmmDIQ64jLKVmmmmmoobbNNduuPgoIymm8Cj2000000000000000',
  '00000000000010216iLLnzaGHKKKqnoMi411401jLKOlknmmoobZZbozJqnmmIjEW000000000000000',
  '00000000000000102QLKnXnIVVqiL8mMi4101W226cjQiLLLVnmmm8B9IKmznL610000000000000000',
  '00000000000000000cQipzmaaMtjjtmVjE00000010EEE22EjiiiiLqODnzOyi2W0000000000000000',
  '0000000000000000004QKFrmzrBQjBmi610000000WWWW000E6646jBJpmJ8Kc2000000W0000000000',
  '0000000001011000001EisHnmsL62LmL610000000000000011110QLCmmBIj4100000000000000000',
  '000000000111100000021jBAmBQ00Klj200000000000000000014iiLmOicc0000000000000000000',
  '0000000000001000000022cInlQ4jLjE00000000000000000000010KFIQE00000000000000000000',
  '000000000000110000000WEjK9L6c0E10000000000000000000016jzKQ0000000000000000000000',
  '000000000000111000000002jKBj411000000000000000000000WEjli00000000000000000000000',
  '00000000000000W0000000002cii410000000000000110000000002c200000000000000000000000',
  '000000000000001000000000W2E20000000000100000000000000010W00000000000000000000000',
 ],{
  '0':'#004162','1':'#004061','2':'#004263','3':'#250f20','4':'#004465','5':'#100a22','6':'#014567','7':'#291020',
  '8':'#471920','9':'#3b151f','A':'#1e0d21','B':'#090823','C':'#040723','D':'#301220','E':'#004364','F':'#561e20',
  'G':'#0c0821','H':'#1a0c21','I':'#140b22','J':'#170b22','K':'#220f22','L':'#021f3e','M':'#40171f','N':'#f0804c',
  'O':'#4c1b20','P':'#f78f58','Q':'#003b5d','R':'#531b1f','S':'#37141f','T':'#f8945c','U':'#f99c65','V':'#331422',
  'W':'#004161','X':'#5e1f20','Y':'#61201f','Z':'#f2824d','a':'#3e161f','b':'#ee7c4a','c':'#003e60','d':'#f28350',
  'e':'#f9975e','f':'#faa067','g':'#fb9e64','h':'#f89259','i':'#022544','j':'#003556','k':'#2d1120','l':'#2b1222',
  'm':'#7c2a21','n':'#66211f','o':'#df6a3f','p':'#501b1f','q':'#080620','r':'#44171f','s':'#33121f','t':'#210d20',
  'u':'#f38854','v':'#f58e58','w':'#f99b63','x':'#f99e66','y':'#361420','z':'#5a2020','-':'#f48550','_':'#f89860',
 }),
 eagle:pixelSprite([
  '000000000000000000000000000000000mEm000m3UEEEE0000000000000000000000000000000000',
  '000000000000000000000000000000000lOYEsm0U8acLasEEE000000000000000000000000000000',
  '0000000000000000000000000000Em000EycQ2yslK8a2QuKKKs00000000000000000000000000000',
  '000000000000000000000000000ml3yEsaK382gfrK8K3KuQK88E0000000000000000000000000000',
  '0000000000000000000000000syrcc88382OK38fggO8K332uKO3m000000000000000000000000000',
  '0000000000000000000000000msKrffgf8KK8K3K8Off228KgO28s0sE000000000000000000000000',
  '00000000000000000000000mEUKK33KO2Q52ab33K33Ou2OOLu828mU3000000000000000000000000',
  '000000000000000000mE00E38OO883bb33QBgLO8K33b8uO32pK82UU8s00E00000000000000000000',
  '000000000000000000myyEbK8KKK3KOufOKupg55f8K3bOF8K5O328K2KsU300000000000000000000',
  '000000000000000000myfr8K3KKKOuQL2O2OLuOLPgO83K2LOg2K88OO8K8U00000000000000000000',
  '0000000000000000msU3aQgu2O8228KK33L83PfK3LQ8K328QfO83OO3K83m00000000000000000000',
  '000000000000000mUOuQ222O82g5QLL2OKuOKaP2O3cf8KO3LrKK328KKKays0000000000000000000',
  '000000000000000sO2aKOfOOL55u2OK8KKLKK358f8brOKO3c2K33O33KOff8s000000000000000000',
  '000000000000000UEl3O2K33KrcQ5uu283883b22afK38KKKuO33KKK82833O3m00000000000000000',
  '0000000000000000EKOfK33388KbqLru8K3OKKKfKr233KKf233333K8O28bmsm00000000000000000',
  '0000000000000000U8aO3KKOOKKOOf8OfK38OK38OK23K88O3KK3K88K3K2Os0000000000000000000',
  '0000000000000000U38f282O8cQ5fOf88O8K88K3OO882OO888KK8883KK3OU0000000000000000000',
  '000000000000000E38288OOQPQOK33K88O22O8OOfg8g5g5f5OKO388KKK8K3E000000000000000000',
  '0000000000000E3KOO33K2QQO8K3K888f2gpg2gpBfQJ5JBBgK2p8ra88382OaUm0000000000000000',
  '0000000000000m3KK3KO2uf28K8O2OOpg5kBgpJBgP1JkzPL8QJB5c382KKKOc8s0000000000000000',
  '00000000000000mml822f2f2fuu2ffgB5kJwJ1kBJ1111XxxJ11JB5KKu888bllE0000000000000000',
  '000000000000000mK2K2ffO8f2Ou5QJpk1k11111111111111111XBu3u2Of3E000000000000000000',
  '000000000000000sOKKfOKbK8O5J5wJJ11WWCCWWWWW111111111kJJOruOOKs000000000000000000',
  '000000000000000U8322K38Ofpkk5Jk11WCCCCCCCCW1111WW111JJJ5aL28K3000000000000000000',
  '000000000000000m382OK82gJ11BBk11WCCCCCCC1111WWWCW11kJJJBaOO83U000000000000000000',
  '000000000000000msKKK8OgJ11JBkk11WWWWWW11111WW111111k1kJJuKK330000000000000000000',
  '00000000000000000s38O2Jk1kJ111111111111111111111111111JJp83KU0000000000000000000',
  '00000000000000000E3OOuJ1kk1111111111111111111111111111JJ5O88U0000000000000000000',
  '00000000000000000E38OuJ1111111111WCCWW1111WCW1WW111111kJQ28KU0000000000000000000',
  '00000000000000000m38Ouw111111111CCCCCCCW1WCCWCCCWW1111kJwf23E0000000000000000000',
  '000000000000000000UO2uJkkk11WWWCCCCCCWWC1CCCCCCCCCWW1kkJB22Km0000000000000000000',
  '000000000000000000UO2uJJJJWCCCCCCCCCC1WCk1CCCCNzjLcLowJJB22Km0000000000000000000',
  '000000000000000000Ea2LJJJ1zxLQPj9jXzWJkC1Jkwxc88OLLLL2PJw2Os00000000000000000000',
  '000000000000000000m322JJJxO2Lc2O888fppkCCJp2882uwk111kBJwOKUys000000000000000000',
  '0000000000000000myraKOBJBPX1kBxLr8O2f51CCWpff2rccLQgpJJJBKawkcE00000000000000000',
  '0000000000000000UP1J8KPJJJJ5frqGqGL2FFJ1CW5g2oeGOGr2g5BkBaw1uPU00000000000000000',
  '0000000000000000DP2Xk8Qk1J5F2PwPww5g5gpk1kpBP5BBwXpQpJ11wqkuF5U00000000000000000',
  '0000000000000000D5FQJLQk11kJBBJJBgg555pk11Jpp55pBJJ1WW11PcPgJPU00000000000000000',
  '0000000000000000DBpwuLQJkWW1kBBp5pBpJBB11k1JBBBJJk1CWWWkPu5pJwU00000000000000000',
  '0000000000000000UPp1B2QJ1WCWkkkJJJJkkpB11k111kJkWWWW1WWkP2JJJxs00000000000000000',
  '0000000000000000EGJkpOQJ1WCCWWkkkk11JpBk1kkWW1kJJJ11WC1kBOwkJaE00000000000000000',
  '0000000000000000maJJFfQJk1WCW11111WWB5kWWkJ1CW111k1WCC1kwL5JBDm00000000000000000',
  '00000000000000000UXwgPuJJ1111111WCC15JWCCCkB1CCW1WCCCW1kPuBJQl000000000000000000',
  '00000000000000000EQkguLJkk1111WCCCWBBW6666WJJCCCCCCCC11kPL5JLs000000000000000000',
  '00000000000000000EaJJLLJkk111WCCCWJBkwWCCNwWkkCCCCCCW111POPkcm000000000000000000',
  '000000000000000000DJ1wrB1111WCCCW1kBgOw1JuOgB11WCCCC1111QL1X30000000000000000000',
  '000000000000000000soWXLB1111WCCC111kpggppBJBk11WCCCW111kLQ1cs0000000000000000000',
  '000000000000000000m3xkLwk111WCCW11zPuOrwkPcLw111WCCW111BLQLl00000000000000000000',
  '0000000000000000000m3OOPJk111WCXwQLOKK8ccc8KcQQPzWC111kwLKl000000000000000000000',
  '00000000000000000000msa5Bk111WzQc88O8Lr888L2K822r9C111JBfU0000000000000000000000',
  '000000000000000000000ma5wXk11Wx2rrQwzBwXXXkwwuLLcQWWzzJPfU0000000000000000000000',
  '000000000000000000000myuPXwX11LLQuPQuFF5PuFgQwuQ5u11zwwPfs0000000000000000000000',
  '0000000000000000000000l2PwwwkWP55uLFgguufu5gFuQQ5P11PwPP2s0000000000000000000000',
  '0000000000000000000000E8uwPQzWwuk1111k1W1W1111WkxwWwuPQQaE0000000000000000000000',
  '0000000000000000000000EKuPQQX1Pw111W1XXX9Xz1111WXw1wuxQ2ym0000000000000000000000',
  '0000000000000000000000m3O2QuPJPX1111Bu28OO25k11WzxXwPL28U00000000000000000000000',
  '00000000000000000000000s38fQuPQw1111B528OOfB1WW1XPPPQ2O3E00000000000000000000000',
  '00000000000000000000000U2K8ruuOQz1WWW1wxxQzW11WzxLuQ2K8am00000000000000000000000',
  '00000000000000000000000spL38rLuxwwWCWWWWWNWWWWzwQOr2K3Qqm00000000000000000000000',
  '00000000000000000000000sPJr3KOQuQQzzWXNCCNXXNzPLcOOK3uPDm00000000000000000000000',
  '00000000000000000000000swJp238f8OQQPXwXzXzWXwwQO2OO3uwIqm00000000000000000000000',
  '00000000000000000000000sw1Bpr3KK2fLQuxzPuwXPPQQfOK3uwSjqm00000000000000000000000',
  '00000000000000000000000sw1Jppga38O2uuQxx2LQxLL2O3KuJeAjYm00000000000000000000000',
  '00000000000000000000000sw11Bpp58baOO2LLLfOL22O83KuJoAMIYE00000000000000000000000',
  '00000000000000000000000sX11Jppp52K33KaO8OK8KK3KO5JXdiiZoU00000000000000000000000',
  '00000000000000000000000sw111BBBpB52aa3333333aOF5BkXAMnT9am0000000000000000000000',
  '0000000000000000000000mlP111kJBpppp5FO28OOO2g5pBJ1zSAinZqs0000000000000000000000',
  '0000000000000000000000EKP111kJBppBpp55gFFg555pBJ11jiAMevHUm000000000000000000000',
  '00000000000000000000mEb2pk111kJppkkBpppp5555BJJk11HSiS7ZZqbE00000000000000000000',
  '0000000000000000000m3385gJ11111Jpk11JB5555pJJJk11jAiMSh4Ic33s0000000000000000000',
  '000000000000000000s3KyrBgJJk111kpB111kBppBJJJJ111nAAdnvVXcyay3s00000000000000000',
  '0000000000000000ms3Kay855BJB1111JpJ1111JJJJJJk111XedhHIZo3yaa33Um000000000000000',
  '00000000000000ms3KayaabLpBJBk111kBBk111111JJJ11111ktvzz1q3aayaaa3E00000000000000',
  '000000000000ms33aaayaa38ppBBBk111JBBk11111JJ1111J1IRZ1nc3Kaay3aaa3UE000000000000',
  '00000000000ml3Kaaaa3Kay3uBBBBBk111BBBJkJJBJ1111kJX7tv9Db3aay33aaaaK3sm0000000000',
  '0000000000s3KaaKKaa33aa3KrQBBBBk11kBBBpp5pk1111BJvZzHG33aaa333aaKKaa33E000000000',
  '00000000s3yaaK33KaaK33aa3bKcpBBpk1kBBBBBBJ1J111JJt9cyb3aaK333Kay333aay3sm0000000',
  '000000m33aaaK333KKKK333aaK33KcQBBk1kBBBBBkJJ11JQuYybbKaaK3333aay3333aaa33m000000',
  '00000m3Kaaa33333KK333333aaK33b3rrcBJJBBBBBB1wcr3b333KaaK3333KaK333333KaaK3m00000',
  '0000m3KaaK333333333333333KaaaK3bb3aaaaaaaaaaKbb333KaaK333333aa333333333KaK3m0000'
 ],{
  '0':'#024162','1':'#f98745','2':'#712820','3':'#0f0c29','4':'#7c7d5d','5':'#bf4926','6':'#fcb37e','7':'#4c5355',
  '8':'#411720','9':'#ba7548','A':'#933c46','B':'#db602f','C':'#fba166','D':'#26293c','E':'#00274c','F':'#9e3021',
  'G':'#5b3b39','H':'#765d4b','I':'#9b6344','J':'#ed7136','K':'#261024','L':'#85412a','M':'#be4845','N':'#de8754',
  'O':'#572423','P':'#bd5f33','Q':'#a14c2d','R':'#325e5e','S':'#733d48','T':'#a78850','U':'#111c3a','V':'#63725d',
  'W':'#f99456','X':'#d47440','Y':'#3e3338','Z':'#927553','a':'#351d30','b':'#000428','c':'#6d382e','d':'#5f4e4d',
  'e':'#824d44','f':'#88301e','g':'#af3c22','h':'#49665d','i':'#aa4848','j':'#af6343','k':'#f17d3f','l':'#001137',
  'm':'#033456','n':'#89634c','o':'#8e583a','p':'#d25226','q':'#502d32','r':'#612d2b','s':'#031d40','t':'#5f6257',
  'u':'#973e2a','v':'#726b58','w':'#cd6835','x':'#a95836','y':'#201a33','z':'#e27f46',
 }),
 fulcrum:pixelSprite([
  '0000000000000000000000000000000000000000II0III0000000000000000000000000000000000',
  '0000000000000000000000000000000000000hhdGlhR33hIhhI00000000000000000000000000000',
  '000000000000000000000000000000000I6lUG3FX33cFWcG3clRII00000000000000000000000000',
  '0000000000000000000000000000000Ih3GbX333ccDDcXFFFX3bbRhI000000000000000000000000',
  '000000000000000000000000000000IlcXbRlb3cFXc33X3Dc3bb3lblI00000000000000000000000',
  '00000000000000000000000000000hbDcGl3c3FFcDFDbbbGbGGGGbDbRI0000000000000000000000',
  '0000000000000000000000000000hG3bRbXXXXc3bbbGbbGGG3cXFcXXGRd000000000000000000000',
  '00000000000000000000000000IhbX3lbXDbbGR33GRRGcX3bbb3FWFWF3bI00000000000000000000',
  '0000000000000000000000000IGDFX3b3cGRGbcc33cDXDcXclb33D3cXFDlhI000000000000000000',
  '0000000000000000000000000hbFX3bG3bGcXc33cFFFc3XWX3cDGGbGGcXblGh00000000000000000',
  '0000000000000000000000000dXF3b3DDbcWWWcXFX3b3XFXFcc3bGbGRGcccc600000000000000000',
  '000000000000000000000000lFSX3cXDXFroNHXFcGbcDD33ccFXcbcbRRGcFcRh0000000000000000',
  '0000000000000000000000IRDSFXFFFF95nJnroF3srWcbc3b3DXXGcXb3bGXFDl0000000000000000',
  '0000000000000000000000hcrXXFX3gnZZxxn59WruNFcFF3c33b3c3XccXb3XcRh000000000000000',
  '0000000000000000000000RDXcFccrxOOOOxJJffJnNWgoF3FFclcX3c3RccGbc3h000000000000000',
  '000000000000000000000hGcXgX3rxOOOZxJJJxJJJnNJ9FXcFc3333GGGbbRlbDlI00000000000000',
  '000000000000000000000GXXWX3rnZOOxJJJJJJJJJJnnoWFpFFcFcc3b33GGlGXbh00000000000000',
  '00000000000000000000hGFFX3H5JxOOJJJJJJJxZJJJJnr9NroF9FXFD3D3c3RccR00000000000000',
  '00000000000000000000hbFX3HuJJxOZJJJJJxZxxJJJJJJJVN5N99orWc3X3bGG3G00000000000000',
  '0000000000000000000IRDW3XNnJJZZJJJJJJxOOOOJJJJJJJn55uN5NoFDX3GXDcG00000000000000',
  '0000000000000000000IGXXcX9JJJJJnfnxxJJJZZxJJJJJJJJ5u55u55oFXDGcFcl00000000000000',
  '0000000000000000000IbWccgVxJJJJff5VfxZJJJJJJJJJJJn55uu55u59XFc3cGl00000000000000',
  '0000000000000000000h3F3FSfZJJJJJJJnfNfJJJJJJJnJJnu555u555uNWXFcbllh0000000000000',
  '00000000000000000IIhFX3XFxZJJn555fnxJfNffJJJJJ5NNNNuu55u5No9DXFcblh0000000000000',
  '0000000000000000devRXcDDBOZJnnJJJVNVJxJVoofJJJnnnnNNuNu5uNooFcFX3l00000000000000',
  '0000000000000006TOA7b3DcMOxJJxOOOZJfNVJJJfo999oN5nnn5uu5uoooH3XXbl00000000000000',
  '00000000000000IkfYZfcXDsOZJxJJO11OxJJVNunJJJfffVNNNuu55uNoooH3XF3l00000000000000',
  '00000000000000lmrwYJQ3cTOxxfgW9JOOxJJJnVNVnJJJJJnnnNNu5ur9NNWccFbl00000000000000',
  '0000000000000IPJWgFnYGXZOxVF333FonJJJJJJJfVNNVVNNNu55u5ur9NNWc3XGl00000000000000',
  '0000000000000IPNWugoV3HOxngWpF3GbXNJJJJJJJJJnnJJJnVNN55oroNNgD3XGR00000000000000',
  '0000000000000IPo9xNrV38OJfruJJ5rsb3rJJJJJJJnnnnJJJJJfNuoroNNgXX3GI00000000000000',
  '0000000000000IPunno9YsAOJVrN5nJJ59pF9JJJJJJJJxxJJJJJJnNooNNNX3X3GI00000000000000',
  '0000000000000IPnnoiFYBOxnorgXXFH9NNNunJnJJJJJJJxxJJJJnNooNNgcccblI00000000000000',
  '0000000000000IPJfgiHsBOxJogFcPCPycprNnJnnnJJJJ9HYounf55NoNNW3ccGh000000000000000',
  '00000000000000lMfFpVcTOJfN9fJfMQvb3FWN55uunJnuF3GbcFXFuuoNNFbD3Rh000000000000000',
  '00000000000000IBnimYcKxfzZx9NxnVrFX3XWu5uuuuNo9gF3GRb3p5oNNsc3GkqUI0000000000000',
  '00000000000000IQJY9PsxxZxfnNgp9VNgWFFiVJn5NgWgSouN9rFc3rNN9cc3YJJrd0000000000000',
  '00000000000000I7OxpGqZJn5JJJurFiFFFggrZOxfFDFXcspo55NrDFNur33gn9FHd0000000000000',
  '00000000000000I7OnP39ZJJOOOJJnuorggrrfOZxVFF3e4ElberNNrgN5pbboHwFWd0000000000000',
  '00000000000000IGfYbXVZJO111ZJJJJnunuuZ1xJ9WWFrMQvb3bp9SoN5pGprFiWrd0000000000000',
  '000000000000000hkccc9xxO1OxJJJJJJJJnJOOJnoWWWgoNN9rs3Wgou5s3oW9WgPh0000000000000',
  '000000000000000IlDccfJJxZxJJJJJJxxJJZ1ZJ5NorWFponJVrWFgruu3kgH5r9U00000000000000',
  '000000000000000RDFbkJJJJJJJnnnuN9oJJO1xJ55uNorFXiWWWr9g95NkpDWNoph00000000000000',
  '00000000000000h3FcGFJJnJJnn5NgWFrfnx1OJn5nJnn5uo99ouV9oo5rsoiFoobI00000000000000',
  '0000000000000IRcXGbg5NN555urFFWYOOJZ1ZJnnfJxJJJnJJnuuVoNnsc5FWNPh000000000000000',
  '0000000000000I3F3RcWoruu9FDXWNrj1ZxO1ZJJJorVJJJxxZxJuuNuN3FoFNrl0000000000000000',
  '0000000000000IXXGGcFWH5HbRcXXrgYZOO11OJJfV9FonJZOOZJnNN5HGFWN9lI0000000000000000',
  '000000000000IRbcblGX3po3G3c3cFFckJZ1OJJJ5xOpFNnxOOOJ5NN5sGWVfbI00000000000000000',
  '000000000000IGDcGRbDbFFGbGR3FXc3GkJJJJJnnOzrWg5nxOxnuuurbbWnMd000000000000000000',
  '000000000000I3F3l3cbbX3RRbbGb3XDcRQn5n5uoVrSoF95nJnuuu5FbGknYI000000000000000000',
  '000000000000RGDGcX3lbcGbGFWGRbbGcblQNoHPbbFgrWFN5uuuuu9cbbpuvI000000000000000000',
  '000000000000lcFXXbbG33c3brNDRpXbGGbRGGGlbbXccFbXuuNNNNgG3byyI0000000000000000000',
  '000000000000bXcFbRbcbcXlbgn9GkVrp3bGRRG33ccXbbblH5NrNogG3ch000000000000000000000',
  '000000000000Gb3DRG33GbbRcSnJHcKOAfKFD3GGlbb3bl3lcNugr9cGlDy000000000000000000000',
  '000000000000dlX3G3GGGbGR39uJn9XTO11zOYrXFsGlGGGl3oNFWpRlbDl000000000000000000000',
  '0000000000000lc3bGG3GbGGcWoJxJVWp8mO1xOfVFGGXclRcWXcFcGG3GI000000000000000000000',
  '000000000000IlccGG3GGbRGXrNonJZZKrHqqqTQsbcgrXGGXXccX3Gl3G0000000000000000000000',
  '000000000000h3XbG33GbGRbcrnggfJxZxnV9gWiFru5oFG3X3cb3blGc3I000000000000000000000',
  '000000000000hb3bcDGGbRGccgnNWFrV5nnJJnuNun5N93G3bb3l3bR3cbI000000000000000000000',
  '000000000000Ilb3F3G3GGbcbFnJoWXXpHounnnnuooNpRb3G33bGGGcb60000000000000000000000',
  '0000000000000hGlXXcGGGbGbFonn9c3GbcFHgrrWrug3RbGGbb3GRb3GI0000000000000000000000',
  '0000000000000IRlXX3GbllGXFSNxfWc3XXFFXFg9uoXcllGbRb3blbGlI0000000000000000000000',
  '00000000000000Ibc3l3bRG3ccWuVN99WWoNo9rVnNFDcbRbbRlGGlblI00000000000000000000000',
  '00000000000000IGbbRcbb3bG3FggWWggonxnJnJfWc3GGRGblllGGGd000000000000000000000000',
  '0000000000000006GG3c3c3lGDX3XFXcDrNfJfn9FFcblRGGlGbGlRkPh00000000000000000000000',
  '000000000000000hlGXbD3GlG33cXcbbDWgWoWrXcXGGllbGRG3GRs5YRI0000000000000000000000',
  '000000000000000hRl333GbGRGGc3bb3XXFXFDXX33lRlb3Gl3bGDo5NP6I000000000000000000000',
  '00000000000000hR3cR3G3cllllblb33bDc3XGccGGRlG3blb3lbSuu5Qcc600000000000000000000',
  '000000000000hlbDerGRRcclllbGRb3GG3GG3lbGRlbGRbGRGlRFNu59ct2cGh000000000000000000',
  '0000000000I6GataP5QblG3b333lGGlllGGGGllGGGbbRbbRRG3ruNuQwtt2ibhI0000000000000000',
  '00000000hhbDataaP55gGRG33c3G3blllllRlRG3b333lGGRbXgNuu9cttawaaDGI000000000000000',
  '0000000dbw2ttwiaPnuoFGl3R3cccblRbbRbbl333cbbllRbFgouNNsat2w2ttLaGI00000000000000',
  '00000IRwttt2iD2aPJnNSFGGlbDXbGlb3GG3bb3G33GGlR3WWruuuHwt2wattt2taDGI000000000000',
  '000IhRDtt2t2wwtaPnnuogFGRl33GRG3bbc3lbGl3GRRbXFWrNu59c2twitt2atttLilh00000000000',
  '0IdGiatawataii2aPnnnN9gFbllllblbDcbGlllllRGbFWWSNuuukwLwwtt2ww2t22t2DyhI00000000',
  'hbattt2wit2waia2GQJnNNrWWXbGRllG3GRlllllGbFWWWSNu5usDtawatawDat22tttt2c3h0000000',
  'a2ttttiwataDaiiLD7Jn5NNrWWWXbGRlllRRGlGXWWWWg9Nu5uk32twwtawDitt2t22222tt36I00000',
  'tttttiDwttiDaawtwPfnnNoNgWWWWX33RRbcFsFWWWWgoounoeD2tiw2tiDitttt2wwia2tt2Db6I000',
  'tta2awwataww22Da2bennNoNogWWWWgWDcFgWWWWWWgooun9cwt2iDatiDittt2aiwattttt2LaDlI00',
  'taa2www2tiDit2wataG7JN9NNogWWWWWWWWWWWWWgrooo9sbiL2iDitiDi2tttaDi2ttttttt2tLwR00'
 ],{
  '0':'#024160','1':'#feb97b','2':'#af2d25','3':'#48161e','4':'#8e716b','5':'#f8732f','6':'#0b1733','7':'#763e30',
  '8':'#c27a54','9':'#cb592b','A':'#ec945a','B':'#9a573e','C':'#6a5053','D':'#6f1922','E':'#54363e','F':'#8d2f1a',
  'G':'#270c1f','H':'#a94a28','I':'#082d4b','J':'#fe8744','K':'#dd7d49','L':'#ca3626','M':'#cb6a40','N':'#e46329',
  'O':'#fda768','P':'#562928','Q':'#8e4530','R':'#0e0722','S':'#c7491b','T':'#ae603e','U':'#3b212a','V':'#e07038',
  'W':'#a1391d','X':'#7b271a','Y':'#b95731','Z':'#fe9957','a':'#9e2924','b':'#371221','c':'#5d1e1d','d':'#1b1c33',
  'e':'#662e28','f':'#ed793d','g':'#b5431f','h':'#10223e','i':'#8b2223','j':'#e48952','k':'#823a27','l':'#1d1228',
  'm':'#d17547','n':'#fc7e39','o':'#d85925','p':'#9d4326','q':'#9b4932','r':'#c05028','s':'#732f25','t':'#bc3025',
  'u':'#ee6b2c','v':'#482129','w':'#7d1e23','x':'#ff914c','y':'#301929','z':'#f08c50',
 }),
};

// Boss mechanisms use a two-pixel grid relative to the reactor.
// Small unarmed aircraft seen far below the player on the island airstrip.
function trainerSprite(shadow){
 const a=surface(21,25);
 for(const s of [-1,1]){
  const r=(color,x,y,w=1,h=1)=>box(10+(s>0?x:1-x-w),12+y,w,h,shadow?'#06223a':color,a);
  const p=rasterPlate.bind(null,r);
  p(ink,0,-12,2,-7,2,-3,10,1,10,4,2,3,1,7,5,9,5,11,0,10);
  p(s<0?'#fffbd8':'#b0c9d1',0,-10,1,-7,1,-2,9,1,9,3,1,2,0,8,4,9,0,9);
  r('#de8429',7,1,2,2);r('#29506a',0,-5,2,4);r(gold,0,7,1,4);
 }
 return a.canvas;
}
const trainer=trainerSprite(false),trainerShadow=trainerSprite(true);
function drawBoss(b){
 c.save();
 c.translate(Math.round(b.x),Math.round(b.y));
 c.scale(2,2);
 const rect=(color,x,y,w=1,h=1)=>box(x,y,w,h,color);
 const plate=rasterPlate.bind(null,rect);
 const [shade,steel,light,trim]=[
  ['#354568','#8195ad','#d5ecf2','#ef3923'],
  ['#333a32','#778551','#d8da89','#ff9623'],
  ['#423976','#a7bcee','#faffff','#a44bff'],
  ['#383954','#7785a6','#dae5f4','#ff9c24']
 ][stage];
 function panel(x,y,w,h,color=steel){
  rect(ink,x+2,y,w-4,h);
  rect(ink,x,y+2,w,h-4);
  rect(shade,x+1,y+2,w-2,h-4);
  rect(color,x+2,y+1,w-5,h-5);
  rect(light,x+3,y+1,w-6);
  rect(light,x+1,y+3,1,h-7);
  rect(ink,x+3,y+3);rect(ink,x+w-5,y+h-6);
 }
 function vents(x,y,n,w){
  rect(ink,x-1,y-1,w+2,n*3+1);
  for(let i=0;i<n;i++){
   rect(steel,x,y+i*3,w,2);
   rect(light,x,y+i*3,w);
  }
 }
 function gun(x,y){
  c.save();
  c.translate(x,y);
  c.rotate(-clamp(Math.atan2(g.p.x-b.x-2*x,g.p.y-b.y-2*y),-.85,.85));
  for(const dx of [-4,1]){
   rect(ink,dx,0,4,22);rect(steel,dx+1,2,2,18);
   rect(light,dx+1,6,1,13);rect(trim,dx,17,4,2);
  }
  panel(-9,-9,18,18);
  rect(ink,-6,-5,12,5);rect(trim,-5,-4,10,2);
  c.restore();
 }
 function kraken(){
  // Bow wave and a broken wake trailing the stern.
  for(let i=0;i<100;i++){
   const x=(i*37+225-Math.floor(g.t*35)%225)%225-112;
   const y=(i%2?1:-1)*(29+i%7-Math.max(0,x-66)*.65);
   rect(i%3?'#a4e8ec':'#fffde5',x,y,2+i%6,1+i%2);
  }
  plate(ink,-100,-22,-76,-30,62,-30,91,-17,109,0,90,18,62,31,-81,31,-100,21);
  plate(trim,-98,8,105,-1,88,17,61,29,-80,29,-98,19);
  plate(steel,-98,-21,-75,-28,61,-28,88,-16,105,-1,63,25,-81,25,-98,15);
  plate(light,-98,-21,-75,-28,61,-28,88,-16,59,-25,-76,-25,-98,-17);
  plate(shade,-94,-16,67,-18,98,0,66,21,-94,18);
  for(const y of [-24,19]){
   for(let x=-78;x<64;x+=8)rect(ink,x,y,5,3);
   for(const x of [-74,44]){
    panel(x,y-3,26,10);
    for(let i=0;i<5;i++)rect(trim,x+3+i*4,y,2,4);
   }
  }
  for(const x of [-33,19]){
   panel(x,-21,15,40);
   vents(x+4,-15,6,7);
   rect(trim,x+2,7,10,5);
  }
  panel(-19,-36,38,27);
  rect(ink,-15,-31,30,6);
  for(let x=-13;x<14;x+=5)rect(aqua,x,-30,3,3);
  rect(ink,-2,-49,5,16);
  const radar=Math.round(12*Math.cos(g.t*3));
  rect(ink,-Math.abs(radar)-1,-47,Math.abs(radar)*2+3,6);
  rect(light,-Math.abs(radar),-46,Math.abs(radar)*2+1,3);
  for(const part of b.parts.slice(0,2)){
   const x=part.side*56;
   panel(x-21,-16,42,32,shade);
   if(!part.dead){gun(x-10,0);gun(x+10,0)}
  }
 }
 function titan(side,dead){
  for(const dir of [-1,1]){
   const y=dir*39+Math.round(b.step*side*dir*6);
   const x=74+Math.round(4*Math.cos(5*g.t)*dir*side);
   plate(ink,20,0,30,dir*22,x,y+dir*9,x+9,y-dir*8,57,dir*6);
   plate(steel,25,0,34,dir*19,x,y+dir*6,x+5,y-dir*6,56,dir*9);
   plate(trim,45,dir*15,x,y+dir*3,x,y,48,dir*14);
   panel(x-9,y-12,23,26);
   vents(x-4,y-7,5,12);
   panel(48,dir*22-9,20,19);
   panel(53,dir*22-5,10,10,trim);
  }
  panel(-2,-27,39,55);
  panel(17,-32,14,57,shade);
  vents(20,-26,5,8);
  for(let i=0;i<4;i++)rect(trim,20,6+i*4,7,2);
  panel(29,-19,30,40,shade);
  if(dead)return;
  panel(36,0,16,40);
  rect(ink,39,7,10,30);
  rect('#b46b37',40,8,8,25);
  rect(gold,41,9,2,24);
  panel(35,29,18,13,shade);
  rect(b.cd<.38?white:'#cb6bff',38,37,12,3);
  panel(30,-26,28,40);
  vents(36,-20,5,16);
  rect(ink,33,-3,21,10);
  for(let x=35;x<54;x+=5)rect(trim,x,-2,3,7);
 }
 function aurora(dead){
  const tip=Math.round(-39+53*b.sweep);
  plate(ink,0,48,108,tip+6,91,tip-16,52,-23,18,-40,0,-24);
  plate(steel,0,45,105,tip+5,90,tip-13,52,-20,18,-37,0,-22);
  plate(light,7,41,104,tip+5,59,tip+13);
  plate(shade,19,21,99,tip+2,88,tip-9,53,-16);
  plate(trim,65,-9,89,tip-8,99,tip+2,89,tip-2);
  plate(light,70,-3,88,tip-4,83,tip+2);
  for(const x of [19,34]){
   const y=x===19?-44:-35;
   const plume=6+Math.round(3*Math.sin(g.t*34+x));
   plate(trim,x-5,y,x,y-plume-5,x+6,y);
   plate(white,x-3,y,x,y-plume,x+3,y);
   panel(x-7,y,15,44);
   rect(ink,x-5,y+1,11,7);rect(aqua,x-4,y+1,9,3);
   vents(x-3,y+11,5,7);
   plate(ink,x-7,y+28,x+7,y+28,x,26);
   plate(light,x-5,y+29,x+4,y+29,x,19);
  }
  plate(ink,0,-36,16,-14,20,20,0,58);
  plate(light,0,-33,14,-13,17,19,0,54);
  plate(steel,0,14,11,20,0,49);
  plate(shade,0,17,6,25,0,39);
  panel(43,-17,24,24,shade);
  if(dead)return;
  plate(ink,42,-19,54,-32,67,-15,64,5,55,22,44,6);
  plate(light,44,-18,54,-29,65,-14,62,5,55,18,46,5);
  plate(shade,47,-12,55,-23,62,-10,55,13);
  plate(trim,49,-8,55,-17,60,-8,55,8);
  rect(white,54,-11,2,12);
 }
 function tempest(dead){
  // The carrier sheds the outer flight decks in its last phase.
  const broken=dead||b.phase===3;
  if(!broken){
   plate(ink,38,-30,112,-52,105,-7,67,20,36,13);
   plate(steel,39,-28,110,-49,103,-9,66,17,38,10);
   plate(light,41,-28,110,-49,87,-37);
   plate(shade,70,-24,107,-43,101,-13,70,8);
   plate(trim,85,-11,106,-31,104,-22,85,-5);
   vents(89,-32,4,8);
  }
  plate(ink,0,-56,20,-45,31,-23,76,-26,79,8,36,23,0,52);
  plate(steel,0,-53,18,-43,30,-21,74,-24,76,6,35,20,0,49);
  plate(light,0,-53,18,-43,30,-21,19,-28);
  plate(shade,0,-47,13,-41,18,30,0,47);
  for(let y=-42;y<39;y+=8)rect(white,6,y,1,4);
  plate(trim,17,28,51,10,40,16,16,34);
  panel(20,-19,34,32);vents(25,-13,5,18);
  panel(21,5,21,10,shade);rect(ink,24,8,14,5);
  for(const x of [38,68]){
   const y=x===38?-30:0;
   panel(x-13,y-17,27,34,broken&&x===68?shade:steel);
   if(broken&&x===68){
    vents(x-8,-10,7,16);rect(red,x-5,0,9,2);continue;
   }
   rect(trim,x-11,y-13,22,3);
   for(let j=0;j<12;j++){
    const angle=j*tau/12+g.t*3;
    rect(ink,x+9*Math.cos(angle)-2,y+9*Math.sin(angle)-2,5,5);
    rect(aqua,x+7*Math.cos(angle)-1,y+7*Math.sin(angle)-1,3,3);
   }
   rect(ink,x-4,y-4,9,9);rect(white,x-2,y-2,5,5);
   rect(ink,x-3,y+11,7,11);rect(trim,x-1,y+12,3,8);
  }
 }
 if(!stage)kraken();
 else for(const part of b.parts.slice(0,2)){
  c.save();
  c.scale(part.side,1);
  if(stage===1)titan(part.side,part.dead);
  else if(stage===2)aurora(part.dead);
  else tempest(part.dead);
  c.restore();
 }
 // Armor recedes in two steps around the exposed power plant.
 const radius=9+Math.max(1,b.phase)*2;
 for(const [size,color] of [[19,ink],[17,steel],[radius+1,shade],[radius,ink],[radius-2,'#ac1036'],[radius-4,red],[radius-6,gold],[4,white]]){
  const r=size,d=Math.round(r*.45);
  plate(color,-d,-r,d,-r,r,-d,r,d,d,r,-d,r,-r,d,-r,-d);
 }
 for(const a of b.parts){
  const x=Math.round((a.x-b.x)/2),y=Math.round((a.y-b.y)/2);
  if(a.dead||a.flash>0){
   if(a.dead){
    for(let i=0;i<6;i++){
     const rise=(g.t*23+i*6)%36;
     rect('#211e32bb',x+5*Math.sin(i+rise*.2)-5,y-rise,10,9);
    }
   }
   stamp(sprites.fire,x,y,a.dead?1:.6);
  }else if(b.cd<.38){
   rect(red,x-5,y+8,10,4);
   rect(white,x-3,y+9,6,2);
  }
 }
 c.restore();
}

