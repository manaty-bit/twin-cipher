/* Certificate data never includes a display name. */
const tcProof=(()=>{
 const ids=()=>stageOrder.slice(1);
 const valid=g=>g==='gold'||g==='silver';
 const complete=()=>ids().every(k=>valid(tcRecords[k]?.grade));
 const uid=()=>crypto.randomUUID();
 const logo=new Image();
 logo.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"275 80 960 560\" role=\"img\" aria-label=\"MANATY LAB\"><title>MANATY LAB</title><defs><clipPath id=\"above-water\" clipPathUnits=\"userSpaceOnUse\"><path d=\"M 323 530.7681 C 329.01389 532.75773 335.02778 534.8037 341.04167 536.88602 C 347.05556 538.96834 353.06944 541.08698 359.08333 543.22126 C 365.09722 545.35555 371.11111 547.50544 377.125 549.64995 C 383.13889 551.79446 389.15278 553.93357 395.16667 556.04638 C 401.18056 558.15919 407.19444 560.24567 413.20833 562.28546 C 419.22222 564.32525 425.23611 566.31832 431.25 568.24521 C 437.26389 570.1721 443.27778 572.03278 449.29167 573.80909 C 455.30556 575.58539 461.31944 577.2773 467.33333 578.8683 C 473.34722 580.45929 479.36111 581.94934 485.375 583.32391 C 491.38889 584.69847 497.40278 585.95753 503.41667 587.08879 C 509.43056 588.22006 515.44444 589.22351 521.45833 590.08934 C 527.47222 590.95518 533.48611 591.6834 539.5 592.26688 C 545.51389 592.85037 551.52778 593.28911 557.54167 593.57883 C 563.55556 593.86855 569.56944 594.00924 575.58333 593.99953 C 581.59722 593.98982 587.61111 593.82971 593.625 593.52076 C 599.63889 593.21181 605.65278 592.75403 611.66667 592.15188 C 617.68056 591.54973 623.69444 590.80323 629.70833 589.91965 C 635.72222 589.03608 641.73611 588.01546 647.75 586.86774 C 653.76389 585.72002 659.77778 584.44523 665.79167 583.0558 C 671.80556 581.66638 677.81944 580.16235 683.83333 578.55839 C 689.84722 576.95443 695.86111 575.25057 701.875 573.46344 C 707.88889 571.67631 713.90278 569.80594 719.91667 567.87058 C 725.93056 565.93522 731.94444 563.93491 737.95833 561.88917 C 743.97222 559.84343 749.98611 557.7523 756 555.63618 C 762.01389 553.52006 768.02778 551.37899 774.04167 549.23386 C 780.05556 547.08874 786.06944 544.9396 792.08333 542.80742 C 798.09722 540.67525 804.11111 538.56006 810.125 536.48252 C 816.13889 534.40498 822.15278 532.36511 828.16667 530.38283 C 834.18056 528.40055 840.19444 526.47588 846.20833 524.62762 C 852.22222 522.77936 858.23611 521.00753 864.25 519.32943 C 870.26389 517.65134 876.27778 516.06699 882.29167 514.59187 C 888.30556 513.11675 894.31944 511.75087 900.33333 510.50757 C 906.34722 509.26427 912.36111 508.14356 918.375 507.15639 C 924.38889 506.16922 930.40278 505.3156 936.41667 504.60386 C 942.43056 503.89213 948.44444 503.32228 954.45833 502.8999 C 960.47222 502.47752 966.48611 502.2026 972.5 502.07782 C 978.51389 501.95305 984.52778 501.97843 990.54167 502.15371 C 996.55556 502.32899 1002.56944 502.65416 1008.58333 503.12606 C 1014.59722 503.59797 1020.61111 504.21659 1026.625 504.97588 C 1032.63889 505.73518 1038.65278 506.63515 1044.66667 507.66699 C 1050.68056 508.69884 1056.69444 509.86255 1062.70833 511.14677 C 1068.72222 512.43099 1074.73611 513.8357 1080.75 515.34718 C 1086.76389 516.85866 1092.77778 518.47689 1098.79167 520.18607 C 1104.80556 521.89526 1110.81944 523.69537 1116.83333 525.56884 C 1122.84722 527.44231 1128.86111 529.3891 1134.875 531.39022 C 1140.88889 533.39134 1146.90278 535.44675 1152.91667 537.53639 C 1158.93056 539.62603 1164.94444 541.74987 1170.95833 543.88717 C 1176.97222 546.02447 1182.98611 548.1752 1189 550.31837 L 1400 550.31837 L 1400 0 L 100 0 L 100 530.76810 Z\"/></clipPath></defs><g id=\"manatee\" clip-path=\"url(#above-water)\"><path d=\"M 548 466 C 518 512 459 517 422 481 C 391 451 388 408 411 371 C 429 344 459 332 489 324 C 497 322 502 319 508 312 C 569 241 637 225 705 225 C 806 225 885 276 944 349 C 979 392 1005 428 1039 428 C 1062 428 1080 405 1108 404 C 1150 402 1181 437 1176 480 C 1173 509 1155 529 1137 543\" fill=\"none\" stroke=\"#182E39\" stroke-width=\"32\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"602\" cy=\"367\" r=\"21\" fill=\"#182E39\"/></g><circle id=\"moon\" cx=\"1025\" cy=\"209\" r=\"89\" fill=\"#F4BE48\"/><path id=\"water\" d=\"M 323 530.7681 C 329.01389 532.75773 335.02778 534.8037 341.04167 536.88602 C 347.05556 538.96834 353.06944 541.08698 359.08333 543.22126 C 365.09722 545.35555 371.11111 547.50544 377.125 549.64995 C 383.13889 551.79446 389.15278 553.93357 395.16667 556.04638 C 401.18056 558.15919 407.19444 560.24567 413.20833 562.28546 C 419.22222 564.32525 425.23611 566.31832 431.25 568.24521 C 437.26389 570.1721 443.27778 572.03278 449.29167 573.80909 C 455.30556 575.58539 461.31944 577.2773 467.33333 578.8683 C 473.34722 580.45929 479.36111 581.94934 485.375 583.32391 C 491.38889 584.69847 497.40278 585.95753 503.41667 587.08879 C 509.43056 588.22006 515.44444 589.22351 521.45833 590.08934 C 527.47222 590.95518 533.48611 591.6834 539.5 592.26688 C 545.51389 592.85037 551.52778 593.28911 557.54167 593.57883 C 563.55556 593.86855 569.56944 594.00924 575.58333 593.99953 C 581.59722 593.98982 587.61111 593.82971 593.625 593.52076 C 599.63889 593.21181 605.65278 592.75403 611.66667 592.15188 C 617.68056 591.54973 623.69444 590.80323 629.70833 589.91965 C 635.72222 589.03608 641.73611 588.01546 647.75 586.86774 C 653.76389 585.72002 659.77778 584.44523 665.79167 583.0558 C 671.80556 581.66638 677.81944 580.16235 683.83333 578.55839 C 689.84722 576.95443 695.86111 575.25057 701.875 573.46344 C 707.88889 571.67631 713.90278 569.80594 719.91667 567.87058 C 725.93056 565.93522 731.94444 563.93491 737.95833 561.88917 C 743.97222 559.84343 749.98611 557.7523 756 555.63618 C 762.01389 553.52006 768.02778 551.37899 774.04167 549.23386 C 780.05556 547.08874 786.06944 544.9396 792.08333 542.80742 C 798.09722 540.67525 804.11111 538.56006 810.125 536.48252 C 816.13889 534.40498 822.15278 532.36511 828.16667 530.38283 C 834.18056 528.40055 840.19444 526.47588 846.20833 524.62762 C 852.22222 522.77936 858.23611 521.00753 864.25 519.32943 C 870.26389 517.65134 876.27778 516.06699 882.29167 514.59187 C 888.30556 513.11675 894.31944 511.75087 900.33333 510.50757 C 906.34722 509.26427 912.36111 508.14356 918.375 507.15639 C 924.38889 506.16922 930.40278 505.3156 936.41667 504.60386 C 942.43056 503.89213 948.44444 503.32228 954.45833 502.8999 C 960.47222 502.47752 966.48611 502.2026 972.5 502.07782 C 978.51389 501.95305 984.52778 501.97843 990.54167 502.15371 C 996.55556 502.32899 1002.56944 502.65416 1008.58333 503.12606 C 1014.59722 503.59797 1020.61111 504.21659 1026.625 504.97588 C 1032.63889 505.73518 1038.65278 506.63515 1044.66667 507.66699 C 1050.68056 508.69884 1056.69444 509.86255 1062.70833 511.14677 C 1068.72222 512.43099 1074.73611 513.8357 1080.75 515.34718 C 1086.76389 516.85866 1092.77778 518.47689 1098.79167 520.18607 C 1104.80556 521.89526 1110.81944 523.69537 1116.83333 525.56884 C 1122.84722 527.44231 1128.86111 529.3891 1134.875 531.39022 C 1140.88889 533.39134 1146.90278 535.44675 1152.91667 537.53639 C 1158.93056 539.62603 1164.94444 541.74987 1170.95833 543.88717 C 1176.97222 546.02447 1182.98611 548.1752 1189 550.31837\" stroke=\"#59B29F\" stroke-width=\"32\" stroke-linecap=\"round\" fill=\"none\"/></svg>");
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
  await logo.decode();
  x.drawImage(logo,725,110,139,81);
  line('MANATY LAB   /   TWIN CIPHER',170,46,true,accent,1280,790);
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