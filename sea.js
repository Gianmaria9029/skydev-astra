'use strict';
const mapWidth=fieldWidth/2,mapHeight=fieldHeight/2;
const ocean=surface(mapWidth,mapHeight),rand=generator(786),clouds=[];
const field=Float32Array.from({length:65536},rand);
function noise(x,y){
 const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;
 const f=(a,b)=>field[(a&255)+((b&255)<<8)];
 return (1-v)*((1-u)*f(i,j)+u*f(i+1,j))+v*((1-u)*f(i,j+1)+u*f(i+1,j+1));
}
function terrain(){
 const sea=['#073663','#083d6a','#084672','#094f7b','#095986','#0a648d','#106e92','#147a99'];
 for(let y=0;y<mapHeight;y++)for(let x=0;x<mapWidth;x++){
  const sample=v=>noise(x/52,v/40)*.54+noise(x/16,v/8)*.26+noise(x/6,v/1.6)*.2;
  const fade=Math.max(0,1-(mapHeight-y)/32);
  const n=sample(y)*(1-fade)+sample(y-mapHeight)*fade;
  box(x,y,1,1,sea[n*8|0],ocean);
 }
 for(let k=0;k<6;k++){
  const b=surface(128,80);
  for(let y=0;y<80;y++)for(let x=0;x<128;x++){
   const X=x+180*k;
   const f=1-Math.hypot((x-64)/59,(y-40)/30)+noise(X/13,y/11)*.61+noise(X/4,y/4)*.16;
   if(f>.57)box(x,y,1,1,f>.8?'#fffef1':'#bbdcf2',b);
  }
  clouds.push(b.canvas);
 }
}
terrain();
// Each entry gives the time the landmark crosses mid-screen, x, radii and terrain.
const passage=[
 [0,111,135,118,'beacon'],[3.5,757,103,87,'reef'],[6,341,54,30,'sand'],
 [10,690,194,129,'lagoon'],[14,40,82,151,'rock'],[16,259,118,92,'village'],
 [20,817,134,176,'jungle'],[24,445,139,52,'reef'],[27,157,86,75,'rock'],
 [31,657,93,105,'sand'],[35,32,144,164,'bay'],[39,614,183,148,'port'],
 [43,241,75,69,'reef'],[47,60,158,195,'jungle'],[51,731,132,88,'bay'],
 [55,484,114,50,'sand'],[58,824,75,88,'rock'],[62,216,190,168,'volcano'],
 [66,698,115,117,'reef'],[70,57,122,98,'rock'],[74,526,168,88,'lagoon'],
 [79,118,151,121,'village'],[83,751,67,84,'reef'],[88,621,144,209,'runway'],
 [91,71,134,75,'sand'],[96,399,188,95,'bay'],[100,845,122,159,'rock'],
 [104,150,129,117,'beacon'],[109,571,123,128,'lagoon'],[112,48,80,74,'reef'],
 [117,260,184,150,'temple'],[120,819,105,143,'jungle'],[125,529,120,58,'rock'],
 [129,49,135,164,'bay'],[133,639,167,90,'sand'],[138,583,141,123,'radar'],
 [142,219,83,94,'reef'],[146,806,119,189,'rock'],[150,332,136,68,'lagoon'],
 [155,173,148,142,'harbor'],[159,749,146,101,'jungle'],[163,467,74,45,'sand'],
 [167,67,127,162,'reef'],[171,681,161,117,'volcano'],[175,222,107,83,'rock'],
 [180,797,169,152,'bay'],[185,69,125,158,'jungle'],[190,580,164,92,'reef'],
 [196,215,116,103,'lagoon'],[201,852,130,148,'rock'],[206,419,121,55,'sand']
].map(([time,x,w,h,kind],id)=>({time,x,w,h,kind,id}));

function island({w,h,kind,id}){
 const pad=64,cx=w+pad,cy=h+pad,a=surface(cx*2,cy*2);
 const rng=generator(3217+id*71),roll=n=>Math.floor(rng()*n),surf=[],trees=[];
 const r=(color,x,y,W=1,H=1)=>box(x+cx,y+cy,W,H,color,a);
 const deep='#123648',pine='#12483e',sand='#d9bf83',stone='#787366',light='#b7ad88';
 const coast=['#09638d','#0a7d97','#10959c','#20a9a8','#52c6ba','#96dbbd'];
 const rocky=kind==='rock'||kind==='volcano',ring=kind==='lagoon'||kind==='reef';
 const tilt=.45*Math.sin(id*4);
 for(let y=-cy;y<cy;y+=2)for(let x=-cx;x<cx;x+=2){
  const u=x/w+tilt*y/h,v=y/h,X=x+id*253;
  const n=noise(X/46,y/45)*.55+noise(X/17,y/13)*.29+noise(X/5,y/4)*.16;
  let d=(.98-Math.hypot(u,v))*Math.min(w,h)+(n-.5)*53;
  if(ring||kind==='bay'){
   const shift=kind==='bay'?(id%2?.72:-.72):.09;
   d=Math.min(d,(Math.hypot(u-shift,v+.06)-(kind==='reef'?.79:.56))*Math.min(w,h)+(n-.5)*36);
  }
  if(kind==='reef')d-=8;
  if(d<-32)continue;
  if(d<0){
   const f=Math.floor((d+32)*.18);
   r(coast[f],x,y,2,2);
   if(rng()<.08)r(f>2?'#7bdfcc':'#0a7f96',x,y,roll(5)+1);
   if(d>-4&&rng()<.34)surf.push([x,y]);
   continue;
  }
  let col=d<2?'#f4efd1':d<6?'#ebd495':d<10?sand:d<14?'#859453':n>.52?'#2d7749':pine;
  if(rocky&&d>3)col=d<7?'#444754':n>.56?'#847866':n>.45?'#635d57':'#504955';
  if(kind==='sand'&&d>8&&d<25)col=sand;
  r(col,x,y,2,2);
  if(d>5&&rng()<.09)r(rocky?'#393946':'#ab995e',x,y,roll(3)+1);
  if(!rocky&&d>(kind==='sand'?26:15)&&rng()<.061)trees.push([x,y]);
 }
 for(const [x,y] of trees){
  const b=roll(4)+3;
  r('#0c4038',x-b+2,y,b*2,b);r('#195e43',x-b,y-b,b*2,b+2);
  r(roll(2)?'#378342':'#478d48',x-b,y-b,b+2,b-1);
  r('#81ac49',x-b+1,y-b-1,b-1,2);
  if(roll(11)===0){
   r('#493e32',x,y-10,2,13);
   for(let j=0;j<7;j++){
    const angle=j*tau/7+x;
    for(let i=0;i<11;i++)r(j%2?'#7ba541':'#549344',x+i*Math.cos(angle),y-11+i*Math.sin(angle)*.7+i*i*.036,i<8?3:1,2);
   }
  }
 }
 if(rocky){
  const size=Math.min(w,h)*.79;
  const rock=['#363443','#463f49','#554c4e','#655956','#756557','#897564','#a08c75'];
  for(let y=-h;y<h;y++)for(let x=-w;x<w;x++){
   const u=x/w+tilt*y/h,v=y/h,d=Math.hypot(u,v);
   if(d>.88)continue;
   const n=noise(x/21,y/19)*.6+noise(x/6,y/8)*.4;
   if(d>.68+n*.24)continue;
   const angle=Math.atan2(v,u);
   const ridge=noise(23*Math.cos(angle)+n*2,23*Math.sin(angle)+d*4);
   const shade=3-1.6*Math.sin(angle+.8)+(ridge-.5)*4+(n-.5)*4+rng()-.5;
   r(rock[clamp(Math.floor(shade),0,6)],x,y);
  }
  if(kind==='volcano'){
   for(let j=0;j<5;j++){
    let x=0;
    for(let i=0;i<size*(.45+j*.078);i++){
     x+=roll(5)-2;
     const u=x+(j-2)*i*.4-tilt*i;
     r('#492f34',u-2,i-12,7,3);r('#c45028',u,i-12,3,2);r('#ef8a31',u,i-12);
    }
   }
   for(let j=-22;j<=22;j++)for(let i=-35;i<=35;i++){
    const d=Math.hypot(i,j*1.6)+roll(5);
    if(d<35)r(d>30?'#ad7653':d>21?'#422d37':d>14?'#983723':'#de6126',i,j-12);
   }
  }
 }
 function building(x,y,W,H,roof){
  r(deep,x+4,y+5,W,H);r('#493e37',x-1,y-1,W+2,H+3);
  r(roof,x,y,W,H);r('#e3bf8a',x,y,W);r('#765446',x,y+H/2,W,Math.floor(H/2));
  for(let i=2;i<W;i+=4)r('#301d293f',x+i,y+1,1,H-2);
  r('#d4a671',x,y+H/2,W);
  for(let i=3;i<W;i+=5)r('#392e32',x+i,y+H-2,2,2);
 }
 function pier(x,y,len){
  r(deep,x+3,y+3,12,len);r('#875a40',x,y,12,len);
  for(let i=0;i<len;i+=4)r('#c49462',x,y+i,12,2);
  for(let i=0;i<len;i+=13){r(deep,x,y+i,2,3);r(deep,x+10,y+i,2,3)}
 }
 if(kind==='beacon'){
  const x=12;
  pier(-37,54,95);r(stone,x-20,0,40,28);building(x+13,-3,20,16,'#ae5131');
  for(let j=0;j<63;j++){
   const b=7+Math.floor(j/9);
   r(j%26<13?'#c45337':'#e6d9ac',x-b,j-51,b*2);
   r('#613d39',x+b-6,j-51,6);r('#f3d9a8',x-b+2,j-51,2);
  }
  r(deep,x-13,-55,26,6);r('#ffbf56',x-7,-65,15,10);
  for(let i=-8;i<=8;i+=4)r(deep,x+i,-66,1,11);
  rasterPlate(r,'#ad3d2c',x-12,-65,x,-76,x+12,-65);
 }
 if(kind==='village'||kind==='port'||kind==='harbor'){
  const town=kind==='village';
  r('#b49667',-w*.56,-7,Math.floor(w*1.12),14);
  for(let i=-2;i<=2;i++){
   const x=i*Math.floor(w*.24);
   r('#ac905b',x-3,-h*.48,6,h);
   for(const s of [-1,1])building(x-10,s*26-7,town?19:30,town?13:19,roll(2)?'#bf613c':'#a3987a');
   if(i%2===0)pier(x-5,h*.47,Math.floor(h*.72));
  }
  if(!town){
   r('#5f6e68',-94,42,188,43);r(light,-94,83,188,3);
   for(let i=0;i<12;i++){
    const x=-85+i%6*29,y=47+Math.floor(i/6)*16;
    r(deep,x+2,y+2,24,12);r(['#a74831','#397684','#b69452'][roll(3)],x,y,24,11);
    for(let j=2;j<24;j+=3)r('#ffffff42',x+j,y,1,10);
   }
  }
 }
 if(kind==='runway'){
  r('#898968',-46,-166,92,332);r('#424955',-37,-160,74,320);
  for(let i=0;i<500;i++)r('#282b3844',roll(72)-36,roll(316)-158,1,1+roll(7));
  for(let i=-150;i<160;i+=20)r('#303845',-37,i,74);
  for(const s of [-1,1]){
   r(light,s*33,-151,2,302);
   for(let j=-150;j<=150;j+=15)r('#f4bd5a',s*39,j,2,3);
   for(let j=-2;j<=2;j++){
    r('#636969',s<0?-68:34,j*41-6,34,13);
    r('#ceb765',s<0?-68:34,j*41,34);
   }
   for(let j=-3;j<=3;j++)r('#bcb7a5',s*24,j*29,4,11);
   for(let i=-4;i<=4;i++)r('#dbcfaa',i*6-1,s*130-10,3,20);
   for(let j=-2;j<=2;j++)building(s*73-16,j*41-10,33,23,'#849991');
  }
  for(let j=-113;j<119;j+=18)r('#dfc799',-1,j,3,10);
 }
 if(kind==='temple'){
  for(let i=0;i<7;i++){
   const w=87-i*11,h=61-i*7;
   r('#38463c',-w,-h,w*2,h*2+8);r(stone,-w,-h,w*2,h*2);
   r(light,-w,-h,w*2,3);r('#9a9979',-w,-h,3,h*2);
   r('#53594c',w-5,-h,5,h*2);r('#8f876f',-w,h-3,w*2,3);
   for(let j=-w;j<w;j+=8){r('#54544c',j,-h,1,5);r('#53544a',j,h-4,1,5)}
   for(let j=-h;j<h;j+=6){r('#515745',-w,j,8);r('#41493c',w-8,j,8)}
  }
  building(-16,-16,32,20,'#b69c70');r(deep,-6,-5,12,14);
  for(let i=0;i<26;i++)r(i%2?light:stone,-12,10+i*3,24,3);
  for(const s of [-1,1])for(const j of [-1,1])building(s*107-11,j*50-10,22,20,'#91896b');
 }
 if(kind==='radar'){
  r(stone,-51,-51,102,102);building(23,39,41,20,'#8a958c');
  for(let j=-44;j<=44;j++)for(let i=-44;i<=44;i++){
   const d=Math.hypot(i,j);
   if(d<44)r(d>41?deep:d>37?light:d%9<1?'#41515a':i+j<-23?'#b9c3aa':i+j<12?'#829493':'#536b73',i,j);
  }
  for(let i=-35;i<=35;i++){r(deep,i,i);r(deep,i,-i);r(deep,i,-1);r(deep,0,i)}
  r('#303e4d',-6,-6,12,12);
 }
 return {image:a.canvas,surf,cx,cy};
}
const glitter=Array.from({length:Math.round(fieldWidth*fieldHeight/1800)},()=>[rand()*fieldWidth,rand()*fieldHeight,rand()*6]);
// Each dome contributes its visible upper surface to a shared height map.
function cumulus(random,palette){
 const w=176,h=144,z=new Float32Array(w*h),a=surface(w,h);
 function puff(cx,cy,alt,r){
  for(let y=Math.max(0,Math.floor(cy-r));y<Math.min(h,cy+r);y++){
   for(let x=Math.max(0,Math.floor(cx-r));x<Math.min(w,cx+r);x++){
    const d=r*r-(x-cx)**2-(y-cy)**2;
    if(d>0)z[y*w+x]=Math.max(z[y*w+x],alt+Math.sqrt(d));
   }
  }
  if(r<5)return;
  for(let i=0;i<8;i++){
   const angle=(i+random())*tau/8,dist=r*(.55+random()*.42);
   puff(cx+dist*Math.cos(angle),cy+dist*Math.sin(angle),alt+r*(.08+random()*.28),r*(.29+random()*.22));
  }
 }
 puff(68+random()*38,65+random()*14,5,30+random()*5);
 puff(51,58+random()*35,1,19+random()*7);puff(124,58+random()*35,1,19+random()*7);
 const height=(x,y)=>x<0||y<0?0:z[y*w+x];
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
  const k=y*w+x,v=z[k];
  if(!v)continue;
  const dx=(z[k+1]-z[k-1])*.5,dy=(z[k+w]-z[k-w])*.5;
  const light=(dx*.56+dy*.78+.35)/Math.hypot(dx,dy,1);
  let shadow=0;
  for(let j=3;j<=24;j+=3)shadow=Math.max(shadow,height(x-Math.round(.7*j),y-j)-v-j*.54);
  const rim=height(x-2,y-3)===0?2:0;
  const tone=2.7+v*.083+light*3.1-Math.min(2.4,shadow*.23)+rim+noise(x/5,y/5)*.8;
  box(x,y,1,1,palette[clamp(Math.floor(tone),0,10)],a);
 }
 return a.canvas;
}
// Daylight cumulus and matching shadows share the same silhouettes.
let tradeClouds;
function cloudPass(t){
 if(!tradeClouds){
  const random=generator(206);
  const colors=['#487496','#5688a8','#69a2bf','#7cb5cc','#95c9d9','#acd9e4','#c4e7ec','#daf4f2','#e8fafa','#fffdf0','#fffde8'];
  tradeClouds=Array.from({length:5},()=>{
   const image=cumulus(random,colors),mask=surface(image.width,image.height);
   mask.drawImage(image,0,0);mask.globalCompositeOperation='source-in';
   box(0,0,image.width,image.height,'#082245',mask);
   return {image,shadow:mask.canvas};
  });
 }
 // Leave the central flight path open. The shadow falls downwind of the cloud.
 const banks=[];
 for(let i=0;i<12;i++){
  const side=i%2?1:-1,scale=1+(i%3)*.52;
  const x=midX+side*(305+118*Math.cos(t*.17+i*7));
  const y=(i*427+t*(64+scale*21))%1550-400;
  if(y<-300||y>fieldHeight+180)continue;
  banks.push({...tradeClouds[i%5],x,y,scale});
 }
 c.save();
 for(const a of banks){
  c.globalAlpha=.27;
  stamp(a.shadow,a.x+55,a.y+82,a.scale);
 }
 for(const a of banks){
  c.globalAlpha=.46+.36*clamp((Math.abs(a.x-midX)-245)/130,0,1);
  stamp(a.image,a.x,a.y,a.scale);
 }
 c.restore();
}
function swells(t){
 for(let i=0;i<42;i++){
  const phase=t*.42+i*.718,life=phase%1;
  const x=(field[i]*1000+t*6)%1000-68,y=(field[i+49]*724+t*37)%724-35;
  const length=11+i%13;
  c.globalAlpha=Math.sin(life*Math.PI)*.74;
  for(let j=0;j<length;j++){
   const k=j/length-.5,u=x+4*j,v=y+k*(i%2?11:-13)-k*k*24+2*Math.sin(j*.55+i+t*2);
   const crest=Math.sin(j*1.76+i+life*5);
   box(u,v+2,5,3,'#083d6a');
   box(u,v,5,2,'#248caa');
   if(Math.abs(k)<.37&&crest>-.48){
    box(u,v,4,crest>.45?2:1,crest>.45?'#dcfff6':'#67cbd4');
    box(u+1,v-2-life*4,2,1,'#64bcce');
   }
  }
 }
 c.globalAlpha=1;
}
function gulls(t){
 for(const [start,dir,alt] of [[11,1,190],[35,-1,345],[71,1,260],[100,-1,156],[131,1,370],[161,-1,224]]){
  const age=t-start;
  if(age<0||age>10)continue;
  for(let i=0;i<7;i++){
   const row=Math.ceil(i/2),side=i%2?1:-1;
   const x=midX+dir*(age*120-535-row*34),y=alt+side*row*25+age*12+Math.sin(age*2+i)*6;
   const flap=Math.sin(age*8+i*1.8);
   box(x+9,y+15,12,2,'#052b4580');
   box(x-1,y-2,3,7,'#e1e9dc');
   for(const s of [-1,1])for(let j=1;j<=7;j++){
    const v=y+Math.round(.14*(j-3)**2+flap*j*.45);
    box(x+j*s,v,2,2,j>5?'#294766':'#fffbe6');
   }
  }
 }
}
function coastStation(kind,x,y,t){
 if(kind==='beacon'){
  c.save();c.translate(x+12,y-60);c.rotate(t*1.35);
  for(let i=0;i<48;i++){
   const h=2+Math.floor(i*.38);
   c.globalAlpha=.54*(1-i/48);
   box(i*4,-h,4,h*2,'#fff7a4');
  }
  c.restore();box(x+9,y-63,7,6,white);
 }else if(kind==='radar'){
  c.save();c.translate(x,y);c.rotate(t*1.85);
  for(let j=-30;j<=30;j++){
   const u=10-Math.round(j*j/64);
   box(u-4,j,10,2,ink);box(u-3,j,7,1,'#c1d9d3');box(u+2,j,2,1,white);
   if(j%6===0)box(u-3,j,6,1,'#507382');
   box(12-Math.abs(j)*.48,j,2,1,'#354658');
  }
  box(0,-2,18,4,ink);box(1,-1,16,2,white);box(14,-3,6,6,gold);
  c.restore();
 }
}
function airfield(x,y,elapsed){
 for(const s of [-1,1])for(const j of [-2,0,2]){
  c.save();c.translate(x+45*s,y+j*41);c.rotate(-s*Math.PI/2);
  stamp(trainer,0,0,1);c.restore();
 }
 // Lift off before the far threshold, then diverge from the ground shadow.
 for(const start of [-3.6,.15]){
  const age=Math.max(0,elapsed-start);
  if(age>4.5)continue;
  if(start>0&&elapsed<start){
   // Taxi from the last hangar once the leading plane has cleared the runway.
   const taxi=clamp((elapsed+2.35)/2.5,0,1);
   c.save();c.translate(x-45*(1-Math.min(1,taxi*2)),y+41-41*Math.max(0,2*taxi-1));
   c.rotate(Math.PI*.5*(1-clamp((taxi-.4)*5,0,1)));stamp(trainer,0,0,1);c.restore();
   continue;
  }
  const climb=Math.max(0,age-2),u=x-24*climb*climb,v=y+(start>0?0:114)-39*age*age;
  c.globalAlpha=.48*Math.max(0,1-climb*.6);
  stamp(trainerShadow,u+2+climb*37,v+3+climb*54,1);
  c.globalAlpha=1;
  c.save();c.translate(u,v);c.rotate(-climb*.18);
  stamp(trainer,0,0,1+climb*.43);c.restore();
 }
}
// The disturbance begins during the alarm. The hull reaches full visibility
// before its existing three-second invulnerability ends.
function krakenWater(t,b){
 const age=t-missions[0].duration;
 if(age< -3||age>=4)return;
 const x=b?b.x:midX,y=b?Math.max(138,b.y):138;
 const force=clamp((age+3)/1.8,0,1)*clamp((4-age)/1.7,0,1);
 c.save();
 for(const side of [-1,1]){
  const cx=x+side*144,cy=y+17;
  for(let j=0;j<3;j++){
   c.globalAlpha=force*(.34-j*.07);
   c.fillStyle='#022748';c.beginPath();c.ellipse(cx,cy,81-j*20,42-j*11,0,0,tau);c.fill();
  }
  for(let i=0;i<200;i++){
   const angle=side*(age*3+i*.086),r=9+i*.42;
   c.globalAlpha=force*(.6+.32*Math.sin(i*.22));
   box(cx+r*Math.cos(angle),cy+r*.5*Math.sin(angle),6,3,i%8<2?'#e1fff6':'#40bcca');
  }
 }
 for(let i=0;i<4;i++){
  const p=((age+3)*.65+i*.25)%1;
  c.globalAlpha=force*(1-p)*.85;
  for(let j=0;j<260;j++){
   const a=j*tau/260,r=124+245*p+4*Math.sin(a*12-t*5);
   box(x+r*Math.cos(a),y+r*.4*Math.sin(a),6,2,j%5?'#5ed2da':'#dcffff');
  }
 }
 c.restore();
}
function surfaceKraken(b,age){
 c.save();c.globalAlpha=clamp((age-.4)/1.25,0,1);
 drawBoss(b);c.restore();
 // Ballistic fans of foam, with lower sheets peeling away from the bow.
 const random=generator(920);
 for(const side of [-1,1])for(let i=0;i<215;i++){
  const a=age-.69-random()*1.04,speed=40+random()*118,lift=62+random()*162;
  const root=122+random()*78,base=12+random()*53;
  if(a<0||a>1.28)continue;
  const x=b.x+side*(root+speed*a),y=b.y+base-lift*a+196*a*a;
  if(y>b.y+base+10)continue;
  const size=Math.max(1,Math.floor(6-5*a));
  const tail=Math.max(0,a-.055);
  const trailY=b.y+base-lift*tail+196*tail*tail;
  for(let k=0;k<4;k++){
   const u=x-side*speed*(a-tail)*k/4,v=y+(trailY-y)*k/4;
   box(u,v,size,2,k<2?'#bcffff':'#39adbed9');
  }
  box(x,y,size,2,i%3?'#a1eff0':'#fffde8');
 }
}
function sea(t,flight=false,boss=null){
 const offset=Math.floor(t*28)%fieldHeight;
 for(let y=offset-fieldHeight;y<fieldHeight;y+=fieldHeight)c.drawImage(ocean.canvas,0,y,fieldWidth,fieldHeight);
 if(flight){swells(t);krakenWater(t,boss)}
 for(const site of passage){
  const y=Math.round(fieldHeight/2+((t-site.time+315)%210-105)*50);
  if(y<-site.h-65||y>fieldHeight+site.h+65)continue;
  const {image,surf,cx,cy}=site.art??=island(site);
  c.drawImage(image,site.x-cx,y-cy);
  if(flight){
   coastStation(site.kind,site.x,y,t);
   if(site.kind==='runway')airfield(site.x,y,(y-fieldHeight/2)/50);
  }
  for(const [u,v] of surf){
   const f=Math.sin(t*3+u*.08+v*.11);
   if(f>0)box(site.x+u,y+v+f*3,3,2,'#eeffffcc');
  }
 }
 for(const [x,y,a] of glitter){
  const n=Math.sin(a*21+t*2.7);
  if(n>.4)box(x+n*4,(y+t*44)%fieldHeight,2+(a|0),2,n>.95?'#a1eeec99':'#63d6ec55');
 }
 if(flight){gulls(t);cloudPass(t);return}
 c.globalAlpha=.16;
 for(let i=0;i<7;i++)stamp(clouds[i%clouds.length],(105+i*313+t*8)%(fieldWidth+260)-130,(i*160+t*95)%1120-100);
 c.globalAlpha=1;
}

// Two long strips move under the aircraft. Draw the masonry and ice just once.
const stripHeight=4320,cityHeight=4608, fires=[], landscapes=[],smoke=[];
const turbines=[[28,2600],[104,2666],[37,2750],[310,3900],[389,3960],[310,4020]];
// Use the same entry trajectory as the mech. The road carries each mark
// downstream after the foot lifts. Nothing here enters collision processing.
const dustPuffs=[];
function titanLanding(t){
 const elapsed=t-g.mission.duration;
 if(elapsed<0||elapsed>6)return;

 for(let i=0;i<5;i++){
  const contact=(Math.PI*.5+i*Math.PI)/5;
  const age=elapsed-contact;
  if(age<0||age>3)continue;
  const step=i%2?-1:1;
  const entry=contact/3;
  const x=midX+entry*titanOffset(contact),y=177-292*(1-entry)**2;
  for(const side of [-1,1]){
   const dir=side*step;
   const px=x+side*(148+2*Math.round(4*Math.cos(5*(g.mission.duration+contact))*step));
   const landing=y+78*dir+12;
   if(landing<fieldTop-24)continue;
   const py=landing+age*54;

   const rng=generator(154+i*29+side);
   c.globalAlpha=clamp(3-age,0,1);
   for(let j=0;j<10;j++){
    const angle=(j+rng())*tau/10;
    let u=px,v=py;
    for(let k=0;k<12;k++){
     const a=angle+rng()-.5;
     u+=5*Math.cos(a);v+=3.8*Math.sin(a);
     box(u,v+3,5,3,'#c38c5b');box(u,v,6,k<6?5:3,'#211926');
    }
   }
   c.globalAlpha=1;
   if(age>1.3)continue;
   for(let j=0;j<16;j++){
    const a=j*tau/16,r=(1-Math.exp(-age*4))*(46+rng()*52);
    c.globalAlpha=.92*(1-age/1.3);
    stamp(dustPuffs[j%3],px+Math.cos(a)*r,py+Math.sin(a)*r*.58-age*48,1+age*2.7+rng());
   }
   c.globalAlpha=1;
  }
 }

}
const cityCars=[],fallingBlocks=[];
function cityDetails(t,scroll,period){
 const screenY=v=>(v*2+scroll+300)%period-300;
 for(const [x,v] of cityCars){
  const y=screenY(v);
  if(y<0||y>fieldHeight||Math.sin(t*5+x+v)<.28)continue;
  for(const dx of [0,7]){
   box(x*2+dx-2,y-2,7,5,'#ffb34e55');
   box(x*2+dx,y,3,2,'#ffe7a4');
  }
 }
 for(const {image,x,v} of fallingBlocks){
  const y=screenY(v);
  if(y< -image.height||y>fieldHeight)continue;
  const age=(y-125)/54;
  // Lower floors give way first. Each upper slab settles on the rubble.
  for(let j=image.height;j>0;j-=16){
   const u=Math.max(0,j-16),drop=clamp((age-(image.height-j)*.0015)/1.55,0,1)**2;
   const shift=Math.floor(drop*(image.height-j)*.91);
   c.drawImage(image,0,u,image.width,j-u,x+Math.round(drop*Math.sin(j)*10),y+u+shift,image.width,j-u);
  }
 }
 // Warm reflected light is confined to the industrial end of the route.
 const heat=clamp((t-92)/11,0,1);
 if(heat){
  c.globalAlpha=heat*.24;box(0,0,fieldWidth,fieldHeight,'#c43e0a');c.globalAlpha=1;
 }
}
function firelight(x,y,r,t){
 const radius=r*(.92+.08*Math.sin(t*9+x)+.04*Math.sin(t*17+y));
 const g=c.createRadialGradient(x,y,0,x,y,radius);
 g.addColorStop(0,'#ffaf54a6');g.addColorStop(.33,'#fa5c1d65');g.addColorStop(1,'#ff491000');
 box(x-radius,y-radius,2*radius,2*radius,g);
}
function ruins(){
 const a=surface(fieldWidth,cityHeight*2),rng=generator(426);
 const roll=n=>Math.floor(rng()*n);
 let target=a;
 const r=(col,x,y,w=1,h=1)=>box(x*2,y*2,w*2,h*2,col,target);
 // Single-pixel girders, cables, seams and railings over two-pixel masonry.
 function line(col,x,y,u,v){
  const steps=Math.max(1,Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v))*2));
  for(let i=0;i<=steps;i++)r(col,x+(u-x)*i/steps,y+(v-y)*i/steps,.5,.5);
 }
 const poly=rasterPlate.bind(null,r);
 const pit='#251f2b',char='#39313a',dust='#79615a',rust='#a3573d',rim='#b48a68';
 const ground=[0x43353c,0x514044,0x5d4947,0x70554c,0x815f4f,0x926e57];
 const soil=a.createImageData(mapWidth,cityHeight);
 for(let y=0;y<cityHeight;y++)for(let x=0;x<mapWidth;x++){
  const n=noise(x/46,y/32)*.52+noise(x/7,y/6)*.32+rng()*.16;
  const color=ground[Math.floor(n*6)],i=4*(x+y*mapWidth);
  soil.data[i]=color>>16;soil.data[i+1]=(color>>8)&255;soil.data[i+2]=color&255;soil.data[i+3]=255;
 }
 const base=surface(mapWidth,cityHeight);base.putImageData(soil,0,0);
 a.imageSmoothingEnabled=false;a.drawImage(base.canvas,0,0,fieldWidth,cityHeight*2);
 // Broken boulevards and abandoned traffic.
 const roads=[[44,0,1240],[139,0,471],[207,0,900],[301,0,1490],[389,0,572],
  [44,4460,cityHeight],[139,4460,cityHeight],[207,4460,cityHeight],[301,4460,cityHeight],[389,4460,cityHeight],
  [88,925,2210],[355,1620,2820],[182,1980,2550],[35,2420,3310],[249,2740,3480],
  [128,3160,3760],[378,3250,4010],[64,3870,4460],[296,3940,4460]];
 for(const [x,top,end] of roads){
  r(dust,x-15,top,30,end-top);r('#383340',x-12,top,24,end-top);
  for(let y=top;y<end;y+=10)r('#95765d',x,y,.5,5);
  for(const s of [-10,10])r('#837065',x+s,top,.5,end-top);
  for(let y=top;y<end;y+=7)r(pit,x-15,y,3,.5);
 }
 for(const y of [78,275,471,900,1240,1680,1980,2210,2550,2820,3310,3760,4010,4460]){
  r(dust,0,y-12,mapWidth,24);r(char,0,y-10,mapWidth,20);
  for(let x=0;x<mapWidth;x+=8)r('#987959',x,y,4);
  for(const [x,top,end] of roads)if(y>=top&&y<=end)for(let n=-7;n<=7;n+=3){
   r('#957e6d',x-15,y+n,4);r('#957e6d',x+12,y+n,4);
  }
 }
 function wreck(x,y){
  if((x+y)%3===0)cityCars.push([x,y]);
  r(pit,x,y,6,10);r(rust,x,y,5,8);r('#b07954',x,y,1,8);
  r(char,x+1,y+1,3,5);r(dust,x+1,y+3,3,2);
 }
 for(const [x,top,end] of roads)for(let i=0;i<12;i++)wreck(x+roll(19)-10,top+roll(end-top));
 function rubble(x,y,n){
  for(let i=0;i<n;i++){
   const w=roll(4)+1,u=x+roll(36)-18,v=y+roll(21)-10;
   r(char,u+1,v+2,w,2);r(roll(2)?dust:'#57474a',u,v,w,3);r('#94735d',u,v,w);
  }
 }
 for(let i=0;i<420;i++){
  let x=roll(mapWidth),y=roll(cityHeight);rubble(x,y,12);
  for(let j=0;j<20;j++){r(pit,x,y,2);x+=roll(4)-2;y++}
 }
 function crater(x,y,size){
  for(let j=-size;j<=size;j++)for(let i=-size;i<=size;i++){
   const d=Math.hypot(i,j*1.25)+noise(i/6,j/5)*6+roll(2);
   if(d<size)r(d<size*.65?pit:d<size*.82?char:j<0?'#423038':'#977057',x+i,y+j);
  }
  for(let i=0;i<20;i++)r(roll(2)?'#8c392b':'#d05927',x+roll(13)-6,y+roll(9)-4,roll(4)+1,2);
  fires.push([x,y,1.3]);
 }
 for(const args of [[54,83,31],[135,202,26],[80,360,35],[187,487,28],[141,658,36],[44,876,30],[128,1050,38],[200,1160,26],[330,120,31],[396,319,35],[262,460,24],[313,614,36],[381,852,29],[276,1095,37],[418,1240,22]])crater(...args);
 // Hollow towers. Floors recede diagonally from the jagged roof line.
 function tower(x,y,w,h,falls){
  if(falls){
   w=Math.max(w,43);h=Math.max(h,74);
   target=surface((w+65)*2,(h+20)*2);
   target.translate(-x*2,(20-y)*2);
   fallingBlocks.push({image:target.canvas,x:x*2,v:y-20});
  }
  const d=9+roll(8),shift=Math.floor(h*.26),pitch=5+roll(4),bay=4+roll(5);
  const wall=['#574a4a','#6a5149','#48444b','#655858'][roll(4)];
  poly('#251f2b99',x,y,x+w,y,x+w+shift+24,y+h+17,x+shift+14,y+h+17);
  for(let j=0;j<h;j++){
   const u=x+Math.floor(j*.26),row=j%pitch;
   r(row===0?'#5c5050':'#322c37',u+w,y+j,d);
   r(row===0?'#927362':wall,u,y+j,w);
   if(!row)r('#c09a75',u,y+j,w,.5);
   r('#9e8069',u,y+j,2);r('#736058',u+w-2,y+j,2);
   if(row>1&&row<pitch-1){
    for(let k=3;k<w-bay;k+=bay){
     r(roll(38)?'#262632':'#aa5938',u+k,y+j,bay-1);
     r('#605457',u+k+1,y+j,.5);
    }
    for(let k=2;k<d;k+=4)r(pit,u+w+k,y+j,2);
   }
  }
  poly('#81685a',x,y,x+d,y-d,x+d+w,y-d,x+w,y+1);
  poly(pit,x+4,y-2,x+d+1,y-d+2,x+w+d-5,y-d+2,x+w-2,y-2);
  for(let i=0;i<w;i+=3){
   const n=roll(10),u=x+i;
   r(char,u,y-n,3,n+3);r('#ac8a72',u,y-n,3,2);
   if(roll(2))r(pit,u+1,y-n-5,1,5);
  }
  // Exposed floor plates, lift shafts and diagonal braces behind a torn facade.
  const hole=Math.floor(w*.5)+roll(5)-2;
  for(let j=0;j<h*.68;j++){
   const left=x+hole+Math.floor(j*.26),size=Math.max(1,Math.floor(w*.28-j*.24)+roll(5));
   r(pit,left-size,y+j,2*size);
   const floor=j%pitch;
   if(!floor){
    r('#b28c71',left-size,y+j,size*2,1);
    r('#5f4843',left-size,y+j+1,size*1.6,1);
   }else if(size>4){
    if(size>7&&floor<pitch-2)r('#473741',left-size+2,y+j,size+3,1);
    r('#917865',left-3,y+j,2,1);
    if(floor===2&&size>8)r('#ce7948',left+2,y+j,4,1);
    r('#99765b',left+size-2,y+j,1,1);
    r('#826052',left-size+floor,y+j,1,1);
    if(floor>pitch-3)r('#734536',left+1,y+j,3,1);
   }
  }
  if(!falls&&h>39&&w>24){
   fires.push([x+hole,y+9,.7+hole%6*.08]);r('#d4522c',x+hole-3,y+8,8,2);
  }
  target=a;
  rubble(x+shift+w/2,y+h,28);
 }
 // Shells of circular tanks surrounded by buckled steel and a ruptured pipe.
 function tanks(x,y){
  r('#362d36',x-24,y-6,49,33);r('#806155',x-22,y-4,45,28);
  for(let j=0;j<3;j++){
   r(pit,x-19,y+18+j*4,32,4);r('#a16a4a',x-19,y+18+j*4,30);
  }
  for(const u of [x-10,x+10]){
   for(let j=-10;j<=10;j++)for(let i=-10;i<=10;i++){
    const d=Math.hypot(i,j*1.35);
    if(d>10)continue;
    r(i<0?'#6d5853':char,u+i,y+j+8,1,7);
    r(d>8.5?'#967866':d>7?'#443941':pit,u+i,y+j);
   }
   for(let i=0;i<5;i++)r('#62565a',u-5+i*2,y-5,1,11);
   r(dust,u-7,y,15);
  }
  rubble(x+19,y+18,18);fires.push([x-9,y,1]);
 }
 // A collapsed sports arena with a missing section of the upper stands.
 function arena(x,y){
  for(let j=-88;j<=88;j++)for(let i=-124;i<=124;i++){
   const d=Math.hypot(i,j*1.42),angle=Math.atan2(j*1.42,i);
   if(d>120||angle<-.22&&angle>-.94&&d>66+roll(19))continue;
   let col=d<72?'#49483e':d<77?rust:d<81?dust:d<110?'#673f3b':char;
   if(d>81&&d<111)col=Math.sin(angle*24)>.94?pit:d%4<1?'#976550':'#513944';
   if(d>111)col=d>118?rim:Math.cos(angle*40)>.6?'#735c54':pit;
   r(col,x+i,y+j);
  }
  for(const s of [-1,1]){
   r('#967d65',x+s*53,y-31,.5,62);r('#967d65',x-53,y+s*31,106,.5);
   r('#967d65',x+s*35,y-14,.5,28);
   for(const dy of [-14,14])r('#967d65',x+(s<0?-53:35),y+dy,18,.5);
  }
  for(let i=0;i<190;i++)r('#2c272a55',x+roll(100)-50,y+roll(56)-28,roll(3)+1,.5);
  r('#967d65',x,y-31,.5,62);
  for(let i=0;i<180;i++)r(rim,x+10*Math.cos(i),y+7*Math.sin(i),.5,.5);
  crater(x+68,y-39,39);rubble(x+95,y-28,54);rubble(x-43,y+26,28);
 }
 // A downed airliner, seen from above. Uneven trailing edges expose the ribs.
 function wreckage(x,y){
  for(const s of [-1,1]){
   const w=s<0?122:84;
   poly(pit,x,y-28,x+s*w,y+28,x+s*w,y+43,x,y+16);
   poly('#826f65',x,y-29,x+s*w,y+26,x+s*w,y+39,x,y+11);
   line('#cab292',x,y-29,x+s*w,y+26);
   line('#524448',x,y+3,x+s*w,y+35);
   line('#a6896e',x,y+4,x+s*w,y+36);
   for(let i=18;i<w;i+=6){
    const v=y-27+55*i/w;
    line('#51464a',x+s*i,v,x+s*i,y+11+28*i/w);
    if(i>w-23)r(rust,x+s*i,v+2,4,8);
   }
   r(pit,x+s*43-6,y-16,13,35);r(dust,x+s*43-5,y-12,9,27);
   r('#bc9271',x+s*43-4,y-12,2,23);
   for(let j=0;j<7;j++)r('#43353c',x+s*43-5,y+5+j*1.5,9,.5);
   for(let i=0;i<70;i++){
    const u=roll(w-25)+14;
    r('#35293055',x+s*u,y-25+54*u/w+roll(12),roll(3)+1,.5);
   }
   poly('#725250',x,y+53,x+s*42,y+75,x+s*41,y+83,x,y+76);
  }
  for(let i=-87;i<81;i++){
   const w=Math.min(13,Math.sqrt((i+87)*8),(88-i)*.35);
   r(char,x-w+4,y+i+4,w*2);r('#866f63',x-w,y+i,w*2);
   r('#b0987f',x-w*.77,y+i,w*.72);r('#5e4949',x+w*.57,y+i,w*.43);
   if(i%11===0)r('#67524a',x-w,y+i,2*w,.5);
   if(i%4===0)for(const s of [-1,1])r(pit,x+s*w*.64,y+i,2,2);
  }
  r(char,x-9,y-75,19,5);r(rust,x-3,y+48,6,36);
  rubble(x,y+30,52);crater(x+12,y+34,22);crater(x+92,y+24,24);
 }
 function airport(){
  // Ruptured runway, apron and a second fuselage beside the terminal.
  r('#514747',50,2910,338,234);
  for(let x=52;x<385;x+=21)for(let y=2912;y<3133;y+=22){
   r((x+y)%3?'#615554':'#6a5a55',x,y,20,21);
  }
  r('#332f3a',174,2904,104,248);
  for(const s of [-1,1]){
   r('#bea888',226+s*48,2908,1,242);
   for(let j=0;j<7;j++)r('#d6b990',226+s*(5+j*6),2916,4,19);
  }
  for(let y=2940;y<3146;y+=18)r('#c8af88',225,y,2,10);
  for(let i=0;i<3;i++){
   const y=2930+i*70;
   r(pit,59,y,46,54);r('#8f7a6a',57,y-3,42,45);
   for(let j=0;j<42;j+=5)r('#584b4b',57+j,y-3,2,45);
   r(char,57,y+35,42,7);r('#c09a75',57,y+34,42);
   r('#322d32',98,y+12,30,7);r('#a99278',98,y+12,30,3);
  }
  for(const side of [-1,1]){
   const w=side<0?41:22;
   poly(pit,340,2956,340+side*w,2982,340+side*w,2992,340,2976);
   poly('#b39778',340,2954,340+side*w,2980,340+side*w,2988,340,2974);
   r(char,337+side*16,2958,6,16);
  }
  r(pit,336,2928,13,64);r('#cfb48c',334,2927,12,59);
  r('#884636',335,2928,3,56);r(char,336,2931,8,3);
  for(let i=0;i<12;i++)r(pit,343,2938+i*4,2,2);
  poly('#aa6141',331,2998,314,3009,345,3016,357,3011,341,3002);
  rubble(337,2997,24);crater(356,2984,19);crater(148,2944,26);crater(82,3076,24);
  for(let j=0;j<780;j++){
   const x=51+roll(333),y=2910+roll(230);
   r('#211d2844',x,y,1+roll(5),1);
   if(j%45===0)line(pit,x,y,x+roll(12),y+roll(15));
  }
  wreckage(226,3040);
 }
 function refinery(y){
  r('#322a32',34,y,361,186);r('#624037',38,y+3,353,178);
  for(let j=0;j<6;j++){
   const v=y+13+j*29;
   r(pit,42,v,344,9);r('#965739',42,v,344,5);r('#df9851',42,v,344,1);
   for(let x=45;x<386;x+=19)r(char,x,v,2,5);
  }
  for(const x of [78,332])for(const v of [y+39,y+119]){
   for(let j=21;j>=0;j--)for(let i=-34;i<=34;i++){
    const d=Math.round(17*Math.sqrt(1-(i/34)**2));
    r(j%9===0?pit:i<-18?'#a27657':i<10?'#784a39':'#4c3738',x+i,v+j+d,1,2);
    if(!j)r(Math.abs(i)>30?'#b58158':'#493638',x+i,v-d,1,2*d+1);
   }
   for(let j=-11;j<=11;j+=4)r('#815544',x-24,v+j,48,1);
   fires.push([x,v,1.8]);
  }
  for(let i=0;i<4;i++){
   const x=146+i*47,h=87+(i%3)*26,v=y+154-h;
   r(pit,x-12,v,31,h+9);r('#995036',x-11,v,23,h);
   r('#bd8355',x-9,v,5,h);r('#50343a',x+6,v,6,h);
   for(let j=5;j<h;j+=18){
    r(pit,x-16,v+j,32,4);r('#d58b47',x-16,v+j,32);
    for(let k=-15;k<16;k+=5)r(rim,x+k,v+j-4,1,4);
   }
   for(let j=0;j<h-10;j+=5){
    r('#e9a658',x-11,v+j,4,1);r('#302632',x+8,v+j,2,3);
   }
   r(pit,x-6,v-13,12,14);r(rust,x-5,v-12,9,13);
   r('#edab65',x-5,v-12,9,2);fires.push([x,v-13,1.6+i*.21]);
  }
  crater(252,y+146,24);rubble(136,y+148,40);
 }
 function railYard(y){
  for(let k=0;k<4;k++){
   const v=y+k*27;
   for(let i=0;i<mapWidth;i++){
    const h=v-Math.floor(i*.24);
    r('#44373a',i,h,1,18);
    if(i%4===0)r(pit,i,h+2,2,14);
    for(const n of [4,12])r('#9c8170',i,h+n,1,.5);
   }
   for(let i=0;i<8;i++){
    if(!roll(4))continue;
    const x=i*56+roll(6),paint=[rust,'#756452','#62535a'][roll(3)];
    for(let j=0;j<49;j++){
     const h=v-Math.floor((x+j)*.24);
     r(pit,x+j,h+1,1,18);r(j%4?paint:char,x+j,h+2,1,12);
     r(rim,x+j,h+2,1,.5);r(char,x+j,h+11,1,3);
    }
   }
  }
  crater(285,y-16,35);
 }
 // A fault cleaves the industrial district. Contour bands form basalt ledges.
 function fault(top,length){
  for(let j=0;j<length;j++){
   const width=Math.sin(Math.PI*j/length)**.6;
   const x=215+112*Math.sin(j/95)+34*Math.sin(j/26)+12*noise(j/8,5);
   for(let i=-107;i<=107;i++){
    if(!width)continue;
    const d=Math.abs(i)/(58+38*noise(j/39,i/17)+roll(6))/width;
    if(d>=1)continue;
    const col=d>.91?'#88604a':d>.77?'#382831':d>.6?'#543136':d>.33?'#221f2b':d>.26?'#76332c':d>.17?'#ac4427':roll(6)?'#cd5926':'#ec8939';
    r(col,x+i,top+j);
   }
  }
 }
 // One continuous route, read from bottom to top as the world scrolls.
 for(const [y,lots] of [
  [24,[-18,67,234,337]],[116,[10,157,329]],[211,[66,227,395]],
  [315,[5,160,240,356]],[404,[68,318]],[525,[155,339]],[696,[5,141,245]],
  [835,[98,225,370]],[977,[8,184,333]],[1120,[142,365]],
  [1300,[12,336]],[1470,[78,294]],[1600,[13,150,275]],[1725,[131,375]],
  [1910,[5,245]],[2030,[18,210,365]],[2280,[11,253]],[2480,[90,365]],
  [2620,[4,135,369]],[2750,[70,276]],[2880,[45,347]],[3140,[6,345]],
  [3370,[5,76,305]],[3480,[147,358]],[3630,[7,212,296]],[3788,[51,251]],
  [3930,[122,336]],[4070,[17,206,357]],[4260,[97,320]],[4380,[0,180,359]],
  [4510,[21,278,365]]
 ])for(const x of lots){
  const falls=[[4510,278],[4070,17],[3788,251],[3370,76],[2750,276],[2280,11],[1600,150],[977,333]].some(([v,u])=>x===u&&y===v);
  tower(x,y+roll(12),24+roll(31),26+roll(38),falls);
 }
 for(const [x,y] of [[94,147],[259,355],[96,605],[343,730],[362,1080],[59,1420],[384,1560],[221,1785],[287,2090],[65,2140],[327,2350],[108,2570],[187,2940],[318,3200],[91,3600],[189,3860],[365,4180],[238,4370],[136,4550]])tanks(x,y);
 for(let i=0;i<33;i++)crater(roll(mapWidth),1270+roll(3290),16+roll(29));
 for(const [x,top,end] of roads)for(const y of [top,end]){
  if(y===0||y===cityHeight)continue;
  rubble(x,y,32);
  for(let j=0;j<14;j++)line(pit,x+roll(26)-13,y+roll(14)-7,x+roll(26)-13,y+roll(14)-7);
 }
 arena(159,4300);
 railYard(1840);railYard(3560);
 fault(2050,794);fault(3920,292);
 // Clear any background lights buried under the new industrial sites.
 for(const lights of [fires,cityCars])for(let i=lights.length-1;i>=0;i--){
  const [x,y]=lights[i];
  if((y>=1293&&y<=1655&&x>=94&&x<404)||(y>=2904&&y<=3152&&x>=50&&x<388)||(y>=1920&&y<2106&&x>=34&&x<395))lights.splice(i,1);
 }
 airport();refinery(1920);
 // Snapped viaducts with exposed girders, concrete piers and a missing span.
 for(const [y,split] of [[1187,105],[2490,199],[3910,342],[cityHeight-52,218]]){
  for(let x=0;x<mapWidth;x++){
   const v=y-Math.floor(x*.33),gap=Math.abs(x-split);
   if(gap<14+roll(6)){if(gap>7&&x%3===0)r(pit,x,v,1,18);continue}
   if(x%36<7)r('#443943',x,v+12,1,29);
   r('#211d2777',x,v+16,1,21);r(pit,x,v,1,25);r(dust,x,v+20,1,3);
   r(rim,x,v);r('#45404a',x,v+2,1,16);r('#a58872',x,v+18);
   if(x%10<6)r('#ba8e59',x,v+10);
   if(x%12<5)r(rust,x,v+1,1,2);
  }
  rubble(split,y-split*.33+18,18);fires.push([split-24,y-split*.33+16,.7]);
 }
 // Splayed concrete cooling towers at the last power station.
 function reactor(x,y,h){
  for(let j=0;j<=h;j++){
   const w=Math.round(h*(.32+.25*((j/h-.35)*1.6)**2));
   const u=x+Math.floor(j*.18);
   for(let i=-w;i<=w;i++){
    const k=i/w,band=j<h*.15||j>h*.25&&j<h*.34;
    const col=k>.66?char:k>.39?'#524347':k>.17?'#66514e':k<-.82?'#735e54':band?'#984730':k<-.55?'#a18971':'#907963';
    const v=y+j+Math.round(9*Math.sqrt(1-k*k));
    r(col,u+i,v,1,2);
    if(i%4===0)r('#32273655',u+i,v,.5);
    if(j%9===0)r('#2a222666',u+i,v,1,.5);
    if(j>h-9&&Math.abs(i)%7<5)r(pit,u+i,v);
   }
  }
  for(let j=-13;j<=13;j++)for(let i=-Math.floor(h*.42);i<=h*.42;i++){
   const d=Math.hypot(i/(h*.4),j/13);
   if(d<1)r(d>.88?rim:j<-5?char:pit,x+i,y+j);
  }
  for(let j=0;j<38;j++)r(pit,x+Math.sin(j*.35)*2,y+j,roll(5)+1);
  for(let j=0;j<8;j++)rubble(x+Math.floor(h*.18)+(j-4)*h*.14,y+h+9,12);
  for(let j=0;j<24;j++)line('#412d2c66',x-24+j*2,y+12,x-23+j*2,y+14+(j*13)%24);
  // Broken rim and a split down the cooling tower.
  for(let i=0;i<34;i++)r(pit,x+14+Math.floor(i*.25)+roll(4),y+9+i,3,2);
  // Radiation trefoil painted on the concrete.
  const cx=x+Math.round(h*.1),cy=y+Math.round(h*.62);
  for(let j=-10;j<=10;j++)for(let i=-10;i<=10;i++){
   const radius=Math.hypot(i,j);
   if(radius<=10)r(radius>9||radius<2||radius>3&&radius<8&&Math.sin(3*Math.atan2(j,i))>0?pit:'#d39c48',cx+i,cy+j);
  }
  fires.push([x,y,1.35,true]);
 }
 // Turbine yard and paved loading apron behind the cooling towers.
 r('#292631',94,1293,310,172);
 for(let row=0;row<6;row++)for(let col=0;col<10;col++){
  const x=95+col*31,y=1294+row*28;
  r(['#403841','#463b41','#413840'][roll(3)],x,y,30,27);
  r('#63514b',x,y,30,.5);
  for(let i=0;i<38;i++)r('#251f2b66',x+roll(29),y+roll(26),roll(2)+1,.5);
 }
 for(const x of [104,391]){
  r('#c18543',x,1297,3,162);
  for(let i=0;i<160;i+=7)line(pit,x,1297+i,x+3,1301+i);
 }
 for(const y of [1300,1451]){
  for(let x=112;x<390;x+=13)r('#96806d',x,y,7,1);
 }
 for(const x of [124,264,370])for(let i=0;i<5;i++){
  line('#29252c',x+roll(7),1320+i*19,x+roll(8),1339+i*19);
 }
 for(let i=0;i<4;i++){
  const x=98+i*65;
  r(char,x,1563,45,92);r('#846358',x+2,1565,39,86);
  for(let j=0;j<82;j+=6)r('#423642',x+4,1567+j,35,3);
  for(let j=0;j<2;j++){
   r(pit,x+12+j*12,1540,8,105);r('#ba8260',x+12+j*12,1540,5,105);
  }
 }
 reactor(148,1499,105);reactor(268,1531,85);

 // Cable spans and lattice masts along the power corridor.
 for(const y of [555,1680,2240,3230,4080]){
  for(let x=28;x<fieldWidth/2;x+=123){
   for(const s of [-1,1]){
    line(pit,x+s*12,y+38,x+s*2,y-14);
    for(let i=0;i<5;i++)line('#a47d5d',x+s*(12-i*2),y+38-i*10,x-s*(10-i*2),y+28-i*10);
    r(pit,x+s*11-3,y+38,6,4);
   }
   for(const h of [-14,-3]){
    r(pit,x-19,y+h,38,2);r('#95765d',x-19,y+h,38,.5);
    for(let j=0;j<123;j+=.5)r('#211c28',x+j,y+h+Math.sin(Math.PI*j/123)*15,.5,.5);
   }
  }
 }
 for(let i=0;i<5;i++){
  const puff=surface(30,26);
  for(let y=0;y<26;y++)for(let x=0;x<30;x++){
   const d=Math.hypot(x-15,(y-13)*1.25)+noise(x/4+20*i,y/4)*7;
   if(d<15)box(x,y,1,1,d+y*.27<14?'#574549':d+y*.27<17?'#423943':'#2e2a36',puff);
  }
  smoke.push(puff.canvas);
  if(i<3){
   const dust=surface(30,26);
   dust.drawImage(puff.canvas,0,0);dust.globalCompositeOperation='source-in';
   const shade=dust.createLinearGradient(0,0,9,25);
   shade.addColorStop(0,'#efbf87');shade.addColorStop(.4,'#c38a5e');shade.addColorStop(1,'#755047');
   box(0,0,30,26,shade,dust);dustPuffs.push(dust.canvas);
  }
 }
 return a.canvas;
}
const polarStations=[],polarShips=[],polarMist=[];
const siloY=1114,runwayY=2160;
const shippingLanes=[[630,127],[1900,245],[3340,187]];
function polarMotion(t,scroll,period){
 const screenY=v=>(v*2+scroll+600)%period-600;
 for(const [x,v] of polarStations){
  const y=screenY(v);
  if(y<-220||y>fieldHeight)continue;
  c.save();c.translate(x*2+168,y+164);
  c.rotate(t*1.35+x);
  for(let i=-21;i<=21;i++){
   const k=Math.round(i*i/39);
   box(k-8,i,10,2,'#183352');box(k-7,i,7,1,i%4?'#a1c7d9':'#efffff');
   box(14-Math.abs(i)*.45,i,2,1,'#344e68');
  }
  box(0,-2,18,4,ink);box(1,-1,16,2,white);box(15,-3,5,6,gold);c.restore();
  for(let j=0;j<3;j++){
   const u=x*2+19+j*18;
   box(u,y+130,10,5,ink);
   box(u+1,y+131,8,2,Math.sin(t*5+j)>.12?'#ffb34e':'#894233');
  }
 }
 const runway=screenY(runwayY);
 if(runway>-540&&runway<fieldHeight){
  for(const s of [-1,1]){
   for(let j=0;j<25;j++){
    const u=178+s*67,v=runway+25+19*j;
    box(u-2,v,5,4,ink);
    box(u-1,v,3,3,(j+Math.floor(t*9))%7===0?white:'#ffb53d');
   }
   for(let j=0;j<3;j++){
    c.save();c.translate(178+s*94,runway+94+j*146);c.rotate(-s*Math.PI/2);
    stamp(trainer,0,0,1.8);c.restore();
   }
  }
 }
 for(const {v,x,ship} of polarShips){
  const age=t-(stripHeight-v)/27;
  const y=age*38;
  if(y< -460||y>fieldHeight+60)continue;
  for(const side of [-1,1])for(let i=0;i<100;i++){
   const f=(t*.24+field[1050+i])%1;
   const u=x+side*(Math.min(49,Math.sqrt(f)*121)+f*(21+field[i]*53));
   const b=y+f*419;
   box(u,b,6,3,'#9bdef4bb');
   if(i%3===0){
    box(u+3,b+6,10,6,'#407fa3');box(u+2,b+3,9,6,'#d7f0f3');
   }
   if(f>.7)box(x+side*field[180+i]*46,b,6,3,'#b4e8f388');
  }
  c.drawImage(ship,x-60,Math.round(y));
 }
 for(const [x,v,sub] of [[144,4200,false],[226,3100,true],[164,2540,false],[210,1760,false]]){
  const y=screenY(v);
  if(y< -165||y>fieldHeight+165)continue;
  splitPack(x*2,y,sub);
 }
 if(t>51&&t<69){
  const wind=Math.sin((t-51)*Math.PI/18)**2;
  const gust=wind*(.76+.24*Math.cos(t*3));
  c.globalAlpha=gust*.2;box(0,0,fieldWidth,fieldHeight,'#b2d8ea');
  for(let i=0;i<325;i++){
   const x=(field[i]*970+970-(t*482+35*Math.sin(3*t))%970)%970-55;
   const y=(field[i+360]*fieldHeight+t*128)%fieldHeight;
   c.globalAlpha=gust*(.32+field[i+700]*.5);
   for(let j=0;j<5;j++)box(x+j*4,y-j,5,1,'#e1fbff');
  }
  c.globalAlpha=1;
 }
 const y=screenY(siloY);
 if(y> -180&&y<fieldHeight+180)launchGate(t,y);
}
function splitPack(x,y,sub){
 const p=clamp((y-80)/195,0,1),open=p*p*(3-2*p);
 const h=sub?124:69;
 c.save();c.translate(x,y);
 for(const side of [-1,1]){
  const gap=open*(sub?40:32);
  for(let j=-h;j<h;j+=2){
   const f=j/h;
   const edge=1-Math.abs(f);
   const w=Math.round(Math.min(1,edge*4)*(sub?91:76)*(1-.24*Math.abs(f))+(noise(j/24,side)-.38)*35);
   if(w<10)continue;
   const seam=Math.round(12*noise(j/14,1)+6*noise(j/4,4)-9);
   const u=side<0?-w:seam,len=w-side*seam;
   const start=u+side*gap;
   box(start,j+9,len,2,'#2e5e84');box(start,j+4,len,2,'#4e9bb9');
   box(start,j,len,2,'#9bbfd4');
   const bevel=Math.floor(noise(j/15,side)*16);
   box(start+(side>0?len-bevel:0),j,bevel,2,'#bcdde8');
   box(start+(side>0?0:len-4),j,4,2,open>.08?'#d8fbff':'#8cb4cc');
  }
  for(let i=0;i<27;i++){
   const u=side*(gap+field[i]*42+10),v=field[20+i]*h*1.6-h*.8;
   box(u,v,4+i%9,2,'#d7eff4');
   if(i%6===0)for(let k=0;k<8;k++)box(u+side*k*3,v+Math.sin(k*1.1)*2+k,4,2,'#5887a9');
  }
 }
 if(sub&&p>0){
  c.globalAlpha=open;
  for(let j=-104;j<110;j+=2){
   const w=Math.round(25*Math.sqrt(Math.max(0,1-(j/110)**2)));
   box(-w,j,w*2,2,ink);box(-w+3,j,w*1.4,2,'#394e63');
   box(-w*.54,j,w*.38,2,'#60798a');
   if(j%18===0)box(-w,j,w*2,1,'#101c36');
   for(const s of [-1,1])box(s*(w+3+Math.sin(j)*3),j,4,2,'#b7e7f2');
  }
  box(-34,85,68,9,ink);box(-36,-32,72,8,ink);
  box(-12,-44,24,52,ink);box(-10,-42,17,45,'#4b647b');
  box(-8,-40,13,4,'#acc4ca');box(-6,-34,12,16,ink);box(-2,-50,3,23,'#94b7bb');
  box(-2,-50,6,3,'#d85335');box(-6,-6,9,4,'#d7a45e');
 }
 c.restore();
}
function launchGate(t,y){
 const p=clamp((t-119.6)/1.6,0,1),slide=Math.round(90*p*p*(3-2*p));
 c.save();c.translate(midX,y);
 // Draw the two moving doors inside the cutout, leaving the rim fixed.
 for(let j=-88;j<=88;j+=2){
  const w=Math.round(Math.sqrt(88*88-j*j));
  box(-w,j,w*2,2,'#08172c');
  if(w>12)box(-w+8,j,w*2-16,2,'#102d48');
  if(w<=slide)continue;
  for(const s of [-1,1]){
   const u=s<0?-w:slide;
   box(u,j,w-slide,2,j%22===0?'#344d64':j%22===2?'#aacbd8':'#64869e');
   box(s*(slide+1)-2,j,4,2,ink);
   if(w>slide+9)box(s*(slide+7)-2,j,4,2,Math.floor(j/11)%2?'#d58a39':'#23384a');
  }
 }
 for(const s of [-1,1]){
  for(let i=-1;i<=1;i++)box(s*137-4,i*36,9,6,Math.sin(t*7)>0?gold:'#a65735');
  if(t>119.7&&t<124)for(let i=0;i<21;i++){
   const f=(t-119.7-i*.064)/2.25;
   if(f<0||f>1)continue;
   c.globalAlpha=.88*(1-f);
   stamp(polarMist[i%3],s*(86+f*(150+field[i]*92)),(i%3-1)*38-f*116+Math.sin(i*37)*f*74,1+f*2.9);
  }
  c.globalAlpha=1;
 }
 c.restore();
}
function iceField(){
 const a=surface(fieldWidth,stripHeight*2),rng=generator(159),roll=n=>Math.floor(rng()*n);
 let canvasLayer=a;
 const r=(color,x,y,w=1,h=1)=>box(x*2,y*2,w*2,h*2,color,canvasLayer);
 const poly=rasterPlate.bind(null,r);
 const navy='#142d4b',dark='#294964',steel='#4b7088',snow='#c2dfeb',iceBlue='#85b5cb',rust='#a64932';
 const palette=[0x0b2548,0x103459,0x14446a,0x19547d,0x216991,0x3683a3,0x244d76,0x32608c,0x508bb2,0x74b0cd,0xb5dae4,0x628cad,0x749cba,0x89b1cc,0x99c0d5];
 const sheet=surface(mapWidth,stripHeight),pixels=sheet.createImageData(mapWidth,stripHeight),data=pixels.data;
 // Glacial shelves retreat into open water and close again around narrow fjords.
 function channel(y){
  const t=tau*y/stripHeight;
  return [mapWidth/2+74*Math.sin(5*t)+38*Math.sin(13*t),98+56*Math.sin(6*t)+21*Math.cos(17*t)];
 }
 for(let y=0;y<stripHeight;y++){
  const [center,width]=channel(y);
  const lane=shippingLanes.find(([v])=>y>=v-230&&y<=v+380);
  const blend=Math.max(0,1-(stripHeight-y)/64);
  function sample(x,w,h){
   const f=noise(x/w,y/h);
   return blend?f*(1-blend)+blend*noise(x/w,(y-stripHeight)/h):f;
  }
  for(let x=0;x<mapWidth;x++){
   const relief=sample(x,38,27)*.62+sample(x,10,9)*.26+sample(x,3,4)*.12;
   let d=Math.abs(x-center)-width+111*(relief-.5);
   if(lane){
    const [v,u]=lane;
    const edge=Math.max(0,v-y-145,y-v-295);
    d=Math.min(d,Math.abs(x-u)-64+24*(relief-.5)+edge*2);
   }
   const ripples=sample(x,13,2);
   const band=d<-20?clamp(Math.floor(2.4+3*relief+d/38+ripples),0,4)
    :d<-5?4:d<0?5:d<10?6+Math.floor(sample(x,2,18)*3):d<14?9:d<16?10
    :11+clamp(Math.floor(4*relief+sample(x,70,43)-.55),0,3);
   const color=palette[band],i=(y*mapWidth+x)*4;
   data[i]=color>>16;data[i+1]=(color>>8)&255;data[i+2]=color&255;data[i+3]=255;
  }
 }
 sheet.putImageData(pixels,0,0);a.imageSmoothingEnabled=false;a.drawImage(sheet.canvas,0,0,fieldWidth,stripHeight*2);
 function line(color,x,y,u,v,size=.5){
  const steps=Math.max(1,Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v))*2));
  for(let i=0;i<=steps;i++)r(color,x+(u-x)*i/steps,y+(v-y)*i/steps,size,size);
 }
 for(let i=0;i<6800;i++){
  const x=roll(mapWidth),y=roll(stripHeight),wet=data[(y*mapWidth+x)*4]<45;
  r(wet?'#74d9f137':'#e0f9ff45',x,y,1+roll(wet?8:4),.5);
 }
 const gaps=[];
 // Fractures split into smaller branches at the edge of the pack.
 for(let i=0;i<218;i++){
  let x=roll(mapWidth),y=roll(stripHeight);
  const s=roll(2)?1:-1;
  for(let j=0;j<12;j++){
   if(x<0||x>=mapWidth||y>=stripHeight||data[(y*mapWidth+x)*4]<90)break;
   const u=x+s*(2+roll(7)),v=y+roll(13)-3;
   if(i%3===0&&j<9){
    // Stamp overlapping bands, then light the whole fissure in one pass
    // so the open center continues across bends.
    const steps=Math.max(Math.abs(u-x),Math.abs(v-y));
    for(let n=0;n<steps;n++){
     const f=n/steps,bx=x+(u-x)*f,by=y+(v-y)*f;
     const w=Math.sin((j+f)*Math.PI/9)*(2+6*noise(bx/8,by/7));
     gaps.push([bx,by,w]);
    }
   }else{
    line(snow,x,y-1,u,v-1);line('#396086',x,y,u,v,j<4?1.5:.5);
   }
   if(!roll(4))line(steel,x,y,x-roll(9)*s,y+roll(15));
   x=u;y=v;
  }
 }
 for(const [color,factor,dy] of [['#ddfaff',1.14,-1],['#122e53',1,0],['#085979',.71,.6],['#1195a4',.46,.75],['#52f0dd',.22,.95]]){
  for(const [x,y,w] of gaps){
   const b=Math.max(.5,w*factor);
   r(color,x-b/2,y-b/2+dy,b,b);
  }
 }
 function floe(x,y,w,h){
  const verts=[-w,-h*.35,-w*.5,-h,w*.31,-h*.82,w,-h*.22,w*.6,h*.68,-w*.24,h];
  const points=verts.map((n,i)=>Math.round(n*(.8+rng()*.39)+(i%2?y:x)));
  for(const [dy,col] of [[6,'#09223b99'],[4,'#38678d'],[2,'#60a6ca'],[0,snow],[-1,iceBlue]]){
   poly(col,...points.map((v,i)=>v+(i%2?dy:0)));
  }
  for(let i=0;i<4;i++)r('#d6f4f9',x+roll(w)-w/2,y+roll(h)-h/2,1+roll(4),.5);
 }
 for(let i=0;i<335;i++){
  const y=30+roll(stripHeight-60),[x,w]=channel(y);
  const u=x+roll(w*1.7)-w*.85;
  if(!shippingLanes.some(([v,c])=>y>v-155&&y<v+290&&Math.abs(u-c)<34))floe(u,y,3+roll(14),3+roll(10));
 }
 function peak(x,y,w,h){
  if(y>3050&&y<3500)x=Math.min(63,x);
  if(y>1620&&y<2010)x=Math.max(363,x);
  const facets=['#122442','#1c324f','#344757','#435c70','#507797','#74afce','#b3def0','#edfaff'];
  poly('#09213f66',x-w,y,x,y-h,x+w+23,y+17,x+29,y+36);
  const tilt=noise(x,y)*.7-.35;
  for(let j=0;j<h+22;j++){
   const f=j/h;
   for(let i=-w;i<=w;i++){
    const n=noise((x+i)/9,(y+j)/13)*.75+noise((x+i)/3,(y+j)/4)*.25;
    const u=i/w+tilt*(1-f)+.18*(n-.5);
    if(Math.abs(u)>f*(.65+.65*n)||f>1.17-.39*Math.abs(u)+.25*(n-.5))continue;
    const ridge=noise(u*13/(f+.05)+x+n*1.7,f*4+y);
    const shade=5.8-3.2*f+(ridge-.5)*5+(n-.5)*3+(u<.04?1.4:-1.3);
    const ledge=ridge>.62&&u<.1&&f>.36;
    const face=ledge?'#96daee':facets[clamp(Math.floor(shade+.7-f*.76),0,7)];
    r(face,x+i,y-h+j);
   }
  }
 }
 for(const [x,y,s] of [[16,345,1],[418,770,-1],[66,1210,1],[360,1680,-1],[15,2180,1],[390,2710,-1],[20,3200,1],[360,3640,-1],[38,4000,1]]){
  for(let j=0;j<12;j++)peak(x+s*roll(79),y+j*22,29+roll(42),42+roll(62));
 }
 // Stations on reinforced platforms. The lower deck casts a shadow on the ice.
 function deck(x,y,w,h){
  r('#10294788',x+7,y+10,w,h);r(navy,x,y,w,h);r(steel,x+2,y+2,w-4,h-6);
  for(let j=4;j<w-3;j+=8)r('#29445d88',x+j,y+3,.5,h-8);
  r(iceBlue,x+2,y+2,w-4,1);
  for(let j=3;j<w-4;j+=8)r('#a98952',x+j,y+h-4,4,2);
 }
 function lab(x,y,w,h){
  r(navy,x+3,y+5,w,h);r(dark,x,y,w,h);r(iceBlue,x+1,y+1,w-2,h-7);
  r(snow,x+1,y+1,w-2,2);r('#5886a0',x+w-6,y+3,5,h-9);
  for(let j=4;j<h-7;j+=4)r('#55748d',x+2,y+j,w-4,.5);
  r(rust,x,y+6,w,4);
  for(let j=2;j<w-3;j+=5)r(roll(3)?'#9ed7df':'#f1bb69',x+j,y+h-4,3,1.5);
 }
 function dome(x,y,b){
  for(let j=-b;j<=b;j++)for(let i=-b;i<=b;i++){
   const d=Math.hypot(i,j);
   if(d>b)continue;
   const seam=(i+Math.abs(j%12-6))%12===0||j%12===0;
   r(d>b-2?navy:seam?steel:i+j<-b*.35?snow:i+j<b*.4?iceBlue:'#567a99',x+i,y+j);
  }
 }
 function station(x,y,n){
  polarStations.push([x,y]);
  deck(x,y,105,110);
  for(let j=0;j<n;j++)lab(x+8+j*31,y+8,26,44);
  if(n===1)dome(x+66,y+35,28);
  lab(x+7,y+71,60,26);dome(x+84,y+82,14);
 }
 function bridge(y,slope){
  for(let x=0;x<mapWidth;x++){
   const v=y+Math.round(slope*x);
   r('#0c244e80',x,v+12,1,25);r(navy,x,v,1,26);r('#40516a',x,v+2,1,18);
   r(snow,x,v,1,1);r(iceBlue,x,v+20,1,2);
   if(x%12<7)r('#c8b785',x,v+11);
   if(x%42<6)r(steel,x,v+22,1,12);
  }
  for(const x of [98,313]){
   const v=y+Math.round(slope*x);
   for(let j=-4;j<=4;j++)line(iceBlue,x,v-57,x+j*20,v+19+j*20*slope);
   r(navy,x-4,v-62,9,90);r(steel,x-3,v-61,6,86);r(snow,x-3,v-61,2,86);
   r(rust,x-3,v-55,6,6);
  }
 }
 function icebreaker(x,y){
  for(let j=0;j<145;j++){
   const w=Math.min(23,Math.sqrt(j*15),34-j*.1);
   r('#0b2643aa',x-w+5,y+j+6,w*2);r(navy,x-w,y+j,w*2);
   if(w>3)r(rust,x-w+2,y+j,w*2-4);
   if(w>8)r('#627b8a',x-w+5,y+j,w*2-10);
  }
  lab(x-18,y+28,36,26);lab(x-12,y+52,24,29);
  for(let j=0;j<3;j++)for(let k=0;k<2;k++){
   const u=x-14+15*k,v=y+87+17*j;
   r(navy,u,v,13,16);r(j===k?rust:steel,u+1,v,11,14);
   for(let i=2;i<12;i+=3)r('#adc5c6',u+i,v,1,14);
  }
  r(navy,x-1,y+9,3,31);r(snow,x-10,y+17,21,2);

 }
 for(const [x,y] of turbines){
  line('#182b4f77',x,y,x+51,y+29,4);
  r(navy,x-3,y-43,7,48);r(snow,x-2,y-43,3,47);
 }
 station(305,112,3);station(8,369,1);station(314,883,1);
 station(8,1810,3);station(309,2410,3);station(34,2990,1);station(304,4055,1);
 bridge(3735,-.21);bridge(1440,.32);
 for(const [v,x] of shippingLanes){
  canvasLayer=surface(120,300);
  icebreaker(30,0);
  polarShips.push({v,x:x*2,ship:canvasLayer.canvas});
 }
 canvasLayer=a;
 // A snowbound airstrip, with recessed hangar doors and reinforced aprons.
 deck(4,runwayY,170,257);
 r('#a3c4d2',6,runwayY+2,166,251);
 r('#344963',53,runwayY+6,72,243);
 for(const s of [-1,1]){
  r(snow,89+s*30,runwayY+9,1,236);
  for(let i=0;i<3;i++){
   const x=89+s*68,y=runwayY+26+i*73;
   r(steel,x-12,y+5,24,44);r(navy,x-14,y,28,44);
   r('#a1c0d0',x-12,y+1,24,35);r(snow,x-10,y+1,17,35);
   for(let j=0;j<7;j++)r('#7896ae',x-11,y+4+j*5,22,1);
   r(rust,x-13,y+32,26,4);r('#0b2138',x-10,y+37,20,6);
  }
 }
 for(let j=25;j<235;j+=14)r(snow,88,runwayY+j,2,8);
 for(let j=0;j<2;j++)for(let i=0;i<9;i++)r(snow,64+i*6,runwayY+10+j*227,3,10);
 for(let i=0;i<440;i++){
  const x=7+roll(162);
  if(Math.abs(x-89)>33&&Math.abs(x-89)<53)r(snow,x,runwayY+roll(245),1+roll(3),1);
 }
 // Aurora's bunker is set between two ridges. Keep the hangar mouth clear.
 for(const s of [-1,1]){
  for(let j=0;j<7;j++)peak(216+s*(155+roll(45)),1060+j*40,65+roll(30),88+roll(62));
  const x=216+s*135;
  deck(x-25,siloY-79,50,154);
  for(let j=-1;j<=1;j++){
   const v=siloY+j*50;
   r(navy,x-21,v-18,42,38);r('#56819b',x-19,v-17,38,33);
   r('#102139',x-16,v-12,32,24);
   for(let k=0;k<5;k++)r('#436981',x-15,v-10+k*4,30,2);
   r(snow,x-20,v-18,40,4);r(rust,x-16,v+11,32,3);
  }

 }
 deck(108,siloY-91,216,182);
 for(const s of [-1,1])for(const j of [-1,1]){
  lab(201+s*81,siloY+j*59-18,30,39);
  if(j===1)for(let i=0;i<4;i++){
   const x=216+s*(76+i*7);
   r(navy,x-3,siloY-32,6,64);r(iceBlue,x-2,siloY-30,2,60);
   for(let k=-2;k<=2;k++)r(steel,x-3,siloY+k*11,6,3);
  }
 }
 for(let j=-66;j<=66;j++)for(let i=-66;i<=66;i++){
  const d=Math.hypot(i,j);
  if(d>66)continue;
  const sector=Math.floor(Math.atan2(j,i)*16/Math.PI);
  r(d>62?navy:d>57?sector%2?rust:snow:d>48?steel:navy,216+i,siloY+j);
 }
 const vaporRng=generator(725);
 for(let i=0;i<3;i++){
  const puff=surface(54,48);
  for(let y=0;y<48;y++)for(let x=0;x<54;x++){
   const d=Math.hypot((x-27)/26,(y-24)/22)+noise(x/8+i*12,y/9)*.35+vaporRng()*.06;
   if(d<1)box(x,y,1,1,d<.64?'#f2ffff':d<.82?'#d9f8ff':'#acddf199',puff);
  }
  polarMist.push(puff.canvas);
 }
 return a.canvas;
}
// Render the weather at half resolution, on the same pixel grid as the sea.
let weather;
function makeWeather(){
 const random=generator(3159),sky=surface(mapWidth,mapHeight);
 sky.imageSmoothingEnabled=false;
 const palette=['#111933','#1c2950','#303d67','#44547e','#586c98','#7489b1','#91a6c8','#aebfdb','#c9dbeb','#e3f2f8','#fffbea'];
 const sprites=Array.from({length:8},()=>cumulus(random,palette));
 function cloud(ctx,id,x,y,size){
  ctx.drawImage(sprites[id%8],Math.round(x-size/2),Math.round(y-size*.41),Math.round(size),Math.round(size*.82));
 }
 // Five independently scrolling cloud planes. Gaps in the lower deck reveal the ocean.
 const banks=[];
 for(let i=0;i<5;i++){
  const bank=surface(mapWidth,768);
  bank.imageSmoothingEnabled=false;
  for(let j=0;j<20-i*3;j++){
   const side=j%2?1:-1,y=random()*768,size=95+i*38+random()*85;
   const x=i===0?random()*mapWidth:216+side*(45+i*46+random()*58);
   for(const offset of [-768,0,768])cloud(bank,j+i,x,y+offset,size);
  }
  banks.push(bank.canvas);
 }
 // Interleaved spiral arms surround a clear opening in the eyewall.
 const vortex=surface(688,688);
 vortex.imageSmoothingEnabled=false;
 for(let j=44;j>=0;j--){
  for(let arm=0;arm<5;arm++){
   const angle=arm*tau/5+j*.078,r=111+j*5+random()*12;
   vortex.save();vortex.translate(344+Math.cos(angle)*r,344+Math.sin(angle)*r);
   vortex.rotate(angle+1.25);
   cloud(vortex,j+arm,0,0,98+j*1.7+random()*36);
   vortex.restore();
  }
 }
 const rain=Array.from({length:156},()=>[random()*mapWidth,random()*mapHeight,210+random()*120]);
 const water=surface(mapWidth,mapHeight);
 water.drawImage(ocean.canvas,0,0);
 for(let i=0;i<1900;i++){
  const x=random()*mapWidth,y=random()*mapHeight;
  const bright=Math.abs(x-170-32*Math.sin(y*.056))<random()*85;
  box(x,y,1+Math.floor(random()*6),1,bright?'#9edff689':'#5cbdda40',water);
 }
 const glow=sky.createRadialGradient(216,157,48,216,157,245);
 glow.addColorStop(0,'#06133677');glow.addColorStop(1,'#11193700');
 return {sky,rain,water:water.canvas,banks,vortex:vortex.canvas,glow};
}
function cloudFlash(a,t,strength){
 const cycle=Math.floor(t/4.7),phase=t-cycle*4.7;
 if(phase>.65)return;
 const rnd=generator(103+cycle),side=cycle%2?1:-1;
 const x=216+side*(125+45*rnd()),y=65+rnd()*175;
 const light=a.createRadialGradient(x,y,0,x,y,102);
 light.addColorStop(0,'#dfecff');light.addColorStop(.38,'#978cff88');light.addColorStop(1,'#746afa00');
 a.save();a.globalAlpha=strength*(1-phase/.65)*(.67+.3*Math.cos(phase*23));
 box(0,0,mapWidth,mapHeight,light,a);
 function fork(u,v,dx,dy,n){
  for(let i=0;i<n;i++){
   const ex=u+dx+rnd()*9-4.5,ey=v+dy+rnd()*10-5;
   for(let k=0;k<8;k++)box(u+(ex-u)*k/8,v+(ey-v)*k/8,1,1,'#f3edff',a);
   u=ex;v=ey;
   if(n>10&&i%5===2)fork(u,v,dx*.4,-dy*1.5,7);
  }
 }
 fork(x,y,-side*3,3,21);fork(x,y,side*3,-3,15);
 a.restore();
}
function stormSky(t){
 const {sky:a,rain,water,banks,vortex,glow}=weather??=makeWeather();
 const storm=clamp((t-23)/55,0,1),eye=clamp((t-90)/30,0,1);
 const scroll=Math.floor(t*8)%mapHeight;
 a.drawImage(water,0,scroll);a.drawImage(water,0,scroll-mapHeight);
 box(0,0,mapWidth,mapHeight,'#09294c55',a);
 for(let i=0;i<5;i++){
  const y=Math.floor(t*[12,19,29,44,68][i])%768;
  a.globalAlpha=[.53,.76,.93,1,.56][i]*(1-eye*.86);
  a.drawImage(banks[i],0,y);a.drawImage(banks[i],0,y-768);
  a.globalAlpha=1;
  if(i===1)box(0,0,mapWidth,mapHeight,'#172e5755',a);
 }
 if(eye){
  a.save();a.globalAlpha=eye;
  a.translate(216,151);a.scale(1.48-.45*eye,1.05-.34*eye);a.rotate(t*.17);
  a.drawImage(vortex,-344,-344);a.restore();
 }
 a.globalAlpha=.06+.48*storm-.15*eye;
 box(0,0,mapWidth,mapHeight,'#100e36',a);a.globalAlpha=1;
 box(0,0,mapWidth,mapHeight,glow,a);
 // A pair of distant, tumbling wrecks trails smoke below the near deck.
 for(const start of [39,82]){
  const age=t-start;
  if(age<0||age>6)continue;
  const dir=start===39?1:-1,x=216+dir*(173-age*22),y=age*76-45;
  for(let i=1;i<13;i++){
   a.globalAlpha=(13-i)*.032;
   box(x+dir*i*2+Math.sin(i+age*7)*2-i*.5,y-i*5,i+2,i+3,'#0c1026',a);
  }
  a.globalAlpha=.84;a.save();a.translate(x,y);a.rotate(age*4);
  box(-7,-1,14,3,'#131e3a',a);box(-2,-6,4,12,'#273354',a);
  box(-2,-4,3,3,'#dda473',a);a.restore();a.globalAlpha=1;
 }
 if(storm)cloudFlash(a,t,storm);
 const wind=2+Math.sin(t*.7);
 for(let i=0;i<storm*rain.length;i++){
  const [u,v,speed]=rain[i];
  const x=(u+mapWidth-(t*76-36*Math.cos(t*.7))%mapWidth)%mapWidth,y=(v+t*speed)%mapHeight;
  for(let j=0;j<6;j++)box(x-wind*j/6,y+j,1,1,'#c7ddff55',a);
 }
 c.drawImage(a.canvas,0,0,fieldWidth,fieldHeight);
}
// Keep a short visual history without adding particles to the simulation.
let wakePilot,condensation=[];
function drawCondensation(p,t){
 if(wakePilot!==p){wakePilot=p;condensation=[]}
 if(!condensation.length||t>condensation.at(-1).time){
  condensation.push({x:p.x,y:p.y,time:t});
 }
 while(t-condensation[0].time>.68)condensation.shift();
 for(const pt of condensation){
  const age=t-pt.time;
  for(const s of [-1,1]){
   const x=pt.x+s*(16+age*7)-age*age*32;
   c.globalAlpha=(.68-age)*.34;
   box(x-1,pt.y+14+age*181,2+Math.floor(age*5),4,'#d7f2ff');
  }
 }
 c.globalAlpha=1;
}
function drawStrike({x,delay},t){
 const live=delay<=0;
 if(live){
  c.save();
  c.globalAlpha=.35*(1+delay/.28);
  const flash=c.createLinearGradient(x-220,0,x+220,0);
  flash.addColorStop(0,'#6168ff00');flash.addColorStop(.5,'#c7eaff');flash.addColorStop(1,'#6168ff00');
  box(x-220,0,440,fieldHeight,flash);c.restore();
 }
 box(x-strikeWidth/2,0,strikeWidth,fieldHeight,live?'#918bffbb':'#ff623533');
 for(const s of [-1,1]){
  for(let y=0;y<fieldHeight;y+=20)box(x+strikeWidth/2*s-1,y,2,live?20:13,live?aqua:gold);
 }
 if(!live){
  for(let y=65;y<fieldHeight;y+=112){
   box(x-7,y,15,24,ink);box(x-2,y+3,5,11,gold);box(x-2,y+16,5,5,gold);
  }
  box(x-15,fieldHeight*delay/strikeWarning,30,4,white);
  return;
 }
 const random=generator(Math.floor(t*22)+Math.floor(x));
 let dx=0;
 for(let y=0;y<fieldHeight;y+=16){
  const next=random()*22-11;
  for(let j=0;j<16;j+=2){
   const u=x+dx+(next-dx)*j/16;
   box(u-6,y+j,13,2,aqua);box(u-3,y+j,7,2,white);
   if(y%80===0)box(u+j*1.6,y+j,4,2,'#bfeaff99');
  }
  dx=next;
 }
}
function backdrop(t,index){
 if(index===3)return stormSky(t);
 if(!index)return sea(t);
 const terrain=landscapes[index]??=(index===1?ruins():iceField());
 const period=index===1?cityHeight*2:stripHeight*2;
 const scroll=Math.floor(t*54)%period;
 for(let y=scroll-period;y<fieldHeight;y+=period)c.drawImage(terrain,0,y,fieldWidth,period);
 if(index===2)polarMotion(t,scroll,period);
 if(index===2)for(const [x,v] of turbines){
  const y=(v*2+scroll)%period-86;
  if(y>fieldHeight+84)continue;
  c.save();c.translate(x*2+1,y);c.rotate(t*1.1+x);
  for(let j=0;j<3;j++){
   c.rotate(tau/3);
   box(-4,3,9,38,'#45647b');box(-3,4,6,36,'#d0e7ed');
   box(-2,40,5,32,'#b3d4e5');box(-2,66,5,7,'#a64932');
  }
  box(-7,-7,14,14,'#142d4b');box(-5,-5,9,9,'#c2dfeb');c.restore();
 }
 if(index===1){
  cityDetails(t,scroll,period);
  for(const [u,v,scale,vent] of fires){
   const x=u*2,y=(v*2+scroll+200)%period-200;
   if(y< -135||y>900)continue;
   firelight(x,y-8,scale*74,t);
   if(vent)for(let j=0;j<20;j++){
    const f=(t*.23+j/20)%1;
    c.globalAlpha=.72*(1-f);
    stamp(smoke[j%5],x-112*f+13*Math.sin(f*12+u),y-13-f*165,1.7+f*2.7);
   }
   c.globalAlpha=1;
   for(let i=0;i<7;i++){
    const h=Math.round(scale*(6+5*Math.sin(t*11+i*17+u)+4-Math.abs(i-3)));
    box(x+i*3-9,y-h,4,h+4,'#b53520');box(x+i*3-9,y-h*.5,3,Math.ceil(h*.5)+1,'#ff912e');
   }
   for(let i=0;i<9;i++){
    const f=(t*.36+i/9+u*.17)%1,s=scale*(.54+f*1.6);
    c.globalAlpha=.84*(1-f);
    stamp(smoke[i%5],x-f*46+6*Math.sin(i+f*8),y-11-f*82*scale,s);
   }
   c.globalAlpha=1;
  }
 }
 for(const [x,y,a] of glitter){
  if(index===1&&a<4)continue;
  box((x+fieldWidth+t*(index===1?-19:61)%fieldWidth)%fieldWidth,(y+t*(index===1?31:134))%fieldHeight,2,index===1?2:4,index===1?'#ffbf6c99':'#d2faff88');
 }
}
