import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {mkdir} from 'node:fs/promises';
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:390,height:844}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(pathToFileURL(resolve('index.html')).href);
 await page.evaluate(()=>document.fonts.ready);
 assert.deepEqual(await page.evaluate(()=>[tcMode,tcAppearance]),['simple','light']);
 await mkdir('qa-appearance',{recursive:true});
 let checks=0;
 for(const [width,height] of [[320,568],[390,844],[844,390],[1366,768]]){
  await page.setViewportSize({width,height});
  for(const stage of (width===320?[-1]:[-1,0,1,2,3,4,5,6,7,8,9])){
   await page.evaluate(s=>s===-1?showHome():start(s),stage);
   await page.evaluate(()=>window.appearancePanel=document.querySelector('#app').firstElementChild);
   const snapshot=()=>page.evaluate(()=>{const app=document.querySelector('#app'),clone=app.cloneNode(true);for(const e of clone.querySelectorAll('[style]'))e.removeAttribute('style');return JSON.stringify({markup:clone.innerHTML,inputs:[...app.querySelectorAll('input')].map(e=>e.value),same:app.firstElementChild===window.appearancePanel,stage,phase})});
   const original=await snapshot();
   for(const appearance of ['light','dark'])for(const mode of ['simple','fun']){
    await page.evaluate(([a,m])=>{tcSetAppearance(a);tcSetMode(m)},[appearance,mode]);
    assert.equal(await snapshot(),original,'appearance must never re-render problem');
    const state=await page.evaluate(()=>({
     a:document.documentElement.dataset.tcAppearance,m:document.body.classList.contains('tc-simple'),bg:getComputedStyle(document.body).backgroundColor,
     overflow:document.documentElement.scrollWidth-innerWidth,selected:document.querySelector('#tcToolbar #tcDark').getAttribute('aria-pressed')
    }));
    assert.equal(state.a,appearance);assert.equal(state.m,mode==='simple');
    assert.equal(state.bg,appearance==='light'?'rgb(243, 244, 246)':'rgb(24, 29, 36)');
    assert.equal(state.selected,String(appearance==='dark'));
    assert.ok(state.overflow<=2,'overflow '+width+'/'+stage+'/'+appearance+'/'+mode+': '+state.overflow);
    if([390,1366].includes(width)&&[-1,1,8].includes(stage))await page.screenshot({path:'qa-appearance/'+width+'-'+stage+'-'+appearance+'-'+mode+'.png',fullPage:true,animations:'disabled'});
    checks++;
   }
  }
 }
 await page.evaluate(()=>{tcSetLang('en');tcSetAppearance('dark');tcSetMode('fun')});
 await page.locator('#tcSettingsLabel').click();
 assert.equal(await page.locator('#tcDark').innerText(),'Dark');
 await page.locator('#tcSettingsLabel').click();
 await page.reload();
 assert.deepEqual(await page.evaluate(()=>[tcLang,tcMode,tcAppearance]),['en','fun','dark']);
 await page.evaluate(()=>tcSetLang('zh'));await page.locator('#tcSettingsLabel').click();assert.equal(await page.locator('#tcDark').innerText(),'深色');await page.locator('#tcSettingsLabel').click();
 await page.evaluate(()=>{localStorage.setItem('twinMode','invalid');localStorage.setItem('twinAppearance','invalid')});
 await page.reload();
 assert.deepEqual(await page.evaluate(()=>[tcMode,tcAppearance]),['simple','light']);
 await page.evaluate(()=>{localStorage.setItem('twinV2NoSave','1');localStorage.setItem('twinTimedBest','42')});
 await page.reload();
 const recordBefore=await page.evaluate(()=>localStorage.getItem('twinTimedBest'));
 await page.locator('#tcSettingsLabel').click();
 await page.locator('#tcDark').click();await page.getByRole('button',{name:'FUN',exact:true}).click();
 assert.equal(await page.evaluate(()=>localStorage.getItem('twinTimedBest')),recordBefore);
 assert.deepEqual(await page.evaluate(()=>[localStorage.getItem('twinMode'),localStorage.getItem('twinAppearance')]),['fun','dark']);
 assert.deepEqual(errors,[]);
 console.log('PASS independent appearance: '+checks+' layout/state checks, defaults, persistence, three languages, no-save preferences');
}finally{await browser.close()}
