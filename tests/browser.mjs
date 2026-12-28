import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||undefined});
const deadline=setTimeout(()=>{console.error('Browser suite exceeded 180 seconds');process.exit(1)},180000);
try {
 const page=await browser.newPage({acceptDownloads:true});
 page.setDefaultTimeout(8000);
 await page.addInitScript(()=>{let s=20261212;Math.random=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}});
 const solveBalance=async(variable,coefficient,constant,right,expected)=>{
   const pane=page.locator('.tc-balance:visible');
   const equation=async()=>pane.evaluate(({dataset:d})=>[d.var,+d.a,+d.b,+d.c,+d.r]);
   const apply=async(op,value)=>{
     await page.locator('[data-tc-op="'+op+'"]:visible').click();
     for(const digit of String(value))await page.locator('[data-tc-key="'+(digit==='-'?'±':digit)+'"]:visible').click();
     await page.locator('.tc-execute:visible').click();
     await page.waitForFunction(()=>!document.querySelector('.tc-balance[aria-busy]'));
   };
   if(coefficient===1&&constant===0&&!(await pane.count()))return;
   await pane.waitFor();
   assert.deepEqual(await equation(),[variable,coefficient,constant||0,right||0,0]);
   if(constant)await apply(constant>0?'subtract':'add',Math.abs(constant));
   if(coefficient!==1)await apply('divide',coefficient);
   await page.locator('.tc-keep:visible').waitFor();
   assert.deepEqual(await equation(),[variable,1,0,expected||0,0]);
   await page.locator('.tc-keep:visible').click();
 };
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(pathToFileURL(resolve('index.html')).href);
 await page.evaluate(()=>document.fonts.ready);
 for(const [width,height] of [[390,844],[820,1180],[1280,720],[1366,768],[1920,1080]]){
   await page.setViewportSize({width,height});
   for(const stage of [0,1,2,3,4,5,6,7,8,9]){
     await page.evaluate(s=>start(s),stage);
     assert.equal(await page.locator('#app .panel').count(),2);
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'horizontal overflow '+width+' / stage '+stage);
   }
 }
 await page.evaluate(()=>{showHome();tcSetLang('en')});
 await page.getByRole('heading',{name:'Choose a stage!'}).waitFor();
 await page.locator('#tcSettingsLabel').click();
 await page.getByRole('button',{name:'简体中文'}).click();
 await page.getByRole('heading',{name:'选择关卡！'}).waitFor();
 await page.getByRole('button',{name:'日本語'}).click();
 await page.getByRole('button',{name:'SIMPLE',exact:true}).click();
 assert.ok(await page.locator('body').evaluate(e=>e.classList.contains('tc-simple')));
 await page.getByRole('button',{name:'FUN',exact:true}).click();
 await page.locator('#tcDark').click();
 assert.equal(await page.locator('html').getAttribute('data-tc-appearance'),'dark');
 await page.locator('#tcLight').click();
 assert.equal(await page.locator('html').getAttribute('data-tc-appearance'),'light');
 await page.keyboard.press('Escape');
 assert.equal(await page.locator('#tcSettings').evaluate(e=>e.open),false);
 // Bounded solver derives values from the two displayed equations, independently
 // of P.x/P.y and guide.solution. Automatic coefficient-one completion is valid.
 for(let round=0;round<5;round++){
 await page.evaluate(()=>start(1));
 const equations=await page.evaluate(()=>P.q.map(r=>r.slice()));
 const [[a,b,c],[d,e,f]]=equations, determinant=a*e-b*d;
 assert.notEqual(determinant,0,'unique solution required');
 const expectedX=(c*e-b*f)/determinant,expectedY=(a*f-c*d)/determinant;
 assert.equal(a*expectedX+b*expectedY,c);assert.equal(d*expectedX+e*expectedY,f);
 await page.evaluate(()=>{const a=rows[0][0],b=rows[1][0];quickScale(0,b);quickScale(1,a);combine(-1)});
 // Multiplying row 1 by d and row 2 by a leaves (bd-ae)y = cd-af.
 await solveBalance('y',b*d-a*e,0,c*d-a*f,expectedY);
 await page.locator('[onclick="chooseEquation(0)"]:visible').click();
 await solveBalance('x',a,b*expectedY,c,expectedX);
 assert.equal(await page.evaluate(()=>phase),'done');
 assert.equal(await page.evaluate(()=>tcRecords[1].masteryClears),round+1);
 if(round<4)assert.equal(await page.getByRole('button',{name:'認定証を保存'}).count(),0);
 }
 assert.equal(await page.evaluate(()=>tcRecords[1].grade),'gold');
 await page.getByRole('button',{name:'認定証を保存'}).click();
 await page.locator('#tcName').fill('Test learner');
 await page.waitForFunction(()=>document.querySelector('#tcCert img')?.naturalWidth===2400);
 assert.equal(await page.locator('#tcCert img').evaluate(e=>e.naturalHeight),1600);
 const download=page.waitForEvent('download');
 await page.getByRole('button',{name:'PNG 保存'}).click();
 assert.match((await download).suggestedFilename(),/\.png$/);
 assert.equal(await page.evaluate(()=>Object.values(localStorage).some(x=>x.includes('Test learner'))),false);
 await page.evaluate(()=>{showHome();tcTimedStart()});
 await page.evaluate(()=>{for(let i=0;i<3;i++)tcTimedAnswer(tcRun.opts.indexOf(tcRun.correct))});
 assert.equal(await page.evaluate(()=>tcRun.score),3);
 await page.evaluate(()=>tcTimedFinish());
 assert.equal(await page.evaluate(()=>tcBest),3);

 // Stage 00: actual mixed candidates and one common solution.
 await page.setViewportSize({width:1366,height:768});
 await page.evaluate(()=>start(0));
 assert.equal(await page.locator('.intro-pair').count(),6);
 assert.equal(await page.locator('.system-brace').count(),0);
 assert.ok(await page.getByRole('button',{name:'2つ目の式を表示する'}).isDisabled());
 const ids=await page.evaluate(()=>{const a=introGet();return {good:a.pairs.flatMap((p,i)=>introSatisfies(P.q[0],p)?[i]:[]),wrong:a.pairs.findIndex(p=>!introSatisfies(P.q[0],p)),both:a.pairs.findIndex(p=>P.q.every(r=>introSatisfies(r,p)))}});
 assert.equal(ids.good.length,3);
 await page.locator('.intro-pair').nth(ids.wrong).click();
 assert.equal(await page.locator('.intro-wrong').count(),1);
 for(const i of ids.good)await page.locator('.intro-pair').nth(i).click();
 assert.equal(await page.locator('.intro-good').count(),3);
 await page.getByRole('button',{name:'2つ目の式を表示する'}).click();
 assert.equal(await page.locator('.system-brace').count(),1);
 assert.equal(await page.locator('.intro-pair').count(),6);
 await page.locator('.intro-pair').nth(ids.good.find(i=>i!==ids.both)).click();
 assert.equal(await page.evaluate(()=>phase),'explore');
 await page.locator('.intro-pair').nth(ids.both).click();
 assert.equal(await page.evaluate(()=>phase),'done');
 // Scope selection and genuine on-screen input, including fractions.
 await page.evaluate(()=>showHome());
 await page.getByRole('button',{name:'ランダム演習・コンボ'}).click();
 await page.evaluate(()=>{drillScope=[5];drillRender()});
 await page.getByRole('button',{name:/演習スタート/}).click();
 assert.equal(await page.evaluate(()=>drill.item.k),5);
 assert.ok(await page.evaluate(()=>drill.item.answer.some(r=>r[1]>1)));
 const enter=async()=>{
   const values=await page.evaluate(()=>drill.item.answer.map(r=>String(ratstr(r))));
   for(let i=0;i<values.length;i++){
     await page.locator('.drill-field').nth(i).click();
     for(const ch of values[i])await page.locator('.drill-keys').getByRole('button',{name:ch==='-'?'−':ch==='/'?'分数':ch,exact:true}).click();
   }
   await page.getByRole('button',{name:'決定',exact:true}).click();
 };
 await enter();
 assert.equal(await page.evaluate(()=>drill.combo),1);
 assert.ok(await page.locator('.drill-field .frac').count()>0);
 await page.getByRole('button',{name:/次の問題/}).click();
 await enter();assert.equal(await page.evaluate(()=>drill.combo),2);
 await page.getByRole('button',{name:/次の問題/}).click();
 await page.evaluate(()=>{drill.values=drill.item.answer.map(r=>String(ratstr(r)));drill.values[0]=String(ratstr(add(drill.item.answer[0],R(1))));drillRender()});
 await page.getByRole('button',{name:'決定',exact:true}).click();
 assert.equal(await page.evaluate(()=>drill.combo),0);
 assert.equal(await page.evaluate(()=>drill.solved),false);
 assert.ok(await page.locator('.drill-error').count());
 await page.evaluate(()=>{drillSetup();drillScope=[7,8];drillBegin()});
 for(let i=0;i<2;i++){
   assert.ok([7,8].includes(await page.evaluate(()=>drill.item.k)));
   await enter();assert.equal(await page.evaluate(()=>drill.solved),true);
   await page.getByRole('button',{name:/次の問題/}).click();
 }
 await page.locator('#tcSettingsLabel').click();
 await page.getByRole('button',{name:'English',exact:true}).click();
 await page.getByRole('heading',{name:'Find all variable values'}).waitFor();
 await page.getByRole('button',{name:'简体中文'}).click();
 await page.getByRole('heading',{name:'求所有未知数的值'}).waitFor();
 await page.getByRole('button',{name:'日本語'}).click();
 await page.locator('#tcSettingsLabel').click();
 for(const [width,height] of [[390,844],[1366,768]]){
   await page.setViewportSize({width,height});
   for(const scope of [[1],[5],[7],[8]]){
     await page.evaluate(s=>{drillSetup();drillScope=s;drillBegin()},scope);
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'drill overflow '+width+'/'+scope);
   }
 }
 await page.evaluate(()=>showHome());


 // Display order differs from stable internal record IDs.
 await page.setViewportSize({width:1366,height:768});
 await page.evaluate(()=>{showHome();stageWins[6]=11;stageWins[9]=9;stageWins[7]=4;stageWins[8]=2;showHome()});
 assert.deepEqual(await page.locator('.mission-card').evaluateAll(es=>es.map(e=>Number(e.dataset.stageId))),[0,1,2,3,4,5,9,7,8]);
 assert.deepEqual(await page.locator('.mission-no').allTextContents(),Array.from({length:9},(_,i)=>'STAGE 0'+i));
 assert.match(await page.locator('[data-stage-id="9"]').innerText(),/クリア 9問/);
 assert.match(await page.locator('[data-stage-id="7"]').innerText(),/クリア 4問/);
 assert.match(await page.locator('[data-stage-id="8"]').innerText(),/クリア 2問/);
 assert.equal(await page.locator('[data-stage-id="6"]').count(),0,'mixed practice moved to independent entry');
 assert.equal(await page.evaluate(()=>stageWins[6]),11,'old internal ID record is preserved');
 assert.equal(await page.getByRole('button',{name:/ランダム演習・コンボ/}).count(),1);
 const compact=await page.locator('.mission-extras').boundingBox();
 assert.ok(compact.y+compact.height<=768,'home controls below fold '+JSON.stringify(compact));
 for(const [id,num] of [[9,'06'],[7,'07'],[8,'08']]){
   await page.locator('[data-stage-id="'+id+'"]').click();
   assert.match(await page.locator('#nav').innerText(),new RegExp('STAGE '+num));
   await page.evaluate(()=>showHome());
 }
 await page.getByRole('button',{name:/ランダム演習・コンボ/}).click();
 assert.equal(await page.locator('.drill-scopes button').count(),8);
 assert.deepEqual(await page.locator('.drill-scopes small').allTextContents(),['STAGE 01','STAGE 02','STAGE 03','STAGE 04','STAGE 05','STAGE 06','STAGE 07','STAGE 08']);

 // Inclusive presets use displayed stage numbers, not stable internal IDs.
 for(const n of [1,3,5,6,7,8]){
   await page.locator('[data-through="'+n+'"]').click();
   assert.equal(await page.locator('.drill-scopes button[aria-pressed=true]').count(),n);
   assert.equal(await page.locator('[data-through="'+n+'"]').getAttribute('aria-pressed'),'true');
   assert.deepEqual(await page.evaluate(()=>drillScope.map(stageNum)),Array.from({length:n},(_,i)=>'0'+(i+1)));
 }
 await page.locator('[data-through="3"]').click();
 await page.locator('.drill-scopes button').nth(1).click();
 assert.deepEqual(await page.evaluate(()=>drillScope),[1,3]);
 assert.equal(await page.locator('.drill-range-buttons button[aria-pressed=true]').count(),0);
 await page.locator('[data-through="5"]').click();
 await page.getByRole('button',{name:/演習スタート/}).click();
 assert.deepEqual(await page.evaluate(()=>drill.scope),[1,2,3,4,5]);
 assert.ok(await page.evaluate(()=>drill.scope.includes(drill.item.k)));
 await page.getByRole('button',{name:'出題範囲を変更'}).click();
 assert.equal(await page.locator('[data-through="5"]').getAttribute('aria-pressed'),'true');
 await page.evaluate(()=>showHome());
 await page.setViewportSize({width:390,height:844});
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'mobile home overflow');
 await page.setViewportSize({width:1366,height:768});

 // Brace height must track the complete equation group, not its original aspect ratio.
 for(const width of [390,1366]){
   await page.setViewportSize({width,height:768});
   await page.evaluate(()=>start(8));
   const metrics=await page.locator('.asystem').first().evaluate(el=>{
     const b=el.querySelector('.system-brace').getBoundingClientRect(),l=el.querySelector('.asyslines').getBoundingClientRect();
     const rs=[...el.querySelectorAll('.asysrow')].map(r=>r.getBoundingClientRect());
     return {n:rs.length,height:b.height,lines:l.height,top:b.top,first:rs[0].top,bottom:b.bottom,last:rs.at(-1).bottom};
   });
   assert.equal(metrics.n,3);assert.ok(Math.abs(metrics.height-metrics.lines)<2,JSON.stringify(metrics));assert.ok(metrics.top<=metrics.first+1&&metrics.bottom>=metrics.last-1,JSON.stringify(metrics));
   await page.evaluate(()=>start(1));
   const pair=await page.locator('.system.braced').first().evaluate(el=>({b:el.querySelector('.system-brace').getBoundingClientRect().height,e:el.querySelector('.system-equations').getBoundingClientRect().height}));
   assert.ok(Math.abs(pair.b-pair.e)<2,JSON.stringify(pair));
   await page.evaluate(()=>{drillSetup();drillScope=[8];drillBegin()});
   assert.equal(await page.locator('.asysrow').count(),3);
   const drillBrace=await page.locator('.asystem').evaluate(el=>({b:el.querySelector('.system-brace').getBoundingClientRect().height,e:el.querySelector('.asyslines').getBoundingClientRect().height}));
   assert.ok(Math.abs(drillBrace.b-drillBrace.e)<2,JSON.stringify(drillBrace));
   await page.evaluate(()=>showHome());
   assert.equal(await page.locator('.mission-desc').count(),0);
   assert.equal(await page.locator('.mission-stars').count(),0);
   assert.equal(await page.locator('.mission-card').count(),9);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 }
 await page.setViewportSize({width:1366,height:768});

 for(const width of [390,1366]){
   await page.setViewportSize({width,height:768});
   await page.evaluate(()=>showHome());
   assert.equal((await page.locator('[data-stage-id="3"] .mission-symbol').textContent()).replace(/\s/g,''),'y=2x+1');
   assert.equal(await page.locator('[data-stage-id="8"] .mission-symbol').textContent(),'x, y, z');
   if(process.env.QA_ARTIFACTS){await (await import('node:fs/promises')).mkdir(process.env.QA_ARTIFACTS,{recursive:true});await page.screenshot({path:process.env.QA_ARTIFACTS+'/twin-home-'+width+'.png',fullPage:true});}
   assert.ok(await page.locator('.mission-card-top').evaluateAll(els=>els.every(e=>{const a=e.querySelector('.mission-no').getBoundingClientRect(),b=e.querySelector('.mission-symbol').getBoundingClientRect();return (a.right<=b.left+1||a.bottom<=b.top+1)&&b.right<=e.closest('.mission-card').getBoundingClientRect().right+1&&b.left>=e.closest('.mission-card').getBoundingClientRect().left-1})), 'icon overlap at '+width);
 }
 assert.deepEqual(errors,[]);
 await page.evaluate(()=>{
  tcRecords={};phase='guided';usedHint=true;
  for(const k of stageOrder.slice(1))for(let j=0;j<5;j++){tcAttempt(k);tcAward(k,1)}
 });
 await page.waitForFunction(()=>tcRecords[1].diploma?.code&&stageOrder.slice(1).every(k=>tcRecords[k].proofs.silver.code));
 const before=await page.evaluate(()=>JSON.stringify([tcRecords[1].diploma,tcRecords[1].proofs.silver]));
 await page.evaluate(()=>{usedHint=false;for(let j=0;j<6;j++){tcAttempt(1);tcAward(1,0)}});
 await page.waitForFunction(()=>tcRecords[1].proofs.gold.code);
 await page.reload();
 assert.equal(await page.evaluate(()=>JSON.stringify([tcRecords[1].diploma,tcRecords[1].proofs.silver])),before);
 for(const [i,g,l] of [[1,'silver','ja'],[1,'gold','en'],[0,null,'zh']]){
  await page.evaluate(([k,lang])=>{tcSetLang(lang);tcCertificate(k)},[i,l]);
  if(g)await page.locator('#tcCert select').selectOption(g);
  await page.locator('#tcName').fill('長い名前の確認用テスト'.repeat(3));
  await page.waitForFunction(()=>document.querySelector('#tcCert img')?.naturalWidth===2400&&!document.querySelector('#tcCert .primary').disabled);
  const dl=page.waitForEvent('download');await page.locator('#tcCert .primary').click();
  await (await dl).saveAs('qa-appearance/cert-'+l+'.png');
 }
 assert.equal(await page.evaluate(()=>Object.values(localStorage).some(x=>x.includes('長い名前'))),false);
 assert.equal(await page.evaluate(async()=>{tcRecords[1].diploma.data.at++;try{await tcProof.draw(0,null,'');return false}catch{return true}}),true);
 assert.deepEqual(errors,[]);
 console.log('Browser smoke test passed');
}finally{clearTimeout(deadline);await browser.close()}
