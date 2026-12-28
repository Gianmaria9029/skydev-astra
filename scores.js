'use strict';
const scoreURL='scores.php';
const scores=(()=>{
 const validName=n=>typeof n==='string'&&/^[A-Z0-9-]{1,12}$/.test(n);
 const validRow=r=>r&&validName(r.name)&&Number.isSafeInteger(r.score)&&r.score>=0&&
  Number.isSafeInteger(r.kills)&&r.kills>=0&&Number.isInteger(r.stage)&&r.stage>=1&&r.stage<=missions.length&&
  jets.some(j=>j.id===r.jet);
 let pilots=new Map(),name='',draft='',replace=false,share=false,online=false;
 let rows=[],notice='',status='',request=0,run=0;
 const enabled=typeof location!=='undefined'&&['gianmaria.dev','www.gianmaria.dev','localhost','127.0.0.1'].includes(location.hostname);
 function read(){
  try{
   const data=JSON.parse(localStorage.getItem('skydev.scores'));
   if(validName(data.name))name=data.name;
   pilots=new Map(data.pilots.filter(p=>validRow(p)&&Number.isSafeInteger(p.games)&&Number.isSafeInteger(p.total)).map(p=>[p.name,p]));
  }catch{}
 }
 function saveScores(){
  try{
   localStorage.setItem('skydev.scores',JSON.stringify({name,pilots:[...pilots.values()]}));
   return true;
  }catch{return false}
 }
 async function remote(row){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6000);
  try{
   const response=await fetch(scoreURL,{signal:controller.signal,cache:'no-store',credentials:'omit',
    ...(row?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(row)}:{})});
   if(!response.ok)throw Error();
   if(row){
    if(typeof (await response.json()).updated!=='boolean')throw Error();
   }else{
    const list=await response.json();
    if(!Array.isArray(list)||!list.every(validRow))throw Error();
    return list.slice(0,10);
   }
  }finally{clearTimeout(timer)}
 }
 async function show(global){
  online=global;
  const id=++request;
  if(!global){
   rows=[...pilots.values()].sort((a,b)=>b.score-a.score).slice(0,10);
   notice=rows.length?'':'FINISH A RUN TO SET A RECORD';
   return;
  }
  rows=[];notice='LOADING...';
  try{
   const list=await remote();
   if(id===request){rows=list;notice=list.length?'':'NO SCORES YET'}
  }catch{if(id===request)notice='OFFLINE / ENTER TO RETRY'}
 }
 return {
  get name(){return name},get draft(){return draft},get share(){return share},enabled,
  get online(){return online},get rows(){return rows},get notice(){return notice},
  get stats(){return pilots.get(name)},get status(){return status},
  begin(){
   read();draft=name;replace=true;share=false;go('pilot');
  },
  type(k){
   if(k==='escape')return go('title');
   if(k==='enter'){
    name=draft||'GUEST';saveScores();sound('menu');go('select');return;
   }
   if(enabled&&(k==='arrowleft'||k==='arrowright'))share=!share;
   if(k==='backspace'){draft=draft.slice(0,-1);replace=false}
   if(/^[a-z0-9-]$/.test(k)){
    draft=((replace?'':draft)+k.toUpperCase()).slice(0,12);replace=false;
   }
  },
  open(){read();go('scores');show(false)},
  navigate(k){
   if(k==='escape')go('title');
   else if(enabled&&['left','right','enter'].includes(k))show(k==='enter'?true:!online);
   else if(k==='enter')go('title');
  },
  async record(game){
   const id=++run;
   if(!name)name='GUEST';
   const row={name,score:game.score,kills:game.kills,stage:stage+1,jet:jets[plane].id};
   const old=pilots.get(name);
   pilots.set(name,{...(old&&old.score>=row.score?old:row),games:(old?.games||0)+1,total:(old?.total||0)+row.kills});
   const local=saveScores()?'SAVED LOCALLY':'SESSION ONLY';
   status=local;
   if(!share)return;
   status=local+' / SENDING...';
   try{await remote(row);if(id===run)status=local+' / SUBMITTED'}
   catch{if(id===run)status=local+' / UPLOAD FAILED'}
  }
 };
})();
