import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const browser = await chromium.launch({headless:true});
try {
 const page=await browser.newPage();
 const errors=[];
 const remote=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.on('request',request=>{if(/^https?:/.test(request.url()))remote.push(request.url());});
 await page.goto(pathToFileURL(resolve('index.html')).href);
 const cases=await page.evaluate(()=>{
  const bank=rapidPool().flat();
  let roots=0, negatives=0, fractions=0;
  for(const q of bank){
   const v=q.answer.map(([n,d])=>n/d);
   if(v.includes(0))roots++;
   if(v.some(n=>n<0))negatives++;
   if(q.answer.some(([,d])=>d>1))fractions++;
   if(q.rows){
    for(const row of q.rows){
     const lhs=row.slice(0,v.length).reduce((sum,a,i)=>sum+a*v[i],0);
     if(Math.abs(lhs-row[v.length])>1e-8)throw Error(JSON.stringify(q));
    }
   }
  }
  return {total:bank.length,roots,negatives,fractions};
 });
 assert.ok(cases.roots>0&&cases.negatives>0&&cases.fractions>0);
 const award=await page.evaluate(()=>{
  const existing=tcRecords[1];
  delete tcRecords[1];
  phase='guided';
  const state=[];
  for(const [hint,wrong] of [[false,0],[false,0],[true,0],[false,1],[false,0],[false,0],[false,0],[false,0],[false,0]]){
   usedHint=hint;tcAward(1,wrong);state.push([tcRecords[1].last,tcRecords[1].grade??null,tcRecords[1].masteryStreak]);
  }
  if(existing)tcRecords[1]=existing;else delete tcRecords[1];
  tcSave();return state;
 });
 assert.deepEqual(award,[[null,null,1],[null,null,2],[null,null,0],[null,null,0],['silver','silver',1],['silver','silver',2],['silver','silver',3],['silver','silver',4],['gold','gold',5]]);
 for(const [width,height] of [[320,568],[390,844],[844,390],[1366,768]]){
  await page.setViewportSize({width,height});
  const grades=await page.evaluate(()=>{
   const legacy=localStorage.getItem('twinRecognition');
   showHome();drillScope=[1];drillBegin();
   const answer=()=>drill.item.answer.map(([n,d])=>String(2*n)+'/'+2*d);
   drill.values=[answer()[0],''];drillCheck();
   if(drill.practice.record.snapshot().problems!==0)throw Error('incomplete solution counted');
   drill.values=answer();drillCheck();drillCheck();drillNext();
   workedHintToggle('drill');workedHintToggle('drill');
   if(drill.practice.record.snapshot().combo!==1)throw Error('hint changed combo');
   drill.values=answer();drillCheck();
   if(drill.practice.record.snapshot().combo!==1)throw Error('hinted answer changed combo');
   drillNext();drill.values=answer();drill.values[0]=String(drill.item.answer[0][0]/drill.item.answer[0][1]+1);
   drillCheck();drill.values=answer();drillCheck();drillNext();
   if(localStorage.getItem('twinRecognition')!==legacy)throw Error('legacy award changed');
   const result=drill.practice.record.snapshot();
   return [result.problems,result.selfCorrect,result.hintCorrect,result.retryCorrect,result.rate,result.selfRate,result.combo,result.bestCombo];
  });
  assert.deepEqual(grades,[3,1,1,1,1,1/3,0,1]);
  await page.getByRole('button',{name:'演習を終えて結果を見る'}).click();
  await page.getByRole('heading',{name:'学習結果'}).waitFor();
  assert.match(await page.locator('#practiceResults').innerText(),/33\.3%/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.getByRole('button',{name:'もう一度練習する'}).click();
  await page.locator('#practiceResults').waitFor({state:'detached'});
  assert.equal(await page.evaluate(()=>drill.practice.record.snapshot().problems),0);
  await page.evaluate(()=>{showHome();rapidScope=[0];rapidBegin();rapidTeachingAction('toggle');rapidTeachingAction('more');rapidState.values=rapidState.p.answer.map(r=>r.join('/'));rapidCheck();rapidNext();rapidState.values=rapidState.p.answer.map(r=>r.join('/'));rapidState.values[0]=String(rapidState.p.answer[0][0]+50);rapidCheck();});
  const rapid=await page.evaluate(()=>rapidState.practice.record.snapshot());
  assert.equal(rapid.hintCorrect,1);assert.equal(rapid.answersViewed,1);
  assert.equal(rapid.bestCombo,0);assert.equal(rapid.rate,.5);
  for(const language of ['en','zh','ja'])await page.evaluate(value=>tcSetLang(value),language);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 }
 assert.deepEqual(errors,[]);
 assert.deepEqual(remote,[]);
 console.log('TWIN Practice V1: four viewports; frozen award boundary; bank:',cases);
} finally { await browser.close(); }
