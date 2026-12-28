/* A single column layout for both the two- and three-variable notebooks. */
(() => {
  function columns(rows, vars, labels, sign, result, advanced) {
    const prefix = advanced ? 'astack' : 'stack';
    const cancelled = new Set(vars.filter(v => result && sign && rows[0][v] &&
      !result[v] && rows[0][v] === -sign * rows[1][v]));
    const operation = sign === 1 ? '+' : sign === -1 ? '−' : '';
    const row = (r, i) => {
      const terms = vars.map((v,k) => {
        const value = aterm(r[v],v,!vars.slice(0,k).some(j => r[j]));
        const effect = !cancelled.has(v) ? '' : i === 2 ? ' tc-zero' : ' tc-cancel';
        return `<span class="stackterm${effect}">${value}</span>`;
      });
      const op = i === 1 ? operation : '';
      return `<div class="${prefix}row mathline${i === 2 ? ' stackanswer' : ''}">
        <span class="stackop">${op}</span>${terms.join('')}<span>=</span>
        <span class="stackterm">${num(r[advanced ? 3 : 2])}</span><small>${labels[i] || ''}</small>
      </div>`;
    };
    return `<div class="${advanced ? 'astack mathline' : 'stackcalc'} tc-columns" style="--terms:${vars.length}">${row(rows[0],0)}${row(rows[1],1)}
      <div class="${prefix}rule"></div>${result ? row(result,2) : '<div class="stackprompt"></div>'}</div>`;
  }
  stackCalc = (a,b,sign=0,result=null,rev=false,labelA=null,labelB=null) =>
    columns([a,b],[0,1],[labelA ?? (rev?'②':'①'),labelB ?? (rev?'①':'②')],sign,result,false);
  aStack = (w,result=null,sign=0) => columns(w.r,w.vars,w.labels,sign,result,true);

  // Keep the same A/B/C markers from the original equality through both choices.
  const badge = i => `<span class="tc-letter tc-letter-${i}">${'ABC'[i]}</span>`;
  const operand = (e,i,active=true) => {
    return `<span class="tc-expression${active?'':' tc-unused'}">${badge(i)}<span>${aexpr(e,[0,1],e[3])}</span></span>`;
  };
  const equal = '<span class="tc-equal">=</span>';
  const chain = (exprs,pair,cls) => `<div class="${cls} mathline tc-abc">${exprs.map((e,i) => operand(e,i,pair.includes(i))).join(equal)}</div>`;
  const oldOrig = aorig;
  aorig = () => {
    if (ADV.kind !== 7) return oldOrig();
    const pair = ADV.step === 'normalize' ? apairs[ADV.chosen[ADV.normalizeIndex]] : [0,1,2];
    return chain(ADV.ex,pair,'achain');
  };
  const oldDrill = drillEquation;
  drillEquation = q => q.k === 7 ? chain(q.p.ex,[0,1,2],'drill-chain') : oldDrill(q);
  const pairLabel = k => {
    const [i,j] = apairs[k];
    return `<span class="mathline tc-pair">${badge(i)} = ${badge(j)}</span>`;
  };
  const renderAdv = aRender;
  aRender = function() {
    renderAdv();
    if (ADV?.kind !== 7) return;
    if (ADV.step === 'abc') {
      const options = [[0,1],[0,2],[1,2]];
      document.querySelectorAll('#app .achoices button[onclick^="aABC("]').forEach((b,i) => {
        const [p,q] = options[i];
        b.innerHTML = pairLabel(p) + '<span>' + tcT('と','and','和') + '</span>' + pairLabel(q);
      });
    } else if (ADV.step === 'normalize') {
      const pair = apairs[ADV.chosen[ADV.normalizeIndex]];
      const line = document.querySelector('#app .panel:last-child > .achain');
      if (line) {
        line.classList.add('tc-abc','tc-selected');
        line.innerHTML = pair.map(i => operand(ADV.ex[i],i)).join(equal);
      }
    }
  };
})();
