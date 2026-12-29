import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';

const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||undefined});
try {
  const errors=[];
  const page=await browser.newPage({hasTouch:true,reducedMotion:'reduce'});
  page.setDefaultTimeout(5000);
  page.on('pageerror',e=>errors.push(e.message));
  const url=pathToFileURL(resolve('index.html')).href;
  let count=0;
  for (const [width,height] of [[320,568],[375,667],[390,759],[844,390],[768,1024],[1366,768]]) {
    await page.setViewportSize({width,height});
    await page.goto(url+'?example=substitute');
    await page.addScriptTag({path:resolve('tests/trial.js')});
    for (const lang of ['ja','en','zh']) for(const mode of ['simple','fun']){
      await page.evaluate(([l,m])=>{tcSetMode(m);tcSetLang(l);tcSetAppearance(m==='fun'?'dark':'light')},[lang,mode]);
      await page.evaluate(()=>document.fonts.ready);
      const data=await page.evaluate(()=>{
        const q=s=>document.querySelector(s);
        const box=s=>q(s).getBoundingClientRect();
        const style=s=>getComputedStyle(q(s));
        const size=s=>Math.round(parseFloat(style(s).fontSize)*100)/100;
        const gap=(a,b)=>Math.abs(box(a).left-box(b).left);
        const source=q('#source');
        const variables=Array.from(document.querySelectorAll('.grid .y'));
        // Empty inline-blocks have their bottom edges at the alphabetic baseline.
        const dot=()=>{const el=document.createElement('span');el.style.cssText='display:inline-block;width:0;height:0;vertical-align:baseline';return el};
        const lhs=dot(),rhs=dot();
        q('button.target').before(lhs);
        q('button.target .y').after(rhs);
        const baseline=Math.abs(lhs.getBoundingClientRect().bottom-rhs.getBoundingClientRect().bottom);
        lhs.remove();rhs.remove();
        return {
          baseline, type:variables.length>=6&&variables.every(el=>{const s=getComputedStyle(el);return s.fontFamily.startsWith('TwinCM')&&s.fontStyle==='italic'}),
          size:size('.target .y')===size('.subdisplay'), equals:gap('.subeqeq','.system-equations .eq:nth-child(2)>span:nth-child(2)'),
          numbers:gap('.eq:first-child small','.eq:nth-child(2) small'),
          flows:style('.panel>.feedback').display==='block'&&style('.panel>.feedback .y').display==='inline',
          clear:!q('.missionbanner,.bot,.robot,.tc-balance,math.ml-inline .y')&&!/暗号パズル|宇宙人|ひみつ/.test(document.body.innerText),
          fit:document.documentElement.scrollWidth<=innerWidth+1&&['.system','.subdisplay','#source'].every(s=>q(s).scrollWidth<=q(s).clientWidth+1),
          hit:box('button.target').width>=44&&box('button.target').height>=44&&source.getBoundingClientRect().height>=44,
          hint:tcLang!=='ja'||innerWidth>390||box('.tc-advice button').bottom<=innerHeight+1
        };
      });
      const at=JSON.stringify({width,lang,mode,...data});
      for (const [k,v] of Object.entries(data))assert.ok(typeof v==='number'?v<=1:v,k+' '+at);
      count++;
    }
    await page.locator('#source').tap();
    assert.equal(await page.locator('#source').getAttribute('aria-pressed'),'true');
    await page.locator('button.target').tap();
    assert.equal(await page.evaluate(()=>phase),'subExpand');
  }
  assert.deepEqual(errors,[]);
  console.log('Substitution layout passed',count,'cases');
}finally{await browser.close()}
