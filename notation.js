/* Present the solver's raw keypad values without changing the stored answers. */
(() => {
  'use strict';
  const root=document.getElementById('app');
  if (!root) return;
  const answerSelector='input[readonly]:is(#one,#ax,#ay,#az,#guidedValue,#advInput):not([type=hidden])';
  const inputValue=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');
  const span=(cls,text)=>{
    const el=document.createElement('span');
    el.className=cls;
    if (text!==undefined) el.textContent=text;
    return el;
  };
  const fraction=(top,bottom)=>{
    const frac=span('tc-n-frac math-frac');
    frac.append(span('tc-n-num',top),span('tc-n-den',bottom||'?'));
    return frac;
  };

  function mount(input) {
    if (input.closest('.tc-n-field,.tc-balance')) return;
    const field=span('tc-n-field'), display=span('tc-n-display'), live=span('tc-n-live');
    display.setAttribute('aria-hidden','true');
    live.setAttribute('role','status');
    live.setAttribute('aria-atomic','true');
    const label=input.labels?.[0];
    const letter=label?.textContent.trim().match(/^([xyz])\s*[=＝]/)?.[1];
    const name=letter ? tcT(letter+' の値','Value of '+letter,letter+' 的值') : tcT('答え','Answer','答案');
    input.setAttribute('aria-label',name);
    input.before(field);
    field.append(input,display,live);
    function refresh(){
      const value=input.value;
      const parts=/^(-?)(\d+)\/(\d*)$/.exec(value);
      let spoken=value;
      field.classList.toggle('tc-n-filled',!!value);
      display.replaceChildren();
      let digits=value.length;
      if (parts){
        const [,sign,n,d]=parts;
        display.append(sign?'−':'',fraction(n,d));
        digits=Math.max(n.length,d.length)+sign.length;
        spoken=(sign?tcT('マイナス ','minus ','负'):'')+(d
          ? tcT(d+'分の'+n,n+' over '+d,d+'分之'+n)
          : tcT('分子 '+n+'、分母は未入力','Numerator '+n+', enter denominator','分子 '+n+'，请输入分母'));
      } else {
        display.textContent=value.replace(/^-/, '−');
      }
      display.style.setProperty('--tc-n-digits',String(Math.max(1,digits)));
      live.textContent=name+' '+(spoken||tcT('未入力','blank','未输入'));
    }
    // The on-screen keypad writes .value directly, without firing an input event.
    // Observe this single readonly field only. Keep the browser's native value and selection.
    Object.defineProperty(input,'value',{
      configurable:true,
      get:inputValue.get,
      set(value){inputValue.set.call(this,value);refresh();}
    });
    input.addEventListener('input',refresh);
    refresh();
  }

  function inlineMath(text){
    const value=text.parentElement?.matches('label:has(#one)') ? text.nodeValue.replace('＝','=') : text.nodeValue;
    if (!value || !/[xyz]|\d\//.test(value)) return;
    const parent=text.parentElement;
    if (!parent || parent.closest('.tc-balance,.tc-n-field,.tc-n-frac,.frac,.v2-frac,math,svg,script,style,textarea,option,a,code')) return;
    if (/^[xyz]$/.test(value) && parent.matches('i,.x,.y,.z')) {
      // The shared MathML pass honours this marker on already typeset variables.
      parent.classList.add(value,'math-inline','variable');
      return;
    }
    // Do not split English words, URL strings, or spaced counters like "1 / 2".
    const pattern=/(?<![A-Za-z])[xyz](?![A-Za-z])|(?<![\d/.])(\d+)\/(\d+)(?![\d/.])/g;
    const out=document.createDocumentFragment();
    let end=0;
    for (const m of value.matchAll(pattern)){
      out.append(value.slice(end,m.index));
      if(m[1]) out.append(fraction(m[1],m[2]));
      else {
        const variable=document.createElement('i');
        variable.className=m[0]+' math-inline variable';variable.textContent=m[0];out.append(variable);
      }
      end=m.index+m[0].length;
    }
    if(end){out.append(value.slice(end));text.replaceWith(out);}
  }

  // These expressions already have Latin Modern glyphs, fractions and coloured
  // variables. Keep the shared prose renderer from splitting their baselines.
  const typeset='.mathline,.eq,.subdisplay,.sourceeq,.asystem,.answerrow,.guideequation,.knownvalue,.keypad button';
  function keepMath(el){
    if (!el.closest('.tc-balance') && (el.matches('.keypad button')
        ? /^[0-9.−+±=×÷-]+$/.test(el.textContent.trim()) : true)) el.classList.add('math-tex');
  }
  function enhance(node){
    if(node.nodeType===Node.TEXT_NODE){inlineMath(node);return;}
    if(node.nodeType!==Node.ELEMENT_NODE || node.closest('.tc-balance,.tc-n-field,.tc-n-frac')) return;
    if(node.matches(typeset)) keepMath(node);
    node.querySelectorAll(typeset).forEach(keepMath);
    const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);
    const texts=[];
    while(walker.nextNode()) texts.push(walker.currentNode);
    texts.forEach(inlineMath);
    if(node.matches(answerSelector)) mount(node);
    node.querySelectorAll(answerSelector).forEach(mount);
  }
  enhance(root);
  new MutationObserver(records=>{
    for(const record of records){
      if(record.target.closest('.tc-balance,.tc-n-field,.tc-n-frac')) continue;
      for (const node of record.addedNodes) if (root.contains(node)) enhance(node);
    }
  }).observe(root,{childList:true,subtree:true});
})();
