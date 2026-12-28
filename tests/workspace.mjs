import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';

const browser = await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||undefined});
const url = pathToFileURL(resolve('index.html')).href;
try {
  const page = await browser.newPage({hasTouch:true,viewport:{width:375,height:667}});
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
    let seed=834255;
    Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  });
  const go = async suffix=>{
    await page.goto(url+suffix);
    await page.evaluate(()=>document.fonts.ready);
  };
  const tap = selector=>page.locator(selector).first().tap();
  const visible = async selector=>{
    const b=await page.locator(selector).first().boundingBox();
    const {width,height}=page.viewportSize();
    assert.ok(b && b.x>=-1 && b.y>=-1 && b.y+b.height<=height+1 && b.x+b.width<=width+1, selector+' '+JSON.stringify(b)+' at '+width);
  };
  await go('?stage=06');
  assert.equal(await page.evaluate(()=>stage),9);
  await go('?stage=99');
  assert.equal(await page.locator('.mission-card').count(),9);
  await go('?stage=3');
  await tap('#source');
  await tap('#focusMenu');
  await tap('#focusClose');
  await tap('.subdisplay .target');
  assert.equal(await page.evaluate(()=>phase),'subExpand');
  await tap('#focusMenu');
  await page.locator('#focusLinks button').filter({hasText:'加減法'}).tap();
  assert.equal(await page.evaluate(()=>stage),1);
  assert.ok(await page.locator('.tc-match').count()>=2);
  await tap('.scalechoices button');
  await tap('#factorDialog .factorgrid button');
  await tap('.v2-history summary');
  assert.ok(await page.locator('.history').isVisible());
  await tap('.v2-history summary');
  await tap('.tc-fold');
  assert.ok(!await page.locator('.system.braced').isVisible());
  await tap('.tc-fold');
  await page.setViewportSize({width:390,height:759});
  await page.evaluate(()=>{
    for(let i=0;i<10;i++){
      start(1);
      const a=rows[0][0],b=rows[1][0];
      v2HistoryOpen=true;
      quickScale(0,b);quickScale(1,a);combine(-1);
      if(document.querySelector('.tc-direct')) break;
    }
  });
  await visible('.tb-open');
  await visible('.tc-direct .keypad .primary');
  assert.equal(await page.locator('.v2-history[open]').count(),0);
  assert.equal(await page.locator('.tc-balance').count(),0);
  await tap('.tb-open');
  const input=page.locator('.tc-balance:visible');
  const seven='[data-tc-key="7"]';
  await input.waitFor();
  await visible(seven);
  await tap('[data-tc-op="divide"]');
  await tap(seven);
  assert.equal(await input.getAttribute('data-raw'),'7');
  await tap('#focusHeader');
  assert.ok(await page.locator('#focusAppHeader').isHidden());
  await tap('#focusMenu');
  await page.keyboard.press('Escape');
  await tap('#focusHeader');
  assert.equal(await input.getAttribute('data-raw'),'7');
  await page.setViewportSize({width:844,height:390});
  await page.waitForFunction(()=>{
    const work=document.querySelector('.tc-workings')?.getBoundingClientRect();
    const key=document.querySelector('[data-tc-key="7"]')?.getBoundingClientRect();
    return work&&key&&work.right<=key.left+1;
  });
  await visible(seven);
  await visible('.tc-execute');
  await page.setViewportSize({width:390,height:844});
  await page.waitForSelector('.tc-balance .tc-workings');
  assert.equal(await input.getAttribute('data-raw'),'7');
  for (const [width,height] of [[375,667],[390,844],[768,1024],[1366,768]]) {
    await page.setViewportSize({width,height});
    for(const id of [0,1,2,3,4,5,9,7,8]){
      await page.evaluate(i=>start(i),id);
      await visible('#focusHeader');
      await visible('#focusMenu');
      await visible('.panel:first-child');
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    }
    await page.evaluate(()=>{aVariable(0);aChoosePair(0)});
    assert.equal(await page.locator('.astackrow').count(),2);
    for (const k of [1,5,7,8]) {
      await page.evaluate(i=>{showHome();drillSetup();drillScope=[i];drillBegin()},k);
      await visible('.drill-keys');
      await tap('#focusMenu');
      await tap('#focusClose');
    }
    await page.evaluate(()=>{showHome();rapidStart();rapidBegin()});
    await visible('.rapid-keys');
    await tap('#focusMenu');
    await page.locator('#focusLinks button').filter({hasText:'出題範囲を変更'}).tap();
    assert.ok(!await page.locator('.drill-grid').count());
  }
  for(const lang of ['en','zh','ja']){
    await page.evaluate(l=>{showHome();tcSetLang(l);tcSetAppearance('dark');start(2)},lang);
    await tap('#focusMenu');
    assert.equal(await page.locator('#focusLinks button[aria-current]').count(),1);
    await tap('#focusClose');
  }
  await tap('#focusHeader');
  await go('?teacher=1');
  assert.ok(await page.locator('#focusAppHeader').isVisible());
  assert.deepEqual(errors,[]);
  console.log('TWIN workspace passed');
} finally {await browser.close()}
