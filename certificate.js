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
// MANATY LAB certificate v1. Render only from the captured record and the optional display name.
 function paintCertificate(c,logo,r,name,details){
 const heading=()=>details.title,grade=()=>details.grade,gold2='#e6be70';
 const id=r.challengeId,isGold=r.tier==='GOLD',english=document.documentElement.lang==='en';
 const g=c.getContext('2d'),app="TWIN CIPHER",N="#503471",G=isGold?'#90601d':'#435d76',P=isGold?'#fcf6e9':'#f6f9fc';
 const S=document.documentElement.lang==='zh-CN'?'"Noto Serif CJK SC","Songti SC",serif':'"Noto Serif CJK JP","Yu Mincho",serif',E='"Cormorant Garamond","Times New Roman",serif',J=document.documentElement.lang==='zh-CN'?'"Noto Sans CJK SC","PingFang SC",sans-serif':'"Noto Sans CJK JP","Hiragino Sans",sans-serif',T=2*Math.PI;
 function gradient(x,y,u,v,...cs){let b=g.createLinearGradient(x,y,u,v);cs.forEach((s,i)=>b.addColorStop(i/(cs.length-1),s));return b}
const gold=gradient(0,0,2400,650,(isGold?'#ad7e35':'#778596'),(isGold?'#ffe4a1':'#d7e5f6'),(isGold?'#b88430':'#7d8b9c'),(isGold?'#ffdfa1':'#d4e2f3'),(isGold?'#b57c28':'#778596'))
function rect(x,y,w,h,f){g.fillStyle=f;g.fillRect(x,y,w,h)}
function path(ps,f,w=0){g.beginPath();ps.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));if(w){g.strokeStyle=f;g.lineWidth=w;g.stroke()}else{g.fillStyle=f;g.fill()}}
function line(x,y,u,v,f,w=2){path([[x,y],[u,v]],f,w)}
function circ(x,y,r,f,w=0){g.beginPath();g.arc(x,y,r,0,T);if(w){g.strokeStyle=f;g.lineWidth=w;g.stroke()}else{g.fillStyle=f;g.fill()}}
function txt(s,x,y,z,f=N,font=S,space=0,weight=700,max=1960){
 g.textAlign='center';g.fillStyle=f;
 const tracking='letterSpacing' in g;
 if(tracking)g.letterSpacing=space+'px';
 for(let size=z;size>=Math.min(z,22);size--){
  g.font=weight+' '+size+'px '+font;
  if(g.measureText(s).width<=max){
   g.fillText(s,x+(tracking?space/2:0),y);
   if(tracking)g.letterSpacing='0px';
   return;
  }
 }
 throw Error('width');
}
function star(x,y,r,f,n=4,k=.32){path(Array.from({length:n*2},(_,i)=>[x+Math.sin(i*Math.PI/n)*r*(i%2?k:1),y-Math.cos(i*Math.PI/n)*r*(i%2?k:1)]),f)}
rect(0,0,2400,1600,N)
for(let i=0;i<2;i++){g.save();if(i){g.translate(2400,1600);g.rotate(Math.PI)}
for(let j=0;j<22;j++){let a=Array.from({length:1201},(_,m)=>[2*m,56+23*Math.sin(m/12+j*.21)+9*Math.sin(m/6-j*.13)]);path(a,(isGold?'#d4ad624d':'#a3b1c24d'),1);path(a.map(([x,y])=>[y,x]),(isGold?'#d4ad624d':'#a3b1c24d'),1)}
g.restore()}
for(let d of [22,91,100]){g.strokeStyle=gold;g.lineWidth=d===91?6:2;g.strokeRect(d,d,2400-2*d,1600-2*d)}
rect(105,105,2190,1390,P)
g.save();g.beginPath();g.rect(105,105,2190,1389);g.clip()
for(let side of [0,1]){g.save();if(side){g.translate(2400,0);g.scale(-1,1)}
for(let i=0;i<25;i++){let a=[];for(let x=105;x<546;x+=3)a.push([x,1290-118*Math.sin((x-100)/175)-i*7]);path(a,gradient(105,0,550,0,N+'66',N+'44',N+'00'),1.6)}
g.restore()}
g.restore()
rect(105,1280,2190,215,N);rect(105,1276,2190,6,gold)
for(let i=0;i<4;i++){g.save();g.translate(i%2?2400:0,i>1?1600:0);g.scale(i%2?-1:1,i>1?-1:1)
path([[23,23],[226,23],[23,226]],N);path([[24,225],[225,24]],gold,4);star(83,83,47,gold);star(83,83,27,N);star(83,83,14,gold);g.restore()}
g.drawImage(logo,202,186,145,85)
txt('MANATY LAB',570,249,49,N,E,4,700,408)
txt(app,1960,249,app.length>12?44:51,N,E,3,700,530)
for(let side of [-1,1]){g.save();g.translate(1200,0);g.scale(side,1);
line(222,233,332,233,(isGold?'#bb954b':'#8b99aa'));star(347,233,11,G)
path([[8,230],[104,185],[182,395],[112,378],[77,433]],N);line(104,219,166,390,(isGold?'#dab260':'#a8b6c7'),4);line(41,284,82,419,(isGold?'#dab260':'#a8b6c7'),4)
g.restore()}
const foil=gradient(1055,85,1330,321,(isGold?'#8c5921':'#556374'),(isGold?'#f6ce70':'#c3d1e2'),(isGold?'#fff1b2':'#e1efff'),(isGold?'#c1882d':'#8290a1'),(isGold?'#f9d581':'#c9d7e8'),(isGold?'#84501a':'#4c5a6b'))
g.save();g.shadowColor=(isGold?'#41250044':'#1c2a3b44');g.shadowBlur=18;g.shadowOffsetY=10;star(1200,225,168,foil,56,.954);g.restore()
circ(1200,225,151,foil);circ(1200,225,143,(isGold?'#976222':'#5e6c7d'),3);circ(1200,225,126,N);circ(1200,225,116,(isGold?'#e5bf73':'#b5c3d4'),2)
for(let i=0;i<80;i++)circ(1200+134*Math.sin(i*T/80),225+134*Math.cos(i*T/80),2.5,(isGold?'#986521':'#5f6d7e'))
if(!r.tier)star(1200,170,27,foil);else if(isGold)star(1200,170,34,foil,5,.46);else path([[1200,138],[1230,170],[1200,202],[1170,170]],foil);for(let d of [-1,1])star(1200+d*58,185,12,foil)
txt(!r.tier?'LAB':isGold?'GOLD':'SILVER',1200,254,54,(isGold?'#ffe1a0':'#d6e4f5'),E,2,700,199);txt(grade(r),1200,302,33,(isGold?'#ffdd95':'#d2e0f1'),S,0,700,150)
txt(heading(id),1200,555,english?82:128,N,english?E:S,english?1:32,700,1300)
txt(english?app+'   ·   '+details.scope:'CERTIFICATE OF ACHIEVEMENT',1200,641,38,G,E,7,700,1020)
for(let d of [-1,1]){g.save();g.translate(1200,0);g.scale(d,1)
line(40,880,519,880,(isGold?'#ba904b':'#8896a7'),2)
for(let i=0;i<3;i++)star(552+i*86,429-i*36,i===1?18:9,(isGold?'#c19440':'#8b99aa'))
g.restore()}
function emblem(side){
g.save();g.translate(1200+side*760,726);g.lineJoin='round';g.lineCap='round'
const L=(x,y,u,v,col=N,w=7)=>line(x,y,u,v,col,w),dot=(x,y,r=11)=>{circ(x,y,r+4,P);circ(x,y,r,G)},arc=(x,y,r,a,b,col,w)=>{g.beginPath();g.arc(x,y,r,a,b);g.strokeStyle=col;g.lineWidth=w;g.stroke()},curve=(a,b,f,col=N,w=8)=>path(Array.from({length:201},(_,i)=>{let t=a+(b-a)*i/200;return f(t)}),col,w)
circ(0,0,225,N+'0a');circ(0,0,226,G,2);circ(0,0,215,N+'60',2)
for(let i=0;i<72;i++){let t=i*T/72;L(226*Math.cos(t),226*Math.sin(t),(i%3?232:241)*Math.cos(t),(i%3?232:241)*Math.sin(t),G,2)}
for(let d of [-1,1]){star(0,d*228,18,G);star(d*228,0,13,G)}
const grid=(cx,cy)=>{for(let m=-160;m<=160;m+=40){let y=Math.sqrt(177**2-m*m);L(m,-y,m,y,N+'20',2);L(-y,m,y,m,N+'20',2)}
let v=Math.sqrt(185**2-cy*cy),u=Math.sqrt(185**2-cx*cx);L(-v,cy,v,cy,N+'96',3);L(cx,-u,cx,u,N+'96',3);path([[v+6,cy],[v-13,cy-8],[v-13,cy+8]],N);path([[cx,-u-6],[cx-8,-u+13],[cx+8,-u+13]],N)}

 if(side<0){grid(-94,56);L(-119,121,122,-120,N,9);L(-93,-143,143,93,G,9);dot(26,-24,13)}
 else{txt('x + y = 5',0,-59,51,N,S);txt('x − y = 1',0,13,51,N,S);L(-104,46,104,46,G,3);txt('(3, 2)',0,123,68,G,S)}
g.restore()}

emblem(-1);emblem(1)
star(1200,880,19,G)

  function updateName(name){
 rect(700,660,1000,204,P);
 // Keep all name-dependent pixels in a fixed band, including on reissue.
 if(name){
  g.save();try{g.beginPath();g.rect(700,660,1000,204);g.clip();
  g.font='700 60px '+S;
  if(g.measureText(name).width>946){
   const chars=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(name),x=>x.segment):Array.from(name);
   const mid=Math.ceil(chars.length/2);
   txt(chars.slice(0,mid).join(''),1200,745,78,N,S,0,700,940);
   txt(chars.slice(mid).join(''),1200,834,78,N,S,0,700,940);
  }else txt(name,1200,810,116,N,S,5,700,940);
  }finally{g.restore()}
 }else{
  for(const d of [-1,1])line(1200+d*50,764,1200+d*224,764,G,2);
  star(1200,764,24,G);
 }

 };
 
 updateName(name);
 const {subject,lines,footer,stamp}=details;
 txt(subject,1200,961,53,G,S,1,700,1080);
 const rows=Math.ceil(lines.length/2);
 lines.forEach((v,i)=>{
  if(lines.length<=3)txt(v,1200,1040+i*83,43,N,S,0,700,1350);
  else txt(v,i<rows?790:1610,1038+i%rows*64,37,N,J,0,600,775);
 });
 txt(stamp,1200,1364,44,'#fffaf2',J,0,700,1880);
 txt(footer,1200,1440,32,'#fffaf2',J,0,400,1970);
 rect(185,1502,2030,72,N);
 txt(details.note,1200,1547,26,'#fffaf2',J,0,400,1980);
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
  const t=tcT,gold=d.grade==='gold';
  await logo.decode();
  const lines=[];
  if(i){
   lines.push(d.old?t('旧認定基準で達成','Earned under earlier criteria','按旧标准获得'):gold?t('ヒントなしで5問連続正解','Five consecutive correct answers without hints','无提示连续答对5题'):t('5問正解','Five correct answers','完成5题'));
   if(!p.legacy){
    lines.push(t('達成時の挑戦回数','Attempts at achievement','达成时挑战次数')+'  '+d.attempts+'     /     '+t('最高連続正解','Best unaided streak','最高无提示连对')+'  '+d.best);
    if(d.ms!=null)lines.push(t('解いた問題の合計時間','Time on completed problems','已完成题目累计用时')+'  '+Math.floor(d.ms/60000)+':'+String(Math.floor(d.ms/1000)%60).padStart(2,'0')+'.'+String(d.ms%1000).padStart(3,'0'));
   }
  }else for(const [k,g] of d.rows)lines.push(stageNum(k)+'   '+tcStageName(k)+'   ·   '+tcGrade(g));
  paintCertificate(c,logo,{tier:i?d.grade.toUpperCase():null},name,{
   title:t('認定証','Certificate of Achievement','成就证书'),
   scope:i?'TOPIC':'COMPREHENSIVE',
   grade:i?(gold?'★ ':'◆ ')+tcGrade(d.grade):t('総合','ALL','综合'),
   subject:i?tcStageName(i):t('全8学習ステージ達成','All eight learning stages completed','完成全部8个学习关卡'),
   lines,
   stamp:p.legacy&&!i?t('旧記録のため初回達成日時は不明（現在の等級）','Legacy record · First completion time unknown · Current grades','旧记录 · 首次达成时间未知 · 当前等级'):Number.isFinite(d.at)?(p.legacy?t('記録日時','Recorded','记录时间'):t('達成日時','Earned','达成时间'))+'   '+jst(d.at):t('日時の記録なし','Date unavailable','时间未知'),
   footer:p.legacy?t('旧記録 · 照合情報なし','Legacy record · No verification code','旧记录 · 无核对码'):t('認定番号','Record ID','证书编号')+' TC-'+d.id.toUpperCase()+'    ◆    '+t('照合コード','Check code','核对码')+'   '+p.code+'   ·   '+d.rule,
   note:t('端末内の学習記録に基づく認定です。本人確認や試験成績の証明には使えません。','Based on local learning records. Identity and examination results are not verified.','基于本地学习记录，不作为考试成绩或身份认证。')
  });
  return c.toDataURL('image/png')
 }
 return {begin,award,complete,draw}
})();