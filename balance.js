// One-variable workbench shared by elimination and back-substitution.
// Each side is a pair of rational numbers, representing a*v + b.
window.TwinBalance = (() => {
  'use strict';
  const t = (ja,en,zh) => tcT(ja,en,zh);
  const ops = ['add','subtract','multiply','divide'];
  const signs = ['＋','−','×','÷'];
  const zero = R(0), unit = R(1);
  const fmt = r => valhtml(ratstr(r));
  const variable = v => '<i class="'+v+'">'+v+'</i>';
  const scalar = r => r[0] < 0 ? '('+fmt(r)+')' : fmt(r);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const first = q => equal(q[0],unit) && !q[1][0] && !q[2][0];
  const solved = q => first(q) || first(q.slice(2).concat(q.slice(0,2)));
  const solution = q => divR(add(q[3],neg(q[1])),add(q[0],neg(q[2])));
  function side(a,b,v){
    if(!a[0]) return fmt(b);
    return (a[0]<0?'−':'')+(equal(absR(a),unit)?'':fmt(absR(a)))+variable(v)+(b[0]?signedR(b):'');
  }
  function opText(op,term){
    return [
      t('両辺に '+term+' をたす','Add '+term+' to both sides','两边都加 '+term),
      t('両辺から '+term+' をひく','Subtract '+term+' from both sides','两边都减 '+term),
      t('両辺に '+term+' をかける','Multiply both sides by '+term,'两边都乘以 '+term),
      t('両辺を '+term+' でわる','Divide both sides by '+term,'两边都除以 '+term)
    ][op];
  }
  function operation(q,op,n,letter){
    if(op>1) return q.map(x => op===2 ? mul(x,n) : divR(x,n));
    return q.map((x,i) => i%2===Number(!letter) ? add(x,op ? neg(n) : n) : x);
  }
  function term(n,letter){
    if(!letter) return scalar(n);
    const text=side(n,zero,letter);
    return n[0]<0?'('+text+')':text;
  }
  function line(q,v,mark='',op=0){
    const parts=[0,2].map(i=>{
      let part=side(q[i],q[i+1],v);
      if(mark && op>1 && q[i][0] && q[i+1][0]) part='('+part+')';
      return '<span>'+part+(mark?'<b class="tb-mark">'+mark+'</b>':'')+'</span>';
    });
    return parts.join('<span>=</span>');
  }
  function recordLine(q,v,next,op,n,letter){
    const operand=term(n,letter);
    const mark=signs[op]+' '+operand;
    return [opText(op,operand),'<span class="tb-lines">'+line(q,v,mark,op)+line(next,v)+'</span>'];
  }

  // The initial equation is derived from the selected row, never from a stored answer.
  function init(id,advanced,sub){
    let q,v,j,calculation='',known='',replacement='',result='';
    if(!sub){
      const row=advanced?id.r:id;
      j=advanced?ADV.solveVar:row[0]?0:1;
      v=avars[j];
      q=[R(row[j]),zero,zero,R(row[advanced?3:2])];
      if(advanced&&!id.direct) calculation=aStack(id.snap,row,id.sign);
      else if(!advanced&&lastCancel){
        const c=lastCancel;
        calculation=stackCalc(...c.rows,c.sign,row,c.rev,...c.labels);
      }
    }else if(!advanced){
      j=1-id.j;
      v=id.unknown;
      q=id.isolated ? [unit,zero,zero,id.rhs] : [R(id.a),id.product,zero,id.c];
      known=variable(id.known)+' = '+fmt(id.v);
      replacement=substitutedLine(id);
      result=productLine(id);
    }else{
      j=id.j;v=avars[j];
      const sum=id.prod.reduce((a,p)=>add(a,R(p.n)),zero);
      q=[R(id.r[j]),sum,zero,R(id.r[3])];
      if(id.prod.length){
        known=id.prod.map(p=>variable(avars[p.k])+' = '+num(ADV.known[p.k])).join('　');
        replacement=aSubLine(false);
        result=aSubLine(true);
      }
    }
    return {id,advanced,sub,q,v,j,calculation,known,replacement,result,initial:q,
      op:-1,raw:'',letter:false,steps:[],message:'',busy:false,open:false,draft:'',retry:false};
  }
  // A hint is a scratchpad. Only a manually entered value goes to the normal
  // answer handler, which owns the transition, checks and achievement records.
  function openHint(s){
    if(s.advanced)ADV.hinted=true;else usedHint=true;
    s.open=true;
    render();
  }
  function closeHint(s){
    s.open=false;
    render();
    document.querySelector('.tc-direct input')?.focus({preventScroll:true});
  }
  function submit(s,input,note){
    const answer=parse(input.value);
    if(!answer){
      note.textContent=/\/0+$/.test(input.value) ?
        t('分母は0にできません。','A denominator cannot be zero.','分母不能为0。') :
        t('値を入力してから決定しよう。','Enter a value before confirming.','请输入数值后再确认。');
      return;
    }
    s.retry=!equal(answer,solution(s.initial));
    if(!s.retry){
      const log=s.advanced?aaddlog:guideRecord;
      if(s.result)log(t('代入した部分を計算','Calculate the substituted terms','计算代入的项'),s.result);
      if(solved(s.q))for(const move of s.steps)log(...move.entry);
    }
    keyTap(input.id,'決定');
  }

  const labels=()=>[t('たす','Add','加'),t('ひく','Subtract','减'),t('かける','Multiply','乘'),t('わる','Divide','除')];
  const rawNumber=s=>s.letter&&['','-'].includes(s.raw)?R(s.raw==='-'?-1:1):parse(s.raw);
  const operand=s=>{
    const raw=s.raw;
    const printed=raw.includes('/') ? valhtml(raw.endsWith('/')?raw+'?':raw) : num(raw);
    return printed+(s.letter?variable(s.v):'');
  };
  function pushKey(s,key){
    const a=s.raw;
    s.message='';
    if(key==='C'){s.raw='';s.letter=false}
    else if(key==='⌫'){
      if(s.letter)s.letter=false;
      else s.raw=a.slice(0,-1);
    }else if(key==='±')s.raw=a.startsWith('-')?a.slice(1):'-'+a;
    else if(key===s.v){
      if(s.op===2||s.op===3)return;
      s.letter=!s.letter;
    }else if(key==='/'){
      if(/^-?\d+$/.test(a))s.raw+='/';
    }else if(key==='.'){
      if(!/[./]/.test(a))s.raw+=(/\d/.test(a)?'':'0')+'.';
    }else if(/^\d$/.test(key)&&a.split(/[./]/).at(-1).replace('-','').length<5)
      s.raw=/^-?0$/.test(a)?a.slice(0,-1)+key:a+key;
  }
  function hintFor(s){
    const [a,b,c]=s.q;
    if(c[0])return opText(c[0]>0?1:0,term(absR(c),s.v));
    if(b[0])return opText(b[0]>0?1:0,fmt(absR(b)));
    return opText(3,scalar(a));
  }
  function weight(n,v,splitLimit){
    if(!n[0])return [];
    const many=n[1]===1&&Math.abs(n[0])<=splitLimit;
    const size=many?Math.abs(n[0]):1;
    const label=v?side(many?R(Math.sign(n[0])):n,zero,v):fmt(many?R(Math.sign(n[0])):n);
    return Array(size).fill('<span class="tb-weight'+(v?' tb-unknown':'')+(n[0]<0?' tb-negative':'')+'">'+label+'</span>');
  }
  function pan(q,i,v){
    const x=weight(q[i],v,4);
    const all=x.concat(weight(q[i+1],null,8-x.length));
    const rows=all.length>4?[all.slice(0,-4),all.slice(-4)]:[all];
    return '<div class="pan">'+rows.map(row=>'<span class="pan-row">'+row.join('')+'</span>').join('')+'</div>';
  }
  function fit(root){
    for(const el of root.querySelectorAll('.tb-fit')){
      const target=el.firstElementChild;
      if(!target||!el.clientWidth)continue;
      target.style.removeProperty('font-size');
      const size=parseFloat(getComputedStyle(target).fontSize);
      if(target.scrollWidth>el.clientWidth-2)
        target.style.setProperty('font-size',Math.max(11,size*(el.clientWidth-2)/target.scrollWidth)+'px','important');
    }
    for(const tile of root.querySelectorAll('.tb-weight')){
      if(!tile.clientWidth)continue;
      tile.style.removeProperty('font-size');
      if(tile.scrollWidth>tile.clientWidth){
        const fs=parseFloat(getComputedStyle(tile).fontSize);
        tile.style.fontSize=(fs*(tile.clientWidth-3)/tile.scrollWidth)+'px';
      }
    }
  }
  const fitBox=(html,cls='')=>'<div class="tb-fit '+cls+'"><span>'+html+'</span></div>';
  function origin(s){
    // Show the actual term changing from the variable to its substituted value.
    const knownTerms=s.sub ? (s.advanced ? s.id.prod.map(p=>[avars[p.k],num(ADV.known[p.k])]) : [[s.id.known,fmt(s.id.v)]]) : [];
    let index=0;
    let replaced=s.replacement;
    for(const [v,n] of knownTerms){
      const token='('+n+')',pos=replaced.indexOf(token,index);
      if(pos<0)continue;
      const node='<span class="tb-target"><span class="tb-before">'+variable(v)+'</span><span class="tb-after">'+token+'</span></span>';
      replaced=replaced.slice(0,pos)+node+replaced.slice(pos+token.length);
      index=pos+node.length;
    }
    if(!s.open&&s.result){
      // Both renderers separate the sides with a spaced equality sign. Keep
      // the substituted and simplified rows in the same three grid columns.
      const rows=[replaced,s.result].map(html=>{
        const [lhs,rhs]=html.split(' = ');
        return '<span>'+lhs+'</span><span>=</span><span>'+rhs+'</span>';
      });
      replaced='<span class="tb-lines">'+rows.join('')+'</span>';
    }
    const given=s.known?'<div class="tb-substitute">'+fitBox(s.known,'tb-known')+
      '<div class="tb-replace">'+fitBox(replaced,'tb-replacement')+'</div></div>':'';
    return s.calculation||given;
  }
  function direct(root,s){
    const id=s.advanced?'advInput':s.sub?'guidedValue':'one';
    // Skip the earlier product-by-product questionnaire, but keep the
    // existing final-answer checker for each of the two solver families.
    if(s.sub){
      if(s.advanced)ADV.step='value';else setGuideStep('final');
    }
    const v=variable(s.v);
    const title=t(v+' の値を求めよう','Find the value of '+v,'求 '+v+' 的值');
    const given=origin(s);
    const equation=given?'':fitBox('<span class="tb-lines">'+line(s.initial,s.v)+'</span>','tb-current');
    const prompt='<div class="tb-question"><h2>'+title+'</h2><div class="tb-retry" role="status"></div>'+
      '<button type="button" class="tb-open">'+t('ヒント','Hint','提示')+'</button></div>';
    const field='<div class="answerrow"><label for="'+id+'">'+v+' = </label><input id="'+id+'" readonly inputmode="none" placeholder="?" aria-label="'+s.v+'"></div>';
    root.className='tc-direct';
    root.dataset.var=s.v;
    root.innerHTML=prompt+'<div class="tb-origin">'+given+'</div>'+equation+
      '<div class="tb-entry">'+field+keypad(id)+'</div>';
    const input=root.querySelector('input'),note=root.querySelector('.tb-retry');
    input.value=s.draft;
    if(s.retry)note.textContent=t('符号と計算をもう一度確かめよう。','Check your signs and calculation.','请再检查符号和计算。');
    for(const key of root.querySelectorAll('.keypad button'))key.dataset.answerKey=key.textContent;
    tcTree(root.querySelector('.keypad'));
    root.querySelector('.tb-open').onclick=()=>{s.draft=input.value;openHint(s)};
    root.querySelector('.keypad .primary').onclick=()=>submit(s,input,note);
    root.querySelector('.keypad').addEventListener('click',event=>{
      if(!event.target.closest('button:not(.primary)'))return;
      s.draft=input.value;s.retry=false;note.textContent='';
    });
    fit(root);
  }
  function setup(root,s){
    root.className='tc-balance';
    root.innerHTML='<div class="tc-workings"><div class="tb-origin">'+origin(s)+'</div>'+
      '<div class="tb-current"></div><div class="tb-scale" aria-hidden="true"></div></div>'+
      '<div class="tb-pad"><div class="tb-heading"><div class="tb-status" role="status" aria-live="polite"></div>'+
      '<button data-action="undo">'+t('1手戻す','Undo','撤销')+'</button><button data-action="hint">'+t('ヒント','Hint','提示')+'</button>'+
      '<button data-action="close">'+t('解答に戻る','Back to entry','返回作答')+'</button></div>'+
      '<div class="tb-ops">'+ops.map((o,i)=>'<button data-tc-op="'+o+'" aria-label="'+labels()[i]+'"></button>').join('')+'</div>'+
      '<div class="tb-keys">'+['7','8','9','±',s.v,'⌫','4','5','6','0','C','1','2','3','/','.'].map(k=>
        '<button data-tc-key="'+k+'"'+(k==='⌫'?' aria-label="'+t('1文字消す','Backspace','退格')+'"':'')+'>'+
        (k===s.v?variable(k):k==='/'?t('分数','Fraction','分数'):k)+'</button>').join('')+'</div>'+
      '<button class="tc-execute primary"></button><button class="tc-keep primary"></button></div>';
    root.onclick=e=>{
      const btn=e.target.closest('button');
      if(!btn||btn.disabled||s.busy)return;
      const d=btn.dataset;
      if(d.action==='close'||btn.classList.contains('tc-keep'))return closeHint(s);
      if(d.action==='undo'&&s.steps.length){
        s.q=s.steps.pop().from;resetKeys(s);
      }else if(d.action==='hint')s.message=hintFor(s);
      else if(d.tcOp){
        s.op=ops.indexOf(d.tcOp);
        if(s.op>1)s.letter=false;
        s.message='';
      }else if(d.tcKey)pushKey(s,d.tcKey);
      else if(btn.classList.contains('tc-execute'))return execute(root,s);
      draw(root,s);
    };
    draw(root,s);
  }
  function resetKeys(s){s.raw='';s.letter=false;s.op=-1;s.message=''}
  function draw(root,s){
    const el=sel=>root.querySelector(sel);
    const [a,b,c,d]=s.q.map(ratstr),done=solved(s.q);
    Object.assign(root.dataset,{var:s.v,a,b,r:c,c:d,raw:s.raw,done:String(done)});
    const n=rawNumber(s),op=s.op,raw=operand(s),letter=s.letter?s.v:null;
    const zeroDiv=/\/0+$/.test(s.raw);
    const can=!!n&&!!n[0]&&op!==-1;
    const input=raw?(s.raw.startsWith('-')?'('+raw+')':raw):'';
    const mark=op>=0&&input?signs[op]+' '+input:'';
    let desc=t('両辺に何をする？','What will you do to both sides?','等式两边做什么运算？');
    if(raw&&op===-1)desc=t('計算を選ぼう','Choose an operation','选择运算')+'　<span class="tb-num">'+raw+'</span>';
    if(s.message)desc=s.message;
    if(zeroDiv)desc=t('分母は0にできません','The denominator cannot be 0','分母不能为0');
    else if(n&&!n[0])desc=op>1?t('0以外の数を選ぼう','Choose a nonzero number','请选择非零数'):t('0では式が変わりません','Zero leaves the equation unchanged','加减0不会改变等式');
    if(done)desc=t('値が求まりました！','Value found!','已求出这个值！');
    el('.tb-status').innerHTML=desc;
    el('[data-action="hint"]').hidden=done;
    el('[data-action="close"]').hidden=done;
    el('[data-action="undo"]').disabled=!s.steps.length;
    // Keep the original aligned calculation in place while entering the first operation.
    const orig=el('.tb-origin');
    orig.hidden=!!s.steps.length||!orig.textContent.trim();
    const last=s.steps.at(-1);
    const current=el('.tb-current');
    if(mark)current.innerHTML=fitBox('<span class="tb-lines">'+(!orig.hidden&&s.calculation?'':line(s.q,s.v))+line(s.q,s.v,mark,op)+'</span>');
    else if(last)current.innerHTML=fitBox(last.entry[1]);
    else if(!s.calculation)current.innerHTML=fitBox('<span class="tb-lines">'+line(s.q,s.v)+'</span>');
    else current.replaceChildren();
    el('.tb-scale').innerHTML=pan(s.q,0,s.v)+pan(s.q,2,s.v)+'<div class="tb-beam"></div>';
    for(const [i,btn] of [...root.querySelectorAll('[data-tc-op]')].entries()){
      btn.setAttribute('aria-pressed',String(i===op));
      btn.innerHTML=op===i&&raw?fitBox(signs[i]+' '+input):'<span>'+signs[i]+'</span>'+labels()[i];
    }
    el('[data-tc-key="'+s.v+'"]').disabled=op>1;
    const run=el('.tc-execute');
    run.disabled=!can;
    run.innerHTML=can?fitBox(opText(op,'<span class="tb-num">'+term(n,letter)+'</span>')):
      op===-1?t('計算を選ぼう','Choose an operation','选择运算') : t('数を入力しよう','Enter a number','输入数字');
    el('.tc-keep').textContent=t('解答に戻って入力する','Go back and enter your answer','返回并填写答案');
    fit(root);
  }
  function execute(root,s){
    const n=rawNumber(s),op=s.op,letter=s.letter?s.v:null;
    if(!n||!n[0]||op<0||solved(s.q))return;
    const next=operation(s.q,op,n,letter);
    if(next.flat().some(x=>!Number.isSafeInteger(x)||Math.abs(x)>99999)){
      s.message=t('もう少し小さい数で試そう','Try a smaller number','试试小一点的数');
      return draw(root,s);
    }
    const entry=recordLine(s.q,s.v,next,op,n,letter);
    const finish=()=>{
      s.steps.push({from:s.q,entry});
      s.q=next;s.busy=false;
      root.removeAttribute('aria-busy');
      resetKeys(s);draw(root,s);
    };
    if(reducedMotion.matches)return finish();
    const pans=[...root.querySelectorAll('.pan')];
    const motion=s.q.every(r=>r[1]===1)&&window.BalanceMotion?.create({
      pans,before:s.q.map(r=>r[0]),operation:letter?(op?'remove':'addVariable'):ops[op],
      amount:n,language:tcLang,letter:s.v
    });
    s.busy=true;
    root.setAttribute('aria-busy','true');
    const caption=root.querySelector('.tb-status');
    const duration=motion?motion.duration:900;
    // For negative factors, large coefficients and fractions, apply the operation
    // to each whole side together, keeping every label exact.
    if(!motion){
      for(const p of pans)p.classList.add('tb-transform');
      caption.textContent=t('両辺を同じように計算します','Apply the same operation to both sides','两边进行相同的运算');
    }
    let previewed=false;
    const start=performance.now();
    function frame(now){
      if(!root.isConnected){if(motion)motion.destroy();return}
      const progress=Math.min(1,(now-start)/duration);
      if(motion)caption.textContent=motion.seek(progress);
      else if(!previewed&&progress>.48){
        previewed=true;
        pans.forEach((p,i)=>{
          const box=document.createElement('div');
          box.innerHTML=pan(next,i*2,s.v);box.firstChild.firstChild.classList.add('tb-incoming');p.replaceChildren(...box.firstChild.childNodes);
        });
      }
      if(progress<1)return requestAnimationFrame(frame);
      if(motion)motion.destroy();
      finish();
    }
    requestAnimationFrame(frame);
  }
  // Keep the local undo stack across language, appearance and viewport changes.
  const sessions=new WeakMap();
  const resize=()=>{const root=document.querySelector('.tc-balance,.tc-direct');if(root)fit(root)};
  document.fonts.ready.then(resize);
  window.addEventListener('resize',resize);
  function mount(){
    const root=document.querySelector('.tc-solving');
    if(!root)return;
    const advanced=phase==='advanced';
    const sub=advanced?ADV.step!=='firstValue':phase==='guided';
    const id=advanced?(sub?ADV.sub:ADV.pending):(sub?guide:reduced);
    let s=sessions.get(id);
    root.toggleAttribute('data-revisit',!!s);
    if(!s){s=init(id,advanced,sub);sessions.set(id,s)}
    s.busy=false;
    const parent=root.parentElement;
    const grid=root.closest('.grid');
    if(grid&&matchMedia('(max-width:750px)').matches){
      // The history for the preceding step may be expanded. Leave both
      // disclosure controls available without pushing the keypad off screen.
      const history=grid.querySelector('.v2-history');
      if(history)history.open=false;
      if(advanced||innerHeight<=800)grid.classList.add('tc-folded');
    }
    for(const item of [...parent.children])if(item!==root&&!item.matches('.tag,.progress'))item.remove();
    if(s.open)setup(root,s);else direct(root,s);
    requestAnimationFrame(()=>{if(root.isConnected)fit(root)});
  }
  // Route keyboard entry through the same buttons, including fraction preview
  // and draft retention. Leave menu / dialog / navigation shortcuts alone.
  document.addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||event.repeat||
       event.target.closest('textarea,select,dialog,[contenteditable]')||
       document.querySelector('dialog[open],#tcSettings[open]'))return;
    const root=document.querySelector('.tc-direct');
    if(!root||event.target.matches('input')&&!root.contains(event.target))return;
    if(event.key==='Enter'&&event.target.closest('button')&&!event.target.closest('.keypad'))return;
    const keys={'-':'−','/':'分数',Delete:'C',Backspace:'⌫',Enter:'決定'};
    const key=keys[event.key]||event.key;
    const button=[...root.querySelectorAll('[data-answer-key]')].find(b=>b.dataset.answerKey===key);
    if(button){event.preventDefault();event.stopPropagation();button.click()}
  },true);
  document.addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||event.repeat||event.target.closest('input,textarea,select,dialog,[contenteditable]')||
       document.querySelector('dialog[open],#tcSettings[open]'))return;
    const root=document.querySelector('.tc-balance');
    if(!root||root.getAttribute('aria-busy'))return;
    const k=event.key;
    let btn;
    if(k==='Escape')btn=root.querySelector(root.dataset.done==='true'?'.tc-keep':'[data-action="close"]');
    else if(k==='Enter'&&(!event.target.closest('button')||event.target.closest('.tb-keys')))btn=root.querySelector(root.dataset.done==='true'?'.tc-keep':'.tc-execute');
    else if(root.dataset.done!=='true'){
      if('+-*/'.includes(k)&&!(k==='/'&&root.dataset.raw)&&!(k==='-'&&root.querySelector('[aria-pressed=true]')))
        btn=root.querySelector('[data-tc-op="'+ops['+-*/'.indexOf(k)]+'"]');
      else if(/^[0-9xyz./-]$/.test(k)||k==='Backspace'||k==='Delete'){
        const key=({Backspace:'⌫',Delete:'C','-':'±'})[k]||k;
        btn=root.querySelector('[data-tc-key="'+key+'"]');
      }
    }
    if(btn){event.preventDefault();btn.click()}
  });
  return {slot:'<div class="tc-solving"></div>',mount};
})();
