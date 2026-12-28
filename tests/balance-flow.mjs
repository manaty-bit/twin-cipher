// Run with node tests/balance-flow.mjs. CHROME_BIN may point at a local Chromium.
// Only the initial fixtures are injected. All subsequent decisions go through
// actual controls, including sign, fraction, substitution and advanced steps.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';

const browser = await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||undefined});
const page = await browser.newPage({hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce'});
page.setDefaultTimeout(5000);
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
const el=selector=>page.locator(selector);
const tap=selector=>el(selector).first().click();
const action=code=>tap('button[onclick="'+code+'"]:visible');
const board=el('.tc-balance:visible');
const state=()=>page.evaluate(()=>ADV?ADV.step:phase);
const check=async expected=>assert.equal(await state(),expected);
// These fixtures use only integers and half-integers, all exact as Numbers.
function frac(x){
  assert.ok(Number.isSafeInteger(2*x),'unsupported fixture value '+x);
  return Number.isInteger(x)?String(x):String(2*x)+'/2';
}
const key=ch=>tap('[data-tc-key="'+(ch==='-'?'±':ch)+'"]:visible');
const choose=op=>tap('[data-tc-op="'+op+'"]:visible');
const execute=()=>tap('.tc-execute:visible');
const done=()=>tap('.tc-keep:visible');
const wins=()=>page.evaluate(()=>completed);
const report=async()=>page.evaluate(()=>({phase,step:ADV?.step,feedback,body:document.querySelector('#app')?.innerText.slice(-350)}));
let before,caseName,seen=0,useHints=false;

async function begin(s,name,solution,rows){
  caseName=name;
  before=await wins();
  // Check fixture consistency independently from the lesson answer fields.
  if(s===7){
    const totals=rows.map(([a,b,,c])=>a*solution[0]+b*solution[1]+c);
    assert.equal(new Set(totals).size,1);
  }else for(const row of rows)assert.equal(row.slice(0,-1).reduce((n,a,i)=>n+a*solution[i],0),row.at(-1));
  await page.evaluate(({s,solution,q,given})=>{
    start(s);
    if(s===7){
      const list=apairs.map(([i,j])=>[q[i][0]-q[j][0],q[i][1]-q[j][1],0,q[j][3]-q[i][3]]);
      Object.assign(ADV,{solution:[...solution,0],ex:q,rs:list,orig:list});aRender();
    }else if(s===8){
      Object.assign(ADV,{solution,orig:q});aRender();
    }else{
      P={level:s,x:given[0],y:given[1],q};rows=q.map(r=>r.slice());
      if(s===4){
        P.coefficientForm='decimal';P.coefficientFactor=10;phase='coefficientNormalize';
      }else if(s===9){
        P.ratio={rows:q,ratios:[{a:2,b:3,u:0,v:0},null]};
        P.ratioDone=[];ratioOptions();
      }
      render();
    }
  },{s,solution,q:rows,given:solution.map(frac)});
}
async function finish(answer){
  await check('done');
  assert.equal(await wins(),before+1,caseName+' must record exactly one clear');
  assert.equal(await board.count(),0);
  assert.equal(await page.evaluate(()=>tcRecords[stage].masteryStreak===0),useHints,'hinted work must not earn an unassisted streak');
  if(await page.evaluate(()=>!!ADV)){
    assert.deepEqual(await page.evaluate(()=>Object.values(ADV.known)),answer);
  }else{
    const displayed=await el('.final-system').first().evaluate(n=>{
      const clone=n.cloneNode(true);
      clone.querySelectorAll('.frac').forEach(f=>f.replaceWith(f.firstChild.textContent+'/'+f.lastElementChild.textContent));
      return clone.textContent.replace(/[\s]/g,'').replaceAll('−','-');
    });
    answer.forEach((x,j)=>assert.ok(displayed.includes('xy'[j]+'='+frac(x)),displayed));
  }
  assert.deepEqual(errors,[]);
  console.log('PASS',caseName);
}

async function expectBoard(v,a,b,c,r=0){
  await board.waitFor();
  assert.equal(await board.count(),1);
  await page.waitForFunction(([v,...expected])=>{
    const d=document.querySelector('.tc-balance')?.dataset;
    if(!d||d.var!==v)return false;
    return [d.a,d.b,d.c,d.r].every((raw,i)=>{
      const [x,y=1]=String(raw).replaceAll('−','-').split('/');
      return Number(x)===expected[i]*y;
    });
  },[v,a,b,c,r]);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'horizontal overflow in '+caseName);
  if(a!==1||b!==0||r!==0)assert.equal(await el('.tc-keep:visible:enabled').count(),0,'unfinished equation cannot be kept');
}
async function apply(op,value){
  await choose(op);
  for(const ch of frac(value))await key(ch);
  await execute();
}
async function solve(v,a,b,c,options={}){
  const direct=el('.tc-direct:visible');
  await direct.waitFor();
  assert.equal(await board.count(),0);
  assert.equal(await direct.getAttribute('data-var'),v);
  assert.equal(await direct.locator('input').inputValue(),'');
  const target=(c-b)/a;
  seen++;
  if(!useHints){
    assert.equal(await page.evaluate(()=>Boolean(phase==='advanced'?ADV.hinted:usedHint)),false);
    await page.keyboard.type(frac(target));
    assert.equal(await direct.locator('input').inputValue(),frac(target));
    await page.keyboard.press('Enter');
    return;
  }
  const checks=()=>page.evaluate(()=>tcChecks);
  const beforeHint=await checks();
  const draft=options.zero?'-1/':'';
  if(options.zero){
    for(const name of ['−','1','分数','決定'])await direct.getByRole('button',{name,exact:true}).click();
    assert.equal(await checks(),beforeHint,'incomplete fraction is not an attempt');
    assert.ok(await direct.locator('.tb-retry').textContent());
  }
  await tap('.tb-open');
  assert.ok(await page.evaluate(()=>phase==='advanced'?ADV.hinted:usedHint));
  await expectBoard(v,a,b,c);
  if(options.zero){
    await choose('divide');await key('0');
    await tap('.tc-balance [data-action="close"]');
    assert.equal(await direct.locator('input').inputValue(),draft);
    await tap('.tb-open');
    assert.equal(await board.getAttribute('data-raw'),'0');
    if(await el('.tc-execute:visible:enabled').count())await execute();
    await expectBoard(v,a,b,c);
    if(await el('[data-tc-key="C"]:visible').count())await key('C');
  }
  if(options.detour){
    await choose('add');await key(v);await execute();
    await expectBoard(v,a+1,b,c,1);
    await tap('.tc-balance [data-action="undo"]');
    await expectBoard(v,a,b,c);
    await choose('multiply');await key('1');await key('/');await key('0');
    assert.ok(await el('.tc-execute:visible').isDisabled(),'zero denominator');
    await key('C');
    await apply('add',.5);b+=.5;c+=.5;
    await expectBoard(v,a,b,c);
    await apply('multiply',2);a*=2;b*=2;c*=2;
    await expectBoard(v,a,b,c);
  }
  if(b!==0){
    await apply(b>0?'subtract':'add',Math.abs(b));c-=b;b=0;
    await expectBoard(v,a,b,c);
  }
  if(a!==1){
    if(options.reciprocal)await apply('multiply',1/a);
    else await apply('divide',a);
    await expectBoard(v,1,0,target);
  }
  await done();
  assert.equal(await board.count(),0);
  assert.equal(await direct.locator('input').inputValue(),draft,'no hint autofill');
  assert.equal(await checks(),beforeHint,'hint must not submit an answer');
  if(options.zero){
    await direct.getByRole('button',{name:'C',exact:true}).click();
    await input(target+1);
    assert.equal(await direct.locator('input').inputValue(),String(target+1));
    assert.ok(await direct.locator('.tb-retry').textContent());
    await direct.getByRole('button',{name:'C',exact:true}).click();
  }
  await input(target);
}
async function input(value){
  const keypad=el('.keypad:visible');
  const press=key=>keypad.getByRole('button',{name:key,exact:true}).click();
  for(const ch of frac(value))await press(ch==='-'?'−':ch==='/'?'分数':ch);
  await press('決定');
}

async function substitute(i,v,a,b,c){
  await action('chooseEquation('+i+')');
  await solve(v,a,b,c);
}
async function advancedSub(i,third,v,a,products,c){
  await action('aChooseSub('+i+','+third+')');
  await solve(v,a,products.reduce((n,x)=>n+x,0),c);
}
async function normalize(){
  await action('aABC(0)');
  for(let i=0;i<2;i++){
    const pick=await page.evaluate(()=>ADV.normopts.findIndex(row=>row.join()===ADV.rs[ADV.chosen[ADV.normalizeIndex]].join()));
    assert.notEqual(pick,-1);await action('aNormalize('+pick+')');
  }
}
async function scenarios(){
  seen=0;
  await page.setViewportSize({width:390,height:759});
  await begin(1,'addition, fractional detour, zero divisor',[2,3],[[1,2,8],[-1,1,1]]);
  await action('combine(1)');
  await solve('y',3,0,9,{zero:true,detour:true});
  await substitute(0,'x',1,6,8);
  await finish([2,3]);

  await begin(1,'negative coefficient and negative result',[2,-6],[[2,-1,10],[5,-1,16]]);
  await action('combine(-1)');
  await solve('x',-3,0,-6);
  await substitute(0,'y',-1,4,10);
  await finish([2,-6]);

  await begin(1,'zero right side',[5,0],[[-1,2,-5],[1,2,5]]);
  await action('combine(1)');
  await solve('y',4,0,0);
  await substitute(0,'x',-1,0,-5);
  await finish([5,0]);

  await begin(5,'fractional solution, reciprocal operation',[.5,.5],[[3,1,2],[1,1,1]]);
  await action('combine(-1)');
  await solve('x',2,0,1,{reciprocal:true});
  await substitute(0,'y',1,1.5,2);
  await finish([.5,.5]);

  await begin(1,'unit coefficient',[1,3],[[1,2,7],[1,1,4]]);
  await action('combine(-1)');
  await solve('y',1,0,3);
  await substitute(0,'x',1,6,7);
  await finish([1,3]);

  for(const i of [1,0]){
    await begin(3,'substitution into equation '+(i+1)+' after expansion and collection',[2,5],[[-2,1,1],[3,1,11]]);
    await tap('#source');await tap('.subdisplay .target');
    await action('subExpandPick('+(await page.evaluate(()=>subWork.opts.findIndex(([p,q])=>p===2&&q===1)))+')');
    await action('subCollectPick('+(await page.evaluate(()=>subWork.collected.findIndex(r=>r.join()==='5,0,10')))+')');
    await solve('x',5,0,10);
    if(i===1)await substitute(1,'y',1,6,11);
    else await substitute(0,'y',1,0,5);
    await finish([2,5]);
  }

  await begin(2,'scale a row, reverse subtraction',[2,-1],[[2,-1,5],[1,3,-1]]);
  await action('openFactor(1)');await action('applyFactor(1,2)');
  await action('combine(-1,true)');
  await solve('y',7,0,-7);
  await substitute(0,'x',2,1,5);
  await finish([2,-1]);

  await begin(4,'normalize decimal coefficients',[-2,1],[[3,-2,-8],[3,1,-5]]);
  await action('coefficientNormalizePick(10)');
  await action('combine(-1)');
  await solve('y',-3,0,-3);
  await substitute(0,'x',3,-2,-8);
  await finish([-2,1]);

  await begin(9,'convert ratio, then eliminate y',[2,3],[[3,-2,0],[1,1,5]]);
  await action('ratioPick('+(await page.evaluate(()=>P.ratioOpts.findIndex(r=>r.join()==='3,-2,0')))+')');
  await action("mixedMethod('eliminate')");
  await action('openFactor(1)');await action('applyFactor(1,2)');
  await action('combine(1)');
  await solve('x',5,0,10);
  await substitute(0,'y',-2,6,0);
  await finish([2,3]);

  await begin(7,'A=B=C, two standard equations',[2,3],[[1,1,0,-1],[-1,2,0,0],[0,3,0,-5]]);
  await normalize();
  await action('aCombine(-1)');
  await solve('x',3,0,6);
  await advancedSub(0,false,'y',-1,[4],1);
  await finish([2,3]);

  await begin(7,'A=B=C, one relation has no y',[2,3],[[3,1,0,-5],[1,1,0,-1],[0,3,0,-5]]);
  await normalize();
  await solve('x',2,0,4);
  await solve('y',-2,2,-4);
  await finish([2,3]);

  await page.setViewportSize({width:1366,height:768});
  await begin(8,'three unknowns, eliminate x twice',[2,1,4],[[1,2,-1,0],[1,-1,2,9],[1,1,1,7]]);
  await action('aVariable(0)');
  for(const i of [0,1]){
    await action('aChoosePair('+i+')');await action('aCombine(-1)');await action('aKeep()');
  }
  await action('aFactor(1)');await action('aScale(1,3)');await action('aCombine(1)');
  await solve('y',-3,0,-3);
  await advancedSub(0,false,'z',-3,[3],-9);
  await advancedSub(0,true,'x',1,[2,-4],0);
  await finish([2,1,4]);

  await begin(8,'three unknowns, two variables cancel at once',[2,1,3],[[1,1,1,6],[3,1,1,10],[1,-2,1,3]]);
  await action('aVariable(1)');await action('aChoosePair(0)');await action('aCombine(-1)');
  await solve('x',-2,0,-4);
  for(const rhs of [4,1]){await check('knownReduce');await input(rhs)}
  await action('aCombine(-1)');
  await solve('y',3,0,3);
  await advancedSub(0,false,'z',1,[1],4);
  await finish([2,1,3]);
  console.log('PASS',seen,'one-variable equations',useHints?'with hints':'without hints');
}
try{
  await page.addInitScript(()=>{let seed=20261229;Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)});
  await page.goto(new URL('../index.html',import.meta.url).href);
  await page.evaluate(()=>document.fonts.ready);
  await scenarios();
  useHints=true;
  await scenarios();
}catch(e){
  console.error('FAIL',caseName,await report(),errors);
  throw e;
}finally{
  await browser.close();
}
