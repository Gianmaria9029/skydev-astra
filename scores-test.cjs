const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 fs.mkdirSync('qa',{recursive:true}); const dir=fs.mkdtempSync('qa/server-');
 for(const f of ['index.html','scores.php',...fs.readdirSync('.').filter(f=>f.endsWith('.js'))])fs.copyFileSync(f,dir+'/'+f);
 const server=require('node:child_process').spawn(process.argv[2]||'php',['-S','127.0.0.1:18461','-t',dir],{windowsHide:true,stdio:'ignore'});
 let browser;
 try{
  browser=await chromium.launch({channel:'chrome'});
  const url='http://127.0.0.1:18461/',api=url+'scores.php';
  const page=await browser.newPage({viewport:{width:864,height:648}});
  await page.goto(url);
  const press=k=>page.keyboard.press(k);
  await press('Enter');await page.keyboard.type('Ace');await press('ArrowRight');
  await page.waitForTimeout(100);await page.screenshot({path:'qa/public-pilot.png'});
  await press('Enter');await press('Enter');
  await page.evaluate(()=>{g.score=45250;g.kills=70;g.p.lives=1;g.p.safe=0;damage();for(let i=0;i<150;i++)tick(1/60)});
  await page.waitForFunction(()=>scores.status.includes('SUBMITTED'),null,{timeout:4000});
  await page.reload();await press('Enter');
  assert.deepEqual(await page.evaluate(()=>[scores.draft,scores.share,scores.stats.total]),['ACE',false,70]);
  const post=row=>fetch(api,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(row)});
  const [record]=await (await fetch(api)).json();
  assert.equal(record.name,'ACE');
  assert.equal((await post({...record,score:-1})).status,422);
  assert.equal((await post({...record,name:'<bad>'})).status,422);
  assert.equal((await (await post({...record,score:10})).json()).updated,false);
  for(let i=1;i<=12;i++)assert.equal((await post({...record,name:'JET-'+i,score:2500*i})).status,200);
  const other=await browser.newPage({viewport:{width:864,height:648}});
  await other.goto(url);
  for(const k of ['ArrowDown','Enter','ArrowRight'])await other.keyboard.press(k);
  await other.waitForFunction(()=>scores.rows.length===10,null,{timeout:4000});
  assert.deepEqual(await other.evaluate(()=>[scores.rows[0].name,scores.rows[9].score]),['ACE',10000]);
  await other.waitForTimeout(100);await other.screenshot({path:'qa/online.png'});
  console.log('Online scores passed');
 }finally{server.kill();await browser?.close()}
})();
