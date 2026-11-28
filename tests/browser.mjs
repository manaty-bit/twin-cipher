import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const browser=await chromium.launch({headless:true});
try {
 const page=await browser.newPage({acceptDownloads:true});
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(pathToFileURL(resolve('index.html')).href);
 await page.evaluate(()=>document.fonts.ready);
 for(const [width,height] of [[390,844],[820,1180],[1280,720],[1366,768],[1920,1080]]){
   await page.setViewportSize({width,height});
   for(const stage of [0,1,2,3,4,5,6,7,8]){
     await page.evaluate(s=>start(s),stage);
     assert.equal(await page.locator('#app .panel').count(),2);
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'horizontal overflow '+width+' / stage '+stage);
   }
 }
 await page.evaluate(()=>{showHome();tcSetLang('en')});
 await page.getByRole('heading',{name:'Choose a stage!'}).waitFor();
 await page.getByRole('button',{name:'简体中文'}).click();
 await page.getByRole('heading',{name:'选择关卡！'}).waitFor();
 await page.getByRole('button',{name:'日本語'}).click();
 await page.getByRole('button',{name:'SIMPLE',exact:true}).click();
 assert.ok(await page.locator('body').evaluate(e=>e.classList.contains('tc-simple')));
 await page.getByRole('button',{name:'FUN',exact:true}).click();
 await page.evaluate(()=>{start(1);let a=rows[0][0],b=rows[1][0],g=gcd(a,b);quickScale(0,b/g);quickScale(1,a/g);combine(-1);$('one').value=String(reduced[0]?P.x:P.y);one();chooseEquation(0);while(guide.step!=='final'){let t=guide.step==='multiply'?guide.product:guide.step==='move'?absR(guide.product):R(guide.a);guideSelect(guide.options.findIndex(v=>equal(v,t)))}$('guidedValue').value=String(ratstr(guide.solution));guidedAnswer()});
 assert.equal(await page.evaluate(()=>phase),'done');
 await page.getByRole('button',{name:'賞状を保存'}).click();
 await page.locator('#tcName').fill('Test learner');
 const download=page.waitForEvent('download');
 await page.getByRole('button',{name:'PNG 保存'}).click();
 assert.match((await download).suggestedFilename(),/\.png$/);
 assert.equal(await page.evaluate(()=>Object.values(localStorage).some(x=>x.includes('Test learner'))),false);
 await page.evaluate(()=>{showHome();tcTimedStart()});
 await page.evaluate(()=>{for(let i=0;i<3;i++)tcTimedAnswer(tcRun.opts.indexOf(tcRun.correct))});
 assert.equal(await page.evaluate(()=>tcRun.score),3);
 await page.evaluate(()=>tcTimedFinish());
 assert.equal(await page.evaluate(()=>tcBest),3);
 assert.deepEqual(errors,[]);
 console.log('Browser smoke test passed');
}finally{await browser.close()}
