const {chromium}=require('playwright'),path=require('node:path');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking']});
 try{
 require('node:fs').mkdirSync('qa',{recursive:true});
 const page=await browser.newPage({viewport:{width:864,height:648}});
 page.on('pageerror',e=>{console.error(e);process.exitCode=1});
 page.on('console',m=>{if(m.type()==='error')console.error(m.text())});
 await page.goto(require('node:url').pathToFileURL(path.resolve('index.html')).href);
 assert(await page.evaluate(()=>canvas.width===fieldWidth&&canvas.height===fieldHeight));
 for(const [width,height] of [[1920,1080],[1366,768],[1024,768],[913,807],[390,844],[864,648]]){
  await page.setViewportSize({width,height});
  const rect=await page.locator('canvas').boundingBox();
  const h=Math.min(height,width*.75);
  assert(Math.abs(rect.width-h*4/3)<.1&&Math.abs(rect.height-h)<.1);
  assert(Math.abs(rect.x*2+rect.width-width)<.1&&Math.abs(rect.y*2+rect.height-height)<.1);
  if(width===1366||width===390)await page.screenshot({path:'qa/window-'+width+'.png'});
 }
 const shot=async(name,script='')=>{
 const data=await page.evaluate(s=>{eval(s);draw();return canvas.toDataURL()},script);
 require('fs').writeFileSync('qa/'+name+'.png',Buffer.from(data.split(',')[1],'base64'));
 };
 await shot('title');await page.keyboard.press('Enter');
 await page.keyboard.type('Maverick');await shot('pilot');await page.keyboard.press('Enter');
 assert.equal(await page.evaluate(()=>scores.name),'MAVERICK');
 const ids=await page.evaluate(()=>jets.map(j=>j.id));
 for(const id of ids){
  assert.equal(await page.evaluate(()=>jets[plane].id),id);
  await shot(id==='cat'?'select':id);
  const portrait=await page.evaluate(id=>pilots[id].toDataURL(),id);
  require('node:fs').writeFileSync('qa/pilot-'+id+'.png',Buffer.from(portrait.split(',')[1],'base64'));
  await page.keyboard.press('Enter');
  await page.keyboard.down('ArrowLeft');
  await shot(id+'-flight','for(let i=0;i<10;i++)tick(1/60)');
  assert(await page.evaluate(()=>state==='play'&&g.p.bank===-1&&g.shots.length>0));
  await page.keyboard.up('ArrowLeft');
  await page.keyboard.press('Escape');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowRight');
 }
 assert.equal(await page.evaluate(()=>plane),0);
 await page.keyboard.press('Enter');
 await shot('stage','for(let i=0;i<205;i++)tick(1/60)');
 await page.keyboard.press('p');await shot('pause');
 const paused=await page.evaluate(()=>[g.t,g.p.x,g.p.y]);
 await page.setViewportSize({width:1920,height:1080});
 await page.screenshot({path:'qa/window-pause.png'});
 await page.setViewportSize({width:864,height:648});
 assert.deepEqual(await page.evaluate(()=>[g.t,g.p.x,g.p.y]),paused);
 await page.keyboard.press('p');
 for(const t of [16,39,62,86.8,88,89.7,90.6,102.8,104,117,138,139])await shot('pacific-'+t,'while(g.t<'+t+'){g.p.safe=1;tick(1/60)}');
 await shot('combat','while(g.t<155){g.p.safe=1;tick(1/60)}');
 for(const t of [179,180.25,181.6,182.2])await shot('kraken-'+t,'while(g.t<'+t+'){g.p.safe=1;tick(1/60)}');
 await shot('boss','while(g.t<186){g.p.safe=1;tick(1/60)}');
 console.log(await page.evaluate(async()=>{
 let times=[],last=performance.now(),heap=performance.memory?.usedJSHeapSize;
 for(let i=0;i<180;i++){
  await new Promise(requestAnimationFrame);const now=performance.now();times.push(now-last);last=now;
 }
 return {fps:180000/times.reduce((a,b)=>a+b),p95:times.sort((a,b)=>a-b)[170],heap,end:performance.memory?.usedJSHeapSize};
 }));
 await shot('clear','while(state==="play"&&g.t<270){g.p.safe=1;held.clear();held.add(g.p.x<g.boss.x?"right":"left");tick(1/60)};for(let i=0;i<390;i++)tick(1/60)');
 for(const [i,name] of ['ash','ice','storm'].entries()){
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(()=>stage),i+1);
  await shot(name+(i===2?'-entry':'-city'),'while(g.t<2.6){g.p.safe=1;tick(1/60)}');
  const ashShots=async times=>{
   if(i===0)for(const t of times)await shot('ash-'+t,'while(g.t<'+t+'){g.p.safe=1;tick(1/60)}');
  };
  await ashShots([6,7,8,13]);
  if(i===1)await shot('frost-formation','while(g.t<13.7){g.p.safe=1;tick(1/60)}');
  if(i===2)for(const t of [9.6,10.65,13.7])await shot('storm-'+t,'while(g.t<'+t+'){g.p.safe=1;tick(1/60)}');
  await shot(name,'while(g.t<22){g.p.safe=1;tick(1/60)}');
  if(i===2)for(const t of [41,47.26])await shot('storm-'+t,'while(g.t<'+t+'){g.p.safe=1;tick(1/60)}');
  if(i===1)for(const t of [32,39,45,46,49,51,54])await shot('frost-'+t,'while(g.t<'+t+'){g.p.safe=1;tick(1/60)}');
  await ashShots([30,34,52]);
  await shot(name+'-battle','while(g.t<60){g.p.safe=1;tick(1/60)}');
  if(i===2)for(const t of [75.4,102,115])await shot('storm-'+t,'while(g.t<'+t+'){g.p.safe=1;tick(1/60)}');
  if(i===1)for(const t of [72,76,81,92,96,103,109,116,119.7,120.15,120.4,120.8,121.3,122.4,124])await shot('frost-'+t,'while(g.t<'+t+'){g.p.safe=1;tick(1/60)}');
  await ashShots([64,70,102,108,115,119,121.2,122.4,123.1]);
  await shot(name+'-boss','while(g.t<126){g.p.safe=1;tick(1/60)}');
  console.log(name+' FPS',await page.evaluate(async()=>{
   const start=performance.now();
   for(let f=0;f<120;f++){
    g.p.safe=1;
    await new Promise(requestAnimationFrame);
   }
   return 120000/(performance.now()-start);
  }));
  if(i===2)for(const phase of [2,3]){
   await shot('storm-phase-'+phase,'while(state==="play"&&g.boss.phase<'+phase+'&&g.t<210){g.p.safe=1;held.clear();held.add(g.p.x<g.boss.x?"right":"left");tick(1/60)}');
  }
  await shot(name+'-clear','while(state==="play"&&g.t<220){g.p.safe=1;held.clear();held.add(g.p.x<g.boss.x?"right":"left");tick(1/60)};for(let i=0;i<390;i++)tick(1/60)');
  assert.equal(await page.evaluate(()=>state),'clear');
 }
 await page.keyboard.press('Enter');await page.keyboard.press('ArrowDown');await shot('select-ruins');
 await page.keyboard.press('Enter');
 assert(await page.evaluate(()=>state==='play'&&stage===1&&g.score===0&&g.p.power===2));
 await shot('ruins','while(g.t<3.6)tick(1/60)');
 await shot('ruins-crossfire','while(g.t<19){g.p.safe=1;tick(1/60)}');
 await shot('boosts','g.items.push(...["S","R"].map(type=>({type,x:g.p.x,y:g.p.y})));tick(1/60)');
 await shot('hud-full','Object.assign(g.p,{lives:maxLives,bombs:6,power:maxPower});g.chain=5;g.combo=2');
 await shot('pickups','g.items=["P","B","R","S","heart"].map((type,i)=>({type,x:midX+(i-2)*84,y:390}))');
 await shot('hud-empty-bombs','start();held.add("down");for(let i=0;i<3;i++){key(" ");for(let f=0;f<50;f++)tick(1/60)}');
 assert.equal(await page.evaluate(()=>g.p.bombs),0);
 await shot('missiles','start();g.p.power=missilePower;while(!g.missiles.length&&g.t<4)tick(1/60);for(let i=0;i<19;i++)tick(1/60)');
 assert.equal(await page.evaluate(()=>g.missiles.length),2);
 await shot('power-six','g.items.push({type:"P",x:g.p.x,y:g.p.y});for(let i=0;i<65;i++)tick(1/60)');
 assert(await page.evaluate(()=>g.p.power===6&&g.shots.some(b=>b.charged)));
 await shot('bomb-flash','held.add("up");for(let i=0;i<40;i++)tick(1/60);held.clear();key(" ");for(let i=0;i<4;i++)tick(1/60)');
 await shot('bomb-blast','held.add("right");for(let i=0;i<10;i++)tick(1/60)');
 await shot('bomb-fade','for(let i=0;i<16;i++)tick(1/60)');
 await shot('over','start();g.p.lives=1;g.p.safe=0;damage();for(let i=0;i<160;i++)tick(1/60)');
 await page.keyboard.press('Escape');await page.keyboard.press('ArrowDown');await page.keyboard.press('Enter');await shot('scores');
 assert.equal(await page.evaluate(()=>scores.stats.games),2);
 await page.keyboard.press('Escape');await page.keyboard.press('ArrowDown');await page.keyboard.press('ArrowDown');await page.keyboard.press('Enter');await shot('controls');
 await page.keyboard.press('Escape');await page.keyboard.press('ArrowUp');await page.keyboard.press('Enter');await shot('settings');
 const {lineup,atlas}=await page.evaluate(()=>{
  const sheet=surface(jets.length*190,3*176);
  const atlas=surface(jets.length*81,3*81);
  sheet.imageSmoothingEnabled=false;
  box(0,0,sheet.canvas.width,sheet.canvas.height,ink,sheet);
  jets.forEach(({id},i)=>[0,-1,1].forEach((bank,k)=>{
   const x=i*190,y=k*176;
   box(x+1,y+1,188,174,'#103050',sheet);
   const sprite=fleet[id+(bank||'')].body;
   sheet.drawImage(sprite,x+14,y+7,162,162);
   atlas.drawImage(sprite,i*81,k*81);
  }));
  return {lineup:sheet.canvas.toDataURL(),atlas:atlas.canvas.toDataURL()};
 });
 for(const [name,url] of Object.entries({fleet:lineup,atlas})){
  require('fs').writeFileSync('qa/'+name+'.png',Buffer.from(url.split(',')[1],'base64'));
 }
 // Compare the simulation's strips with the unscaled sprite in every pose.
 await page.evaluate(()=>{
  jets.forEach(({id},i)=>{
   plane=i;start();
   for(const bank of [-1,0,1]){
    g.p.bank=bank;
    const body=fleet[id+(bank||'')].body;
    const pixels=body.getContext('2d').getImageData(0,0,81,81).data;
    for(let y=-40;y<=40;y++)for(let x=-40;x<=40;x++){
     if(touchesJet(x,y,0)&&!pixels[4*((y+40)*81+x+40)+3]){
      throw new Error(id+' bank '+bank+' hitbox outside sprite at '+x+','+y);
     }
    }
   }
  });
 });
 const dev=await page.context().newCDPSession(page);
 for(let i=0;i<ids.length;i++){
  await page.evaluate(index=>{
   plane=index;prefs.mute=true;start();
   for(let j=0;j<12300;j++){
    g.p.safe=1;tick(1/60);
    if(j%120===0)draw();
   }
   start();draw();
  },i);
  await dev.send('HeapProfiler.collectGarbage');
  console.log('Post-GC JS bytes', (await dev.send('Runtime.getHeapUsage')).usedSize);
 }
 }finally{await browser.close()}
})();
