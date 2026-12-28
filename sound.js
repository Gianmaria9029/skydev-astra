'use strict';
let ac,noiseBuffer,master,nextBeat=0,beat=0,track='';
function unlock(){
 if(!ac){
  ac=new AudioContext();master=ac.createGain();master.gain.value=.45;master.connect(ac.destination);
  noiseBuffer=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
  const v=noiseBuffer.getChannelData(0);for(let i=0;i<v.length;i++)v[i]=visual()*2-1;
 }
 if(ac.state==='suspended')ac.resume();
}
function tone(hz,end,len,vol,kind='square',delay=0,music=false){
 if(!ac||prefs.mute)return;
 const t=ac.currentTime+delay,amp=ac.createGain(),level=vol*(music?prefs.music:prefs.fx)/10;
 if(!level)return;
 let o;
 if(kind==='noise'){
  o=ac.createBufferSource();o.buffer=noiseBuffer;
  const filter=ac.createBiquadFilter();filter.frequency.value=hz;filter.frequency.exponentialRampToValueAtTime(end,t+len);
  o.connect(filter);filter.connect(amp);
 }else{
  o=ac.createOscillator();o.type=kind;o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(end,t+len);o.connect(amp);
 }
 amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(level,t+.004);
 amp.gain.exponentialRampToValueAtTime(.0001,t+len);amp.connect(master);o.start(t);o.stop(t+len);
}
function sound(id){
 switch(id){
  case 'menu':tone(710,1040,.09,.19);break;
  case 'hit':tone(320,130,.05,.06,'square');break;
  case 'fire':tone(880,245,.075,.062,'triangle');break;
  case 'missile':tone(650,3200,.25,.18,'noise');tone(350,940,.19,.05,'triangle');break;
  case 'bomb':case 'boom':tone(190,33,.43,.48,'sine');tone(3500,120,id==='bomb'?.92:.46,.52,'noise');break;
  case 'up':case 'clear':case 'over':{
   const notes=id==='over'?[330,293,247,165]:id==='clear'?[392,494,587,784,988,1175,1568]:[660,880,1320];
   notes.forEach((f,i)=>tone(f,f,.45,.21,'triangle',i*(id==='up'?.06:.16)));break;
  }
  case 'charge':tone(420,1220,.8,.14,'triangle');break;
  case 'thunder':tone(4100,70,.85,.39,'noise');tone(112,32,.65,.32,'sine');break;
  case 'alarm':for(let i=0;i<3;i++)tone(320,840,.65,.16,'sawtooth',i);
 }
}
function music(){
 if(!ac)return;
 master.gain.value=prefs.mute?0:.45;
 const mode=state==='play'?g.boss?'boss':'stage':menus[state]&&state!=='pause'||state==='select'||state==='controls'?'title':'';
 if(mode!==track){track=mode;beat=0;nextBeat=ac.currentTime}
 if(!mode||nextBeat>ac.currentTime+.055)return;
 const boss=mode==='boss',title=mode==='title',step=title?.153:boss?.098:.117;
 const i=beat++%128,root=(boss?[38,38,39,36]:title?[45,41,48,43]:[40,36,43,38])[(i>>4)%4];
 const riff=boss?[0,1,7,0,12,7,1,3]:title?[12,7,3,7,15,14,10,7]:[7,12,15,19,17,15,10,14];
 const note=(n,d,v,w)=>{const f=440*2**((n-69)/12);tone(f,f,d,v,w,Math.max(0,nextBeat-ac.currentTime),true)};
 note(root+(i%4===2?12:0),step*1.7,.32,'triangle');
 if(i%2===0||i%8===7)note(root+12+riff[((i>>1)+(i>=64?3:0))%8]+(i%64>=32?12:0),step*2.5,.087,'square');
 if(i>=64&&i%8===0){
  note(root+19,step*8,.08,'triangle');note(root+24,step*8,.095,'triangle');
 }
 if(i%4===0)tone(135,39,.2,.44,'sine',0,true);
 if(i%8===4)tone(4200,490,.19,.23,'noise',0,true);
 if(i%2)tone(11000,4300,.05,.083,'noise',0,true);
 nextBeat=Math.max(nextBeat,ac.currentTime)+step;
}
