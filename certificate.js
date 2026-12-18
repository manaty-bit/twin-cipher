/* Certificate data never includes a display name. */
const tcProof=(()=>{
 const ids=()=>stageOrder.slice(1);
 const valid=g=>g==='gold'||g==='silver';
 const complete=()=>ids().every(k=>valid(tcRecords[k]?.grade));
 const uid=()=>crypto.randomUUID();
 const jst=ms=>new Date(ms+32400000).toISOString().replace('T',' ').replace('Z',' JST');
 const key=b=>JSON.stringify(b);
 async function digest(b){
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key(b)));
  return Array.from(new Uint8Array(bytes).slice(0,12),n=>n.toString(16).padStart(2,'0')).join('').toUpperCase();
 }
 const pending=new WeakMap();
 function seal(data){
  const proof={data,code:null};
  pending.set(proof,digest(data).then(code=>{proof.code=code;if(Object.values(tcRecords).some(a=>a?.diploma===proof||a?.proofs?.[data.grade]===proof))tcSave();return code}).catch(()=>null));
  return proof
 }
 let start=null;
 function tick(){
  if(!start)return;
  const now=performance.now();
  if(start.visible)start.ms+=now-start.last;
  start.last=now;start.visible=!document.hidden&&!document.querySelector('dialog[open]');
 }
 document.addEventListener('visibilitychange',tick);
 document.addEventListener('toggle',e=>{if(e.target.tagName==='DIALOG')tick()},true);
 function begin(i){start=i?{i,ms:0,last:performance.now(),visible:!document.hidden}:null}
 function award(i,a,grade,clean,wasComplete){
  tick();
  const ms=start?.i===i?Math.round(start.ms):null;start=null;
  if(twinSession.active||!ids().includes(i))return;
  if(ms!==null){a.completedMs=(a.completedMs||0)+ms;a.measured=(a.measured||0)+1;}
  if(!grade||a.grade!==grade||a.proofs?.[grade]||a.at!==a.lastAt)return;
  const data={app:'TWIN-CIPHER',version:'2.0.1',rule:'mastery-5-v1',stage:i,grade,at:Date.parse(a.at),attempts:a.attempts,best:a.masteryBest,clears:a.masteryClears,ms:ms!==null&&a.measured===a.masteryClears?a.completedMs:null,id:uid()};
  a.proofs={...a.proofs,[grade]:seal(data)};
  if(!wasComplete&&complete()){
   const rows=ids().map(k=>[k,tcRecords[k].grade]);
   tcRecords[1].diploma=seal({app:data.app,version:data.version,rule:'all-eight-v1',stage:0,grade:'graduation',at:data.at,rows,id:uid()});
  }
 }
 function get(i,grade){
  const a=tcRecords[i];
  if(i===0)return complete()?tcRecords[1].diploma||{legacy:true,rows:ids().map(k=>[k,tcRecords[k].grade])}:null;
  if(!ids().includes(i)||!valid(a?.grade))return null;
  const g=grade||a.grade;
  return a.proofs?.[g]||(g===a.grade?{legacy:true,grade:g,at:Date.parse(a.at),old:!a.masteryAward}:null)
 }
 async function draw(i,grade,name){
  const p=get(i,grade);if(!p||twinSession.active)throw Error('unavailable');
  const d=p.data||p;
  if(!p.legacy){
   await pending.get(p);
   if(!p.data||d.stage!==i||!Number.isSafeInteger(d.at)||!/^[-a-f0-9]{36}$/.test(d.id)||d.app!=='TWIN-CIPHER'||(i?d.grade!==(grade||tcRecords[i].grade):!Array.isArray(d.rows)||d.rows.length!==8||!ids().every((k,j)=>d.rows[j][0]===k&&valid(d.rows[j][1])))||p.code!==await digest(d))throw Error('invalid');
  }
  await document.fonts.ready;
  const c=document.createElement('canvas');c.width=2400;c.height=1600;
  const x=c.getContext('2d'),t=tcT,gold=!i||d.grade==='gold',accent=gold?'#906318':'#50677e',ink='#19334b';
  function line(s,y,size,bold=false,color=ink,cx=1200,w=2090){
   do{x.font=(bold?'700 ':'400 ')+size+'px system-ui,sans-serif';size--}while(x.measureText(s).width>w&&size>=30);
   if(x.measureText(s).width>w)throw Error('long');
   x.fillStyle=color;x.textAlign='center';x.fillText(s,cx,y)
  }
  x.fillStyle='#fffef9';x.fillRect(0,0,2400,1600);
  x.strokeStyle=accent;x.lineWidth=12;x.strokeRect(48,48,2304,1504);x.lineWidth=2;x.strokeRect(72,72,2256,1456);
  line('MANATY LAB   /   TWIN CIPHER',175,46,true,accent);
  line(i?(gold?'★ ':'◆ ')+tcGrade(d.grade)+'  ·  '+t('認定証','Certificate','学习证书'):t('卒業証明書','Graduation certificate','毕业证书'),338,106,true);
  line(name||t('学習者','Learner','学习者'),505,82,true);
  line(i?tcStageName(i):t('全8学習ステージ達成','All eight learning stages completed','完成全部8个学习关卡'),635,59,true,accent);
  if(i){
   line(d.old?t('旧認定基準で達成','Earned under earlier criteria','按旧标准获得'):gold?t('ヒントなしで5問連続正解','Five consecutive unaided clears','无提示连续答对5题'):t('5問クリア','Five problems cleared','完成5题'),789,51);
   if(!p.legacy){
    line(t('達成時の挑戦回数','Attempts at achievement','达成时挑战次数')+'  '+d.attempts+'     /     '+t('最高連続正解','Best unaided streak','最高无提示连对')+'  '+d.best,910,43);
    if(d.ms!=null)line(t('クリアした問題の累計時間','Time on completed problems','已完成题目累计用时')+'  '+Math.floor(d.ms/60000)+':'+String(Math.floor(d.ms/1000)%60).padStart(2,'0')+'.'+String(d.ms%1000).padStart(3,'0'),1020,41);
   }
  }else d.rows.forEach(([k,g],j)=>line(stageNum(k)+'   '+tcStageName(k)+'   ·   '+tcGrade(g),750+j%4*89,40,true,ink,j<4?680:1720,974));
  line(p.legacy&&!i?t('旧記録のため初回卒業日時は不明（現在の等級）','Legacy record · First graduation time unknown · Current grades','旧记录 · 首次毕业时间未知 · 当前等级'):Number.isFinite(d.at)?(p.legacy?t('記録日時','Recorded','记录时间'):t('達成日時','Earned','达成时间'))+'   '+jst(d.at):t('日時の記録なし','Date unavailable','时间未知'),1150,42);
  x.fillStyle='#eef3f6';x.fillRect(142,1210,2116,185);
  if(p.legacy)line(t('旧記録 · 照合情報なし','Legacy record · No verification code','旧记录 · 无核对码'),1320,40);
  else{line(t('認定番号','Record ID','证书编号')+'   TC-'+d.id.toUpperCase(),1282,39,true);line(t('照合コード','Check code','核对码')+'   '+p.code,1352,39)}
  line(t('端末内の学習記録に基づく達成証明です。本人確認や試験成績の証明には使えません。','Based on local learning records. Identity and examination results are not verified.','基于本地学习记录，不作为考试成绩或身份认证。'),1470,32);
  return c.toDataURL('image/png')
 }
 return {begin,award,complete,draw}
})();