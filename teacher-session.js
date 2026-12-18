/* Teacher-mode storage and controls. The normal Storage object is acquired lazily. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.TwinTeacher=api;
})(globalThis,function(){
 'use strict';
 function createSession(search,storageProvider){
  const active=new URLSearchParams(search).get('teacher')==='1';
  const memory=new Map([['twinLang','ja'],['twinMode','simple']]);
  const storage={
   getItem(key){return active?(memory.get(String(key))??null):storageProvider().getItem(key);},
   setItem(key,value){if(active)memory.set(String(key),String(value));else storageProvider().setItem(key,value);},
   removeItem(key){if(active)memory.delete(String(key));else storageProvider().removeItem(key);}
  };
  return Object.freeze({active,storage:Object.freeze(storage)});
 }
 const session=typeof window==='undefined'?null:createSession(window.location.search,()=>window.localStorage);
 const labels={
  ja:{teacher:'先生モード',active:'授業中',start:'授業用タブを開く',reset:'授業を最初から',end:'授業を終了',confirm:'授業用の記録・設定だけをリセットしますか？',close:'この授業用タブを閉じてください。通常版の記録は変更されません。'},
  en:{teacher:'Teaching mode',active:'Teaching',start:'Open teaching tab',reset:'Restart lesson',end:'End lesson',confirm:'Reset only this teaching tab’s records and settings?',close:'Close this teaching tab. Your regular learning records are unchanged.'},
  zh:{teacher:'教师模式',active:'授课中',start:'打开授课标签页',reset:'重新开始授课',end:'结束授课',confirm:'只重置此授课标签页的记录与设置？',close:'请关闭此授课标签页。普通学习记录不会改变。'}
 };
 let language='ja';
 const copy=()=>labels[language]||labels.ja;
 function open(){const target=new URL(window.location.href);target.searchParams.set('teacher','1');target.hash='';window.open(target.href,'_blank','noopener');}
 function reset(){if(session.active&&window.confirm(copy().confirm))window.location.reload();}
 function end(){if(!session.active)return;window.close();setTimeout(()=>window.alert(copy().close),100);}
 function render(toolbar,lang){
  language=lang;const t=copy(),doc=toolbar.ownerDocument;
  doc.documentElement.toggleAttribute('data-teacher-session',session.active);
  const group=doc.createElement('div');group.className='tc-teacher-group';
  const button=doc.createElement('button');button.type='button';button.id='tcTeacherBadge';button.textContent=(session.active?t.active:t.teacher)+' ▾';button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls','tcTeacherMenu');
  const menu=doc.createElement('div');menu.id='tcTeacherMenu';menu.hidden=true;
  const setOpen=v=>{menu.hidden=!v;button.setAttribute('aria-expanded',String(v));};
  button.onclick=()=>setOpen(menu.hidden);
  function action(id,text,fn){const b=doc.createElement('button');b.id=id;b.type='button';b.textContent=text;b.onclick=()=>{setOpen(false);fn();};menu.append(b);}
  if(session.active){action('tcTeacherReset',t.reset,reset);action('tcTeacherEnd',t.end,end);}
  else action('tcTeacherStart',t.start,open);
  group.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){e.preventDefault();setOpen(false);button.focus();}});
  group.append(button,menu);toolbar.append(group);
  if(!doc.getElementById('tcTeacherStyle')){
   const style=doc.createElement('style');style.id='tcTeacherStyle';style.textContent='.tc-teacher-group{position:relative;flex:0 1 auto;max-width:100%}.tc-teacher-group button{min-height:44px;font:600 .85rem system-ui,sans-serif;white-space:normal}.tc-teacher-group #tcTeacherBadge{background:#174e67;color:#fff;border:1px solid #84b9d2;border-radius:9px;padding:5px 10px}.tc-teacher-group #tcTeacherMenu{position:absolute;z-index:100;right:0;top:calc(100% + 5px);min-width:160px;max-width:calc(100vw - 16px);padding:6px;background:#fff;color:#17354b;border:1px solid #7191a8;border-radius:10px;box-shadow:0 4px 14px #17354b30;display:grid;gap:4px}.tc-teacher-group #tcTeacherMenu[hidden]{display:none}.tc-teacher-group #tcTeacherMenu button{background:#e9f2f8;color:#17354b;border:1px solid #a5bac8;border-radius:7px}#tcToolbar{flex-wrap:wrap}';
   doc.head.append(style);
  }
 }
 return Object.freeze({createSession,session,open,reset,end,render});
});
