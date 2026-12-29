// Keep the stage and the current input alive when changing the layout.
(() => {
  'use strict';
  const header = document.querySelector('header.tc-compact-header');
  const app = $('app'), nav = $('nav'), settings = $('tcSettings'), stats = $('stats');
  const params = new URLSearchParams(location.search);
  const teacher = params.get('teacher') === '1';
  const landscape = matchMedia('(min-width:640px) and (max-height:500px)');
  const phone = matchMedia('(max-width:600px)');
  const compact = matchMedia('(max-width: 750px)');
  const element = (tag, id, text) => {
    const node = document.createElement(tag);
    if (id) node.id = id;
    if (text) node.textContent = text;
    if (tag === 'button') node.type = 'button';
    return node;
  };
  const icon = path => '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + path + '"/></svg>';
  const bar = element('div', 'focusBar');
  const tools = element('div','tc-score-controls');
  const menu = element('button', 'focusMenu');
  const toggle = element('button', 'focusHeader');
  const drawer = element('dialog', 'focusDrawer');
  const close = element('button', 'focusClose');
  const title = element('h2', 'focusTitle');
  const body = element('div', 'focusLinks');
  const head = element('div','focusDrawerHead');
  const scoreSpot = document.createComment('score');
  stats.before(scoreSpot);
  header.id = 'focusAppHeader';
  toggle.setAttribute('aria-controls', header.id);
  menu.setAttribute('aria-haspopup', 'dialog');
  menu.setAttribute('aria-controls', drawer.id);
  nav.before(bar);
  bar.append(menu, nav, tools);
  drawer.setAttribute('aria-labelledby', title.id);
  head.append(title, close);
  drawer.append(head,body);
  document.body.append(drawer);
  close.innerHTML = icon('M6 6l12 12M18 6L6 18');
  close.onclick = () => drawer.close();
  drawer.addEventListener('click', e => {
    const r = drawer.getBoundingClientRect();
    if (e.target === drawer && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) drawer.close();
  });

  function link(label, action) {
    const b = element('button', '', label);
    b.onclick = () => { drawer.close(); action(); window.scrollTo(0,0); };
    body.append(b);
    return b;
  }
  menu.onclick = () => {
    settings.open = false;
    title.textContent = tcT('学習メニュー','Study menu','学习菜单');
    close.setAttribute('aria-label',tcT('閉じる','Close','关闭'));
    body.replaceChildren();
    link(tcT('ステージ選択に戻る','Back to stages','返回关卡选择'), showHome).className = 'tc-back';
    const drill = app.querySelector('.drill-grid');
    if (drill) {
      const change = drill.querySelector('button[onclick="drillSetup()"],button[onclick="rapidStart()"]');
      if (change) link(change.textContent, () => change.click());
      const finish = nav.querySelector('button[onclick*="twinPracticeResults"]');
      if (finish) link(finish.getAttribute('aria-label'), () => finish.click());
    } else {
      body.append(element('p','',tcT('別のステージを選ぶと、新しい問題が始まります。','Choose another stage to start a new problem.','选择其他关卡后将开始新题。')));
      for (const id of stageOrder) {
        const b = link('', () => { if (id !== stage) start(id); });
        b.append(element('b','',stageNum(id)),element('span','',tcTranslate(names[id])),
          element('small','', id === stage ? tcT('現在','Here','当前') : tcT((stageWins[id]||0)+'問', (stageWins[id]||0)+' solved', (stageWins[id]||0)+'题')));
        if (id === stage) b.setAttribute('aria-current','step');
      }
    }
    body.append(element('p','',stats.textContent));
    drawer.showModal();
    drawer.scrollTop = 0;
    close.focus({preventScroll:true});
  };

  let focused = false;
  try { focused = !teacher && localStorage.getItem('ml-focus-header-v1') === '1'; } catch {}
  function paint() {
    const active = !!app.querySelector('.grid');
    document.body.classList.toggle('tc-working',active);
    document.body.classList.toggle('tc-focused',focused);
    header.hidden = focused;
    if (focused) settings.open = false;
    if (focused || phone.matches) {
      if (toggle.parentElement !== tools) tools.append(stats,toggle);
    } else if (toggle.parentElement !== header) {
      scoreSpot.after(stats);
      header.insertBefore(toggle,settings);
    }
    const homeLink = nav.querySelector('button[onclick="showHome()"]');
    if (active && homeLink && !homeLink.classList.contains('tc-stage-home')) {
      homeLink.className='tc-stage-home';
      homeLink.title=tcT('ステージ選択に戻る','Back to stages','返回关卡选择');
      homeLink.setAttribute('aria-label',homeLink.title);
      homeLink.innerHTML=icon('M3 11l9-8 9 8M5 10v11h5v-7h4v7h5V10');
    }
    menu.hidden = !active;
    menu.innerHTML = icon('M3 5h18M3 12h18M3 19h18') + '<span>'+tcT('メニュー','Menu','菜单')+'</span>';
    menu.setAttribute('aria-label',tcT('学習メニュー','Study menu','学习菜单'));
    toggle.setAttribute('aria-expanded', String(!focused));
    toggle.title = focused ? tcT('ヘッダーを表示','Show header','显示页眉') : tcT('ヘッダーを隠す','Hide header','隐藏页眉');
    toggle.innerHTML = icon(focused ? 'M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6' : 'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6') +
      '<span>'+(focused ? tcT('戻す','Exit','退出') : tcT('集中','Focus','专注'))+'</span>';
    toggle.setAttribute('aria-label',tcT('集中モード','Focus mode','专注模式')+' · '+toggle.title);
    const finish = nav.querySelector('button[onclick*="twinPracticeResults"]');
    if (active && finish && !finish.hasAttribute('aria-label')) {
      finish.setAttribute('aria-label', finish.textContent);
      finish.textContent = tcT('結果へ','Results','结果');
    }
    const badge = nav.querySelector('.active');
    if (active && badge && badge.tagName === 'BUTTON') {
      const label = element('span','',app.querySelector('.rapid-grid') ? tcT('サクサク版','Rapid','快速练习') : badge.textContent);
      label.className = 'active';
      label.setAttribute('role','status');
      badge.replaceWith(label);
    }
    fit();
  }
  toggle.onclick = () => {
    focused = !focused;
    paint();
    toggle.focus({preventScroll:true});
    try { if (!teacher) localStorage.setItem('ml-focus-header-v1', focused?'1':'0'); } catch {}
  };

  // The displayed phases follow the solver, including automatic jumps when a coefficient is 1.
  function steps(grid, tag) {
    const step = phase === 'advanced' ? ADV.step : phase;
    const sub = stage === 3;
    const labels = stage === 0 ? [tcT('条件①','First','条件①'),tcT('条件②','Second','条件②'),tcT('共通の組','Match','共同解')] :
      [sub ? tcT('代入','Substitute','代入') : tcT('式を整理','Simplify','整理'),
       tcT('1文字を求める','Solve one','求一个未知数'),tcT('残りを求める','Solve rest','求其余解')];
    const current = stage === 0 ? (step === 'done' ? 2 : second ? 1 : 0)
      : ['chooseEquation','guided','answer','subChoose','thirdChoose','product','move','value','done'].includes(step) ? 2
      : ['one','firstValue','subExpand','subCollect','subDenom'].includes(step) ? 1 : 0;
    tag.classList.add('tc-track');
    tag.replaceChildren();
    labels.forEach((label,i) => {
      const s = element('span');
      const completed = i < current || step === 'done';
      const marker = element('b','',completed ? '✓' : String(i+1));
      if (completed) s.className = 'tc-finished';
      s.append(marker,' '+label);
      if (i === current) s.setAttribute('aria-current','step');
      tag.append(s);
    });
    if (step !== 'operate' && step !== 'work') return;
    const scale = grid.querySelectorAll('.scalechoices button');
    const labelsNow = step === 'work' ? ADV.work.labels : rowLabels;
    scale.forEach((b,i) => {
      const n = labelsNow[i];
      b.textContent = tcT(n+' を何倍にする？','Multiply '+n+' by …',n+' 乘以几？');
    });
    if (step === 'work') {
      const w = ADV.work;
      w.vars.forEach((v,i) => {
        if ((w.target == null || w.target === v) && w.r[0][v] && Math.abs(w.r[0][v]) === Math.abs(w.r[1][v])) {
          for (const row of grid.querySelectorAll('.astackrow')) row.children[i+1]?.classList.add('tc-match');
        }
      });
      return;
    }
    const match = [0,1].filter(i => rows[0][i] && Math.abs(rows[0][i]) === Math.abs(rows[1][i]));
    const prompt = grid.querySelector('.panel:last-child > h2');
    if (prompt) prompt.textContent = match.length
      ? tcT('どの計算で文字が1つ消える？','Which operation eliminates a variable?','哪种运算能消去一个未知数？')
      : tcT('係数をそろえるには、どの式を何倍にする？','Which equation will you multiply, and by what?','将哪个方程乘以几才能对齐系数？');
    for (const row of grid.querySelectorAll('.activeboard .stackrow')) {
      const terms = row.querySelectorAll('.stackterm');
      for (const i of match) terms[i]?.classList.add('tc-match');
    }
  }

  // Size only the formulae. Keep the existing grid columns, brace, and touch targets.
  function fit() {
    const grid = app.querySelector('.grid');
    if (!grid) return;
    const small = compact.matches;
    const low = innerHeight <= 720;
    const wide = grid.clientWidth >= 1040;
    const size = (small ? Math.min(28,innerWidth*.07) : wide ? 39 : 29) + (focused ? 4 : 0);
    const board = grid.firstElementChild;
    // On short landscape screens put the subtraction above the history, next to the keypad.
    const calc = grid.querySelector('.panel:last-child > .stackcalc,.panel:last-child > .astack,.tc-beside-keys');
    if (calc && grid.querySelector('.keypad')) {
      if (landscape.matches && !calc.classList.contains('tc-beside-keys')) {
        const marker = element('template');
        marker.className = 'tc-place';
        calc.before(marker);
        calc.classList.add('tc-beside-keys');
        board.insertBefore(calc,board.querySelector('.v2-history'));
      } else if (!landscape.matches && calc.classList.contains('tc-beside-keys')) {
        calc.classList.remove('tc-beside-keys');
        grid.querySelector('.tc-place').replaceWith(calc);
      }
    }
    const math = [...board.querySelectorAll(':scope > :is(.system,.asystem,.achain,.drill-chain)')];
    for (const el of math.concat([...grid.querySelectorAll('.stackcalc,.astack')])) {
      const original = math.includes(el);
      const startSize = landscape.matches ? (original ? 24 : 19) : original ? size : Math.min(size, small ? 23 : wide ? 31 : 24);
      let px = Math.floor(startSize * (low && small ? .85 : 1));
      el.style.setProperty('--tc-size',px+'px');
      if (!el.clientWidth) continue;
      for (let pass=0; pass<4 && px>14 && el.scrollWidth>el.clientWidth+1; pass++) {
        px = Math.max(14, Math.floor(px * (el.clientWidth-5) / el.scrollWidth));
        el.style.setProperty('--tc-size',px+'px');
      }
    }
  }
  function update() {
    const grid = app.querySelector('.grid');
    if (grid && !grid.hasAttribute('data-work')) {
      grid.dataset.work = grid.matches('.drill-grid') ? 'drill' : phase;
      const board = grid.firstElementChild;
      // Keep the three expressions intact, breaking only before equality signs.
      for (const chain of board.querySelectorAll(':scope > .achain,:scope > .drill-chain:not(.rapid-chain)')) {
        const parts = chain.innerHTML.split(' = ');
        if (parts.length === 3) {
          chain.classList.add('tc-chain');
          chain.replaceChildren(...parts.map((part,i) => {
            const span = element('span');
            span.innerHTML = (i ? '= ' : '') + part;
            return span;
          }));
        }
      }
      if (!grid.matches('.drill-grid')) {
        const hint = grid.querySelector('.panel:last-child > .feedback + .controls:last-child button[onclick="hint()"]:only-child');
        if (hint) {
          const controls = hint.parentNode, note = controls.previousElementSibling;
          const footer = element('div');
          footer.className = 'tc-advice';
          note.before(footer);
          footer.append(note,controls);
        }
        const tag = grid.querySelector('.panel:last-child > .tag:first-child');
        if (tag) steps(grid, tag);
        const label = grid.querySelector('.panel:first-child > .tag:first-child');
        if (label) {
          const fold = element('button','','');
          fold.className = 'tc-fold';
          const paintFold = () => {
            const open = !grid.classList.contains('tc-folded');
            fold.setAttribute('aria-expanded',String(open));
            fold.textContent = open ? tcT('式をたたむ','Hide','收起') : tcT('式を表示','Show','展开');
          };
          if (compact.matches && !landscape.matches && (innerHeight <= 740 && grid.querySelector('.keypad') || grid.querySelector('.tc-balance'))) grid.classList.add('tc-folded');
          fold.onclick = () => { grid.classList.toggle('tc-folded'); paintFold(); fit(); };
          paintFold();
          label.append(fold);
        }
      }
    }
    paint();
  }
  new MutationObserver(update).observe(app,{childList:true});
  new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  // On phones the counter and focus control need to survive hiding the
  // header. Reserve the actual width of the translated controls in its grid.
  const sizes = new ResizeObserver(() => {
    if (!phone.matches || focused) return;
    header.style.setProperty('--tc-score-width',tools.offsetWidth+'px');
    bar.style.setProperty('--tc-settings-width',settings.offsetWidth+'px');
  });
  sizes.observe(tools);
  sizes.observe(settings);
  phone.addEventListener('change',paint);
  // A rotation can put an expanded desktop history above the entire keypad.
  // Collapse it once on entering the narrow layout, never on a user tap.
  compact.addEventListener('change',e=>{
    if (!e.matches) return;
    const grid=app.querySelector('.grid:has(.tc-direct,.tc-balance)');
    if(!grid) return;
    const history=grid.querySelector('.v2-history');
    if(history) history.open=false;
    if(innerHeight<=800||grid.matches('.advgrid')||grid.querySelector('.tc-balance')){
      grid.querySelector('.tc-fold[aria-expanded="true"]')?.click();
    }
  });
  window.addEventListener('resize',fit);
  document.fonts.ready.then(fit);
  update();
  // Share the number shown on the card, never the internal record ID.
  const requested = params.get('stage');
  if (/^0?[0-8]$/.test(requested) && !teacher && home) start(stageOrder[Number(requested)]);
})();
