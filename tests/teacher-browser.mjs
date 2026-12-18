import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const browser=await chromium.launch({headless:true});
try{
 const context=await browser.newContext({viewport:{width:390,height:844}});
 const errors=[],remote=[];
 context.on('page',p=>{p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))remote.push(r.url())})});
 await context.addInitScript(()=>{
  if(new URLSearchParams(location.search).get('teacher')!=='1')return;
  window.sharedAccess=[];
  for(const name of ['getItem','setItem','removeItem','clear']){
   const original=Storage.prototype[name];
   Storage.prototype[name]=function(...args){window.sharedAccess.push([name,String(args[0]??'')]);return original.apply(this,args)};
  }
 });
 const normal=await context.newPage(),url=pathToFileURL(resolve('index.html')).href;
 await normal.goto(url);
 // Seed synthetic normal records and preferences. Do not seed the teacher tab.
 await normal.evaluate(()=>{
  localStorage.setItem('twinLang','en');localStorage.setItem('twinMode','fun');localStorage.setItem('twinAppearance','dark');
  localStorage.setItem('twinCompleted','19');localStorage.setItem('twinStageWins','{"1":5}');
  localStorage.setItem('twinRecognition','{"1":{"grade":"gold","masteryClears":5,"masteryStreak":5}}');
  localStorage.setItem('twinTimedBest','23');localStorage.setItem('twinComboBest','12');
  localStorage.setItem('twinComboScope','[2,3]');localStorage.setItem('twinRapidScopeV2','[1]');
  localStorage.setItem('twinRapidInputBest','7');localStorage.setItem('twinV2Report','{}');
  localStorage.setItem('twinRapidBest','11');localStorage.setItem('twinRapidScope','[2]');
  localStorage.setItem('other-app-key','preserve');
 });
 await normal.reload();
 const snapshot=()=>normal.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
 for(const saving of [true,false]){
  if(!saving){await normal.evaluate(()=>localStorage.setItem('twinV2NoSave','1'));await normal.reload();}
  const before=await snapshot();
  assert.equal(await normal.locator('html').getAttribute('lang'),'en');
  assert.equal(await normal.evaluate(()=>v2Saving()),saving);
  await normal.locator('#tcSettingsLabel').click();
  await normal.locator('#tcTeacherBadge').click();
  const opening=context.waitForEvent('page');
  await normal.locator('#tcTeacherStart').click();
  const demo=await opening;demo.on('dialog',d=>d.accept());
  await demo.locator('#tcSettingsLabel').click();
  await demo.locator('#tcTeacherBadge').waitFor();
  const fresh=()=>demo.evaluate(()=>({active:twinSession.active,lang:tcLang,mode:tcMode,appearance:tcAppearance,completed,records:Object.keys(tcRecords),best:[tcBest,drillBest,rapidBest],saving:v2Saving(),access:window.sharedAccess}));
  const expected={active:true,lang:'ja',mode:'simple',appearance:'light',completed:0,records:[],best:[0,0,0],saving:true,access:[]};
  assert.deepEqual(await fresh(),expected);
  for(const [width,height] of [[320,568],[390,844],[844,390],[1366,768]]){
   await demo.setViewportSize({width,height});
   await demo.locator('#tcTeacherBadge').click();
   const menu=await demo.locator('#tcTeacherMenu').boundingBox();
   assert.ok(menu.x>=-1&&menu.x+menu.width<=width+1,'teacher menu overflow '+width);
   await demo.keyboard.press('Escape');
   assert.equal(await demo.locator('#tcTeacherMenu').isVisible(),false);
   assert.ok(await demo.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'page overflow '+width);
  }
  await demo.getByRole('button',{name:'English',exact:true}).click();
  await demo.getByRole('button',{name:'FUN',exact:true}).click();
  assert.equal(await demo.locator('#tcTeacherBadge').textContent(),'Teaching ▾');
  assert.equal(await demo.evaluate(()=>tcMode),'fun');
  await demo.locator('#tcDark').click();
  assert.equal(await demo.evaluate(()=>tcAppearance),'dark');
  await demo.locator('#tcSettingsLabel').click();
  // Drive existing record-producing methods without changing their mathematics.
  await demo.evaluate(()=>{
   start(1);phase='guided';usedHint=false;
   for(let i=0;i<5;i++)tcAward(1,0);
   v2Record('independent',1,true,true);
   drillScope=[2];drillBegin();drillSave();
   rapidScope=[1];rapidScopeSave();
   tcBest=9;tcSave();
  });
  assert.equal(await demo.evaluate(()=>tcRecords[1].grade),'gold');
  await demo.evaluate(()=>{tcCertificate(1);tcPNG(1)});
  assert.equal(await demo.locator('#tcCert').count(),0);
  assert.equal(await demo.evaluate(()=>twinSession.storage.getItem('twinTimedBest')),'9');
  assert.equal(await snapshot(),before);
  await demo.evaluate(()=>v2Privacy());
  assert.match(await demo.locator('#app').innerText(),/temporary records and settings/);
  assert.equal(await demo.getByRole('button',{name:'Disable saving & delete'}).count(),0);
  // The pre-existing delete/save-stop logic is isolated even if invoked directly.
  await demo.evaluate(()=>v2ToggleSave());
  assert.equal(await demo.evaluate(()=>v2Saving()),false);
  assert.deepEqual(await demo.evaluate(()=>window.sharedAccess),[]);
  assert.equal(await snapshot(),before);
  await demo.evaluate(()=>v2ToggleSave());
  assert.equal(await demo.evaluate(()=>v2Saving()),true);
  await demo.locator('#tcSettingsLabel').click();
  await demo.locator('#tcTeacherBadge').click();
  await Promise.all([demo.waitForEvent('load'),demo.locator('#tcTeacherReset').click()]);
  await demo.locator('#tcSettingsLabel').click();
  await demo.locator('#tcTeacherBadge').waitFor();
  assert.deepEqual(await fresh(),expected);
  assert.equal(await snapshot(),before);
  await demo.locator('#tcTeacherBadge').click();
  await Promise.all([demo.waitForEvent('close'),demo.locator('#tcTeacherEnd').click()]);
  assert.equal(await snapshot(),before);
  console.log('Teaching popup, reset, close and normal storage PASS; normal saving',saving);
 }
 await context.close();
 assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);
 console.log('PASS teacher browser: zero shared reads/writes, four widths, normal saving on/off');
}finally{await browser.close();}
