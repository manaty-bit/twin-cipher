import {webkit} from 'playwright';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
const files=['index.html','teacher-session.js','certificate.js','appearance.css','workspace.css','workspace.js','columns.css','columns.js','notation.css','notation.js','balance.css','balance.js','balance-motion.css','balance-motion.js','practice-session-v1.js','assets/brand/v0.9/manaty-symbol.svg'];
const server=createServer(async(req,res)=>{
 const path=req.url.slice(1).split('?')[0];
 if(!files.includes(path)){res.writeHead(404).end();return}
 res.setHeader('Content-Type',path.endsWith('.js')?'text/javascript':path.endsWith('.css')?'text/css':path.endsWith('.svg')?'image/svg+xml':'text/html; charset=utf-8');
 res.end(await readFile(path))
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const url='http://127.0.0.1:'+server.address().port+'/index.html';
let browser;
try{
 browser=await webkit.launch();
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,acceptDownloads:true});
 page.setDefaultTimeout(9000);
 const errors=[],remote=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>{if(new URL(r.request().url()).origin!==new URL(url).origin){remote.push(r.request().url());return r.abort()}return r.continue()});
 await page.goto(url+'?stage=1');
 await page.locator('#focusMenu').tap();
 await page.locator('#focusClose').tap();
 await page.locator('#focusHeader').tap();
 assert.ok(await page.locator('#focusAppHeader').isHidden());
 await page.locator('#focusHeader').tap();
 assert.ok(await page.locator('#focusAppHeader').isVisible());
 assert.equal(await page.evaluate(()=>stage),1);
 await page.goto(url);
 await page.evaluate(()=>{phase='guided';usedHint=true;for(const k of stageOrder.slice(1))for(let j=0;j<5;j++){tcAttempt(k);tcAward(k,1)}});
 await page.waitForFunction(()=>tcRecords[1].diploma?.code&&stageOrder.slice(1).every(k=>tcRecords[k].proofs.silver.code));
 const snapshot=()=>page.evaluate(()=>localStorage.getItem('twinRecognition'));
 const before=await snapshot();
 await mkdir('qa-appearance',{recursive:true});
 for(const [w,h,k,lang] of [[320,568,1,'ja'],[390,844,0,'en'],[844,390,0,'zh']]){
  await page.setViewportSize({width:w,height:h});await page.reload();
  await page.evaluate(([i,l])=>{tcSetLang(l);tcCertificate(i)},[k,lang]);
  await page.locator('#tcName').fill('Sample learner '+w);
  await page.waitForFunction(()=>document.querySelector('#tcCert img')?.naturalWidth===2400&&!document.querySelector('#tcCert .primary').disabled);
  assert.ok(await page.evaluate(()=>{const d=document.querySelector('#tcCert');return d.scrollWidth<=d.clientWidth+1&&d.getBoundingClientRect().left>=0}));
  const data=await page.locator('#tcCert img').getAttribute('src');
  const dl=page.waitForEvent('download');await page.locator('#tcCert .primary').tap();
  const file=await dl;const path='qa-appearance/webkit-'+w+'.png';await file.saveAs(path);
  const bytes=await readFile(path);assert.equal(bytes.readUInt32BE(20),1600);assert.ok(bytes.equals(Buffer.from(data.split(',')[1],'base64')));
  assert.equal(await snapshot(),before);
  assert.ok(!file.suggestedFilename().includes('Sample'));
 }
 await page.goto(url+'?teacher=1');
 assert.equal(await page.evaluate(()=>Object.keys(tcRecords).length),0);
 await page.goto(url);assert.equal(await snapshot(),before);
 assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);
 console.log('PASS WebKit: three sizes, saved PNG equals preview, records unchanged, no external requests');
}finally{await browser?.close();server.close()}
