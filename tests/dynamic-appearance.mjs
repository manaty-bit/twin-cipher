import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {mkdir} from 'node:fs/promises';
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage();
 const errors=[]; page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{let s=61218;Math.random=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}});
 await page.goto(pathToFileURL(resolve('index.html')).href);
 await page.evaluate(()=>document.fonts.ready);
 await mkdir('qa-dynamic',{recursive:true});
 let count=0,contrastCount=0;
 const screens=[
  ['history',()=>{start(1);quickScale(0,2);hint()}],
  ['combo-setup',()=>drillSetup()],
  ['combo-input',()=>{drillScope=[5];drillBegin();drill.values[0]='-2/3';drillRender()}],
  ['combo-hint',()=>workedHintToggle('drill')],
  ['combo-error',()=>{drill.values=drill.item.answer.map(([n,d])=>n+'/'+d);drill.values[0]=String(drill.item.answer[0][0]+100);drillCheck()}],
  ['combo-correct',()=>{drill.values=drill.item.answer.map(([n,d])=>n+'/'+d);drillCheck()}],
  ['rapid-setup',()=>rapidStart()],
  ['rapid-input',()=>{rapidScope=[0];rapidBegin()}],
  ['rapid-hint',()=>{rapidTeachingAction('toggle');rapidTeachingAction('more')}],
  ['rapid-result',()=>{rapidState.values=rapidState.p.answer.map(r=>r.join('/'));rapidState.values[0]=String(rapidState.p.answer[0][0]+50);rapidCheck()}],
  ['quiz',()=>{v2QuizStart('method');v2QuizPick(v2Quiz.order.find(i=>i!==v2Quiz.item.ok))}],
  ['atlas',()=>{v2Atlas();v2AtlasStep(1)}],
  ['report',()=>v2Report()],['privacy',()=>v2Privacy()],
  ['awards',()=>{showHome();tcAwards()}]
 ];
 for(const [width,height] of [[390,844],[844,390],[1366,768]]){
  await page.setViewportSize({width,height});
  for(const [name,action] of screens){
   await page.evaluate(()=>{document.querySelector('dialog[open]')?.close();showHome()});
   // Each practice state is linked to the immediately preceding screen.
   if(name.startsWith('combo-')&&name!=='combo-setup'&&name!=='combo-input'){
    await page.evaluate(()=>{drillScope=[5];drillBegin()});
   }
   if(name.startsWith('rapid-')&&name!=='rapid-setup'&&name!=='rapid-input'){
    await page.evaluate(()=>{rapidScope=[0];rapidBegin()});
   }
   await page.evaluate(action);
   for(const theme of ['light','dark']){
    await page.evaluate(a=>{tcSetAppearance(a);tcSetMode('simple')},theme);
    const result=await page.evaluate(()=>{
     const parse=s=>s.match(/[\d.]+/g)?.map(Number);
     const lum=rgb=>rgb.slice(0,3).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0);
     const bg=e=>{for(let n=e;n;n=n.parentElement){const c=parse(getComputedStyle(n).backgroundColor);if(c?.length>=3&&(c.length===3||c[3]===1))return c}return [255,255,255]};
     const checked=[];
     const sels='.drill-range-heading strong,.drill-range-current,.rapid-scope-heading h3,.drill-scopes button strong,.drill-field,.drill-msg,.drill-success,.worked-hint-head strong,.worked-step>strong,.worked-step .hint-math,.v2-options .v2-correct,.v2-options .v2-wrong,.v2-panel th,.v2-panel td,.v2-equation,.entry .eq,.tc-awards span,.rapid-ok,.rapid-no';
     for(const e of document.querySelectorAll(sels)){
      if(!e.getClientRects().length||!e.textContent.trim())continue;
      const c=parse(getComputedStyle(e).color);if(!c||c.length<3)continue;
      const ll=[lum(c),lum(bg(e))].sort((a,b)=>b-a);
      checked.push({cls:e.className||e.tagName,ratio:(ll[0]+.05)/(ll[1]+.05),text:e.textContent.slice(0,25)});
     }
     return {overflow:document.documentElement.scrollWidth-innerWidth,checked};
    });
    assert.ok(result.overflow<=2,width+'/'+name+'/'+theme+' overflow '+result.overflow);
    for(const e of result.checked){assert.ok(e.ratio>=4.5,width+'/'+name+'/'+theme+' contrast '+JSON.stringify(e));contrastCount++}
    if(name==='quiz'&&theme==='dark'){
     const colors=await page.evaluate(()=>[getComputedStyle(document.querySelector('.v2-wrong')).color,getComputedStyle(document.querySelector('.v2-correct')).color]);
     assert.deepEqual(colors,['rgb(255, 180, 169)','rgb(141, 224, 181)'],'mini quiz answer states');
    }
    if(name==='combo-correct'&&theme==='dark')assert.equal(await page.locator('.drill-field:disabled').first().evaluate(e=>getComputedStyle(e).color),'rgb(141, 224, 181)');
    if(name==='rapid-result'&&theme==='dark'){
     const colors=await page.evaluate(()=>[getComputedStyle(document.querySelector('.rapid-fields .rapid-wrong')).color,getComputedStyle(document.querySelector('.rapid-fields .rapid-right')).color]);
     assert.deepEqual(colors,['rgb(255, 180, 169)','rgb(141, 224, 181)'],'wrong and correct fields must not share the same semantic color');
    }
    if(width!==844)await page.screenshot({path:'qa-dynamic/'+width+'-'+name+'-'+theme+'.png',fullPage:true,animations:'disabled'});
    count++;
   }
  }
 }
 assert.deepEqual(await page.evaluate(()=>[
   drillValue('-4/1',true),drillValue('0/1',true),drillValue('8/2',true),
   drillValue('3/2',true).includes('frac'),drillValue('2/1').includes('frac'),
   drillValue('2/').includes('?')
 ]),['−4','0','4',true,true,true]);
 for(const lang of ['ja','en','zh']){
  await page.evaluate(l=>{document.querySelector('dialog[open]')?.close();showHome();tcSetLang(l)},lang);
  for(const [width,height] of [[320,568],[1366,768]]){
   await page.setViewportSize({width,height});
   for(const mode of ['combo','rapid','stage']){
    const bounds=await page.evaluate(m=>{
     showHome();
     if(m==='combo'){drillScope=[1];drillBegin()}
     if(m==='rapid'){rapidScope=[0];rapidBegin()}
     if(m==='stage')start(1);
     return [document.documentElement.scrollWidth-innerWidth,Math.ceil(document.querySelector(m==='stage'?'.preview':'.drill-keys .primary').getBoundingClientRect().bottom)]
    },mode);
    console.log('layout',lang,width,mode,bounds);
    assert.ok(bounds[0]<=2,'horizontal overflow '+lang+' '+mode+' '+width);
    if(width===1366)assert.ok(bounds[1]<=height,'action below fold '+lang+' '+mode+' '+bounds);
   }
  }
 }
 assert.deepEqual(errors,[]);
 console.log('PASS dynamic learning screens: '+count+' view checks, '+contrastCount+' text contrast checks');
}finally{await browser.close()}
