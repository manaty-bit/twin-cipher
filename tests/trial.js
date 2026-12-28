// Optional entry points used only by the private preview. Start a normal
// lesson with a fixed first problem, then let the regular solver take over.
(() => {
  const params=new URLSearchParams(location.search);
  if(!home||params.has('teacher'))return;
  const which=params.get('example');
  if(which==='substitute'){
    start(3);
    P={q:[[1,1,6],[-2,2,-16]],x:7,y:-1,level:3};
    rows=P.q.map(row=>row.slice());
    render();
  }else if(which==='balance'){
    start(1);
    P={q:[[2,1,10],[-2,1,-6]],x:4,y:2,level:1};
    rows=P.q.map(row=>row.slice());
    render();
  }else if(which==='fraction'){
    start(9);
    const q=[[1,-4,10],[3,-2,15]];
    P={q,x:4,y:'-3/2',ratio:{rows:q,ratios:[{a:4,b:1,u:-2,v:2},null],answer:[R(4),R(-3,2)]},ratioDone:[0]};
    rows=q.map(row=>row.slice());
    record('① '+tcT('比を方程式に変形','Convert ratio','比例化方程'),q[0]);
    phase='operate';
    render();
    quickScale(0,3);
    combine(-1);
  }else if(which==='abc'){
    start(7);
    const ex=[[3,0,0,-7],[1,-1,0,3],[1,1,0,-1]];
    const rs=apairs.map(([i,j])=>[ex[i][0]-ex[j][0],ex[i][1]-ex[j][1],0,ex[j][3]-ex[i][3]]);
    Object.assign(ADV,{ex,rs,orig:rs,solution:[4,2,0]});
    aRender();
  }
})();
