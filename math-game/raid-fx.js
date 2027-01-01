// 僵尸反攻。角色和地面用战场内的实际坐标，动画只负责展示一次答题的结果。
(() => {
  'use strict';
  const pi=Math.PI;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const range=(t,a,b)=>clamp((t-a)/(b-a));
  const arc=t=>4*t*(1-t);
  const mix=(a,b,t)=>a+(b-a)*t;
  const times={jelly:520,giant:400,star:490,diver:485,miner:435,astro:455,storm:365,flame:395};

  function scene(canvas,origin,target,move,still){
    const ctx=canvas.getContext('2d');
    const layer=canvas.getBoundingClientRect(),a=origin.getBoundingClientRect(),b=target.getBoundingClientRect();
    const width=layer.width,height=layer.height;
    const body=Math.min(a.width,a.height,b.width,b.height);
    if(!ctx||!body||!height)return;
    const ratio=Math.min(2,window.devicePixelRatio||1,2400/width);
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
    ctx.scale(ratio,ratio);
    ctx.lineCap=ctx.lineJoin='round';
    const x=a.left-layer.left+a.width*.5, y=a.top-layer.top+a.height*.5;
    const tx=b.left-layer.left+b.width*.5, ty=b.top-layer.top+b.height*.5;
    const gap=tx-x, floor=Math.min(height-body*.065,ty+body*.435);
    const reach=Math.max(body*.1,gap-body*.58);
    const startX=x+body*.23,endX=tx-body*.1;
    const tint=move.color, impact=times[move.id];

    function place(px,py,scale,angle,draw){
      if(scale<=0)return;
      ctx.save();
      ctx.translate(px,py);ctx.rotate(angle);ctx.scale(scale,scale);
      draw();ctx.restore();
    }
    function paint(fill,edge,line){
      if(fill){ctx.fillStyle=fill;ctx.fill();}
      if(edge){ctx.strokeStyle=edge;ctx.lineWidth=line;ctx.stroke();}
    }
    function oval(px,py,rx,ry,fill,edge,line=1){
      ctx.beginPath();ctx.ellipse(px,py,rx,ry,0,0,2*pi);
      paint(fill,edge,line);
    }
    function path(points,fill,edge,line,close=true){
      ctx.beginPath();ctx.moveTo(...points[0]);
      for(let k=1;k<points.length;k++){
        const p=points[k];
        if(p.length===4)ctx.quadraticCurveTo(...p);else ctx.lineTo(...p);
      }
      if(close)ctx.closePath();
      paint(fill,edge,line);
    }
    function gradient(top,low,high,base){
      const g=ctx.createLinearGradient(0,top,0,low);
      g.addColorStop(0,high);g.addColorStop(1,base);return g;
    }
    function star(px,py,r,angle,fill,edge,points=5){
      const shape=[];
      for(let j=0;j<points*2;j++){
        const ra=j%2?r*(points===4?.29:.53):r;
        const ang=angle+j*pi/points;
        shape.push([px+Math.sin(ang)*ra,py-Math.cos(ang)*ra]);
      }
      path(shape,fill,edge,r*.093);
    }
    function scatter(px,py,r,t,color,count=10){
      if(t<=0||t>=1)return;
      ctx.save();ctx.globalAlpha=1-t*t;
      for(let i=0;i<count;i++){
        const angle=i*2*pi/count-.4;
        const d=r*(.12+(.8+.16*Math.sin(i*71))*t);
        const u=px+d*Math.cos(angle),v=py+d*Math.sin(angle)+t*t*body*.14;
        const w=body*(.035+.013*(i%3))*(1-.57*t);
        if(i%3)oval(u,v,w,w,i%2?color:'#fffbd2','#fff',body*.008);
        else star(u,v,w*1.75,t*pi,'#fffbbc',color,4);
      }
      ctx.restore();
    }
    function bubble(px,py,r){
      if(r<=0)return;
      const g=ctx.createRadialGradient(px-r*.22,py-r*.29,r*.05,px,py,r);
      g.addColorStop(0,'#eeffff75');g.addColorStop(.62,'#43e5ff69');g.addColorStop(1,'#028cffdf');
      oval(px,py,r,r,g,'#e3ffff',r*.065);
      oval(px-r*.4,py-r*.52,r*.27,r*.12,'#fff');
      oval(px+r*.51,py+r*.47,r*.1,r*.1,'#9fffff');
    }
    // 移动外框，图像本身只控制朝向，不会因出招或受击掉头。
    function actor(node,dx,dy,angle=0){
      if(!still)node.style.transform='translate('+dx+'px,'+dy+'px) rotate('+angle+'deg)';
    }
    function bounce(t){
      const p=range(t,40,impact),q=range(t,impact,875);
      const first=p<.4;
      const j=first?p/.4:(p-.4)/.6;
      const h=Math.min(y-body*.51,body*(first?.115:.22))*arc(j);
      const dx=p*reach*(1-q);
      actor(origin,dx,-h-body*.16*arc(q),10*Math.sin(p*2*pi)-10*arc(q));
      for(const [pt,at] of [[0,40],[.4,232],[1,impact]]){
        const u=range(t,at,at+320);
        if(u<=0||u>=1)continue;
        const px=x+pt*reach;
        oval(px,floor,body*.32*arc(u),body*.062*arc(u),'#4bffd8c4','#faffc6',body*.016);
        for(let j=-3;j<=3;j++){
          const sz=(1-u)*body*(j%2?.045:.068);
          oval(px+body*u*j*.14,floor-body*arc(u)*(.16+Math.cos(j*5)*.1),sz,sz*1.24,'#25dbbb','#d1ffe5',sz*.22);
        }
      }
    }
    function punch(t){
      const wind=arc(range(t,0,265)),p=range(t,190,impact),u=range(t,impact,650);
      const extension=(1-(1-p)**2)*(1-u);
      actor(origin,-body*.07*wind+body*.14*extension,0,-11*wind+13*extension);
      const px=mix(startX,endX,extension),py=y-body*.09*Math.sin(p*pi);
      const r=body*(.14+.17*p)*range(t,75,200)*(1-u);
      if(r<=0)return;
      // 前臂的冰锥、护腕和四根拳指。
      for(let i=-1;i<=1;i++)path([[px-r*.32,py+r*(i*.4-.29)],[Math.max(x,px-r*(i?1.8:2.42)),py+r*i*.36],[px,py+r*(i*.4+.24)]],'#b5f5ff','#1769b7',r*.07);
      place(px,py,r,-.07,()=>{
        const g=gradient(-1,1,'#d8ffff','#008bdd');
        path([[-.84,-.54],[-.28,-.88],[.46,-.75],[.84,-.49],[.74,.52],[.26,.75],[-.86,.57]],g,'#193977',.098);
        for(let i=0;i<4;i++)oval(.49+Math.sin(i)*.14,-.57+i*.348,.345,.248,g,'#17478c',.072);
        path([[-.61,.33],[-.58,-.04],[-.14,-.37],[.32,-.29],[.51,-.17,.29,.08],[.04,.19],[-.18,.61]],g,'#154082',.073);
        path([[-1,-.64],[-.6,-.58],[-.59,.56],[-1,.64]],'#257fdb','#193977',.08);
        star(-.31,-.56,.34,.16,'#fff',null,4);
      });
    }
    function stars(t){
      actor(origin,0,-body*.13*arc(range(t,20,525)),-7*arc(range(t,0,430)));
      for(let i=-1;i<=1;i++){
        const p=range(t,70+(i+1)*83,impact+i*83);
        if(p<=0||p>=1)continue;
        function pos(k){
          const sx=mix(startX,tx+i*body*.21,k);
          const sy=mix(y-body*.14,ty,k)-body*(.31-i*.083)*arc(k);
          return [sx,sy];
        }
        const tail=Array.from({length:9},(_,j)=>pos(clamp(p-j*.027)));
        path(tail,null,'#a748d5',body*.069,false);
        path(tail,null,'#ffec69',body*.035,false);
        const [u,v]=tail[0];
        star(u,v,body*.15,p*pi*1.8,'#ffbe19','#aa400c');
        star(u,v,body*.096,p*pi*1.8,'#ffffa2','#fff');
        star(...tail[6],body*.058,t*.012,'#fff','#ffc729',4);
      }
      for(let i=-1;i<=1;i++)scatter(tx+i*body*.21,ty,body*.32,range(t,impact+i*83,impact+i*83+263),'#ffe768',5);
    }
    function bubbles(t){
      const p=range(t,50,impact),u=range(t,impact,745);
      actor(origin,body*.08*arc(p),body*.16*arc(p),-9*arc(p));
      const px=mix(startX,endX,p);
      if(p>0&&p<1){
        const wave=body*.15;
        place(px,floor,wave,0,()=>{
          path([[-1.74,.16],[-1.36,-.26,-.78,-.38],[.36,-1.9,1.2,-.77],[.31,-1.02,.64,-.2],[1.05,.07],[.4,.41,-1.74,.16]],'#35d9ff','#ecffff',.1);
          path([[-1,.04],[-.14,-.47,.34,-.11],[.5,.05]],null,'#137bcc',.15,false);
        });
      }
      for(let i=0;i<8;i++){
        const k=range(t,55+i*24,impact+110+i*25);
        if(k>0&&k<1)bubble(mix(x,tx,k),floor-body*(.064+.22*arc(k)+.07*Math.cos(k*10+i)),body*(.042+.022*(i%3))*arc(k));
      }
      if(p>.55&&u<1){
        const r=body*(.05+.36*range(p,.55,1)+.05*u);
        bubble(endX+(tx-endX)*u,mix(floor,ty,range(p,.55,1)),r);
        for(let i=0;i<4;i++)bubble(tx+r*Math.cos(i*2.73),ty+r*Math.sin(i*2.73),r*.19);
      }
      scatter(tx,ty,body*.67,range(t,728,980),'#71f6ff');
    }
    function dig(t){
      const down=range(t,0,206)*(1-range(t,532,765));
      actor(origin,0,down*body*.31,down*12);
      if(!still)origin.style.clipPath='inset(0 0 '+down*35+'% 0)';
      for(let i=0;i<11;i++){
        const k=range(t,32+i*35,322+i*35);
        if(k<=0||k>=1)continue;
        const px=x+gap*i/10,r=body*.09*arc(k);
        oval(px,floor,r*1.63,r,'#98521f','#54260f',r*.15);
        for(let j=0;j<3;j++){
          const a=j*2.4;
          place(px+Math.sin(a+i)*r*1.72,floor-r*(1.47+j*.81),r*(.46-.085*j),a+k*4,()=>{
            path([[-1,-.1],[-.43,-1],[.78,-.7],[1,.45],[-.34,.93]],j?'#ffc468':'#ae6535','#723411',.18);
          });
        }
      }
      // 铲头从植物下方钻出。
      const u=range(t,306,625);
      if(u>0&&u<1)place(tx-body*.06,floor-body*.36*arc(u),body*.31*arc(u),-.65+range(t,60,impact)*.72,()=>{
        path([[-.09,1.25],[-.09,-.19],[.09,-.19],[.09,1.25]],'#ffb942','#502817',.08);
        path([[-.64,.11],[-.62,-.68],[0,-1.14],[.62,-.68],[.64,.11]],gradient(-1,.1,'#ffffff','#6889aa'),'#423346',.075);
        path([[-.53,-.58],[0,-1.02],[.45,-.66],[.04,-.77]],'#f3fcff');
        path([[0,-.76],[.14,.16],[-.14,.16]],'#374760');
      });
    }
    function rocket(t){
      const wind=arc(range(t,0,202));
      const p=range(t,135,impact),q=range(t,impact,850);
      const dx=reach*p*p*(1-q)-body*.075*wind;
      const lift=Math.min(y-body*.51,body*.2)*arc(p)+body*.1*arc(q);
      actor(origin,dx,-lift,28*arc(p)-10*arc(q));
      if(p<=0||p>=1)return;
      const px=x+dx-body*.19,py=y-lift+body*.19;
      const w=Math.min(px*.93,body*(.2+p*.68));
      place(px,py,body*.166,-.14,()=>{
        const tail=-w/(body*.166);
        path([[0,-.58],[tail*.67,-.19],[tail*.58,.01],[tail,.26],[tail*.57,.35],[0,.58]],'#ff7b2a','#ae3f23',.09);
        path([[0,-.35],[tail*.83,.16],[0,.35]],'#ffef5b');
        oval(-.26,0,.53,.22,'#fff');
      });
      for(let i=0;i<8;i++){
        const k=(p*2+i*.126)%1;
        const u=px-k*body*.91,v=py+Math.sin(i*4)*body*.16;
        path([[u,v],[u-body*.2,v+body*.019]],null,i%2?'#fff4a2':'#fff',body*.019,false);
      }
    }
    function thunder(t){
      const p=range(t,0,282),q=range(t,impact,755);
      actor(origin,0,-body*.1*arc(p),-6*arc(p));
      const px=mix(x,tx,p),py=body*.22+height*.025-body*.085*arc(p);
      if(t>impact-60&&t<impact+210){
        const k=range(t,impact-60,impact),f=1-range(t,impact+100,impact+210);
        ctx.save();ctx.globalAlpha=f;
        for(let i=-1;i<=1;i++){
          const dx=body*.18*i;
          const line=[[tx+dx,py],[tx+dx-body*.13,mix(py,ty,.4*k)],[tx+dx+body*.046,mix(py,ty,.37*k)],[tx+dx-body*.058,mix(py,ty,.72*k)],[tx+dx+body*.10,mix(py,ty,.69*k)],[tx+dx*.84,mix(py,ty,k)]];
          for(const [w,c] of [[.081,'#4635b7'],[.054,'#7eefff'],[.023,'#fff']])path(line,null,c,body*w*(i?.6:1),false);
        }
        ctx.restore();
      }
      place(px,py,body*.35*range(t,0,116)*(1-q),0,()=>{
        const g=gradient(-.55,.32,'#bcb7f8','#3c2f72');
        path([[-.74,.35],[-1.26,.09,-.86,-.24],[-.77,-.58,-.4,-.46],[.07,-.87,.32,-.33],[.89,-.54,.87,-.12],[1.32,.19,.72,.35]],g,'#302053',.079);
        path([[-.74,-.12],[-.73,-.41,-.35,-.33],[.03,-.65,.15,-.37]],null,'#e2e8ff',.068,false);
        path([[.04,-.29],[-.22,.06],[.04,.06],[-.08,.36],[.28,-.05],[.08,-.05]],'#ffed58','#2f2449',.04);
      });
    }
    function blaze(t){
      const p=range(t,58,impact),q=range(t,500,760),reachX=mix(startX,tx,p);
      actor(origin,-body*.087*arc(range(t,0,704)),0,-8*arc(range(t,0,704)));
      if(!p||q===1)return;
      const from=mix(startX,reachX,q);
      const axis=a=>mix(y,ty,a)+Math.sin(t*.024-a*9)*body*.038;
      function tongue(radius,color,outline){
        const pts=[];
        for(const side of [1,-1]){
          for(let i=0;i<=30;i++){
            const k=(side>0?i:30-i)/30;
            const turbulence=.84+.16*Math.sin(i*1.63+t*.054)+.12*Math.sin(t*.041-i);
            const h=body*radius*(.34+.74*k)*turbulence*Math.min(1,k*12,(1-k)*12)*(1-q);
            pts.push([mix(from,reachX,k),axis(k)+side*h]);
          }
        }
        path(pts,color,outline,body*.017);
      }
      tongue(.255,'#f54b0b','#b83308');tongue(.187,'#ffab09');tongue(.104,'#fff696');
      for(let i=0;i<13;i++){
        const k=(t*.0026+i*.0769)%1,r=body*(.014+.013*(i%3))*(1-q);
        oval(mix(from,reachX,k),axis(k)-body*(.035+.19*k+.086*Math.cos(i*10)),r*1.4,r,'#fff577','#fb5906',r*.35);
      }
    }
    const draw={jelly:bounce,giant:punch,star:stars,diver:bubbles,miner:dig,astro:rocket,storm:thunder,flame:blaze}[move.id];
    return t=>{
      ctx.clearRect(0,0,width,height);
      draw(t);
      const k=range(t,impact,impact+332);
      if(k>0&&k<1){
        const force=move.id==='giant'?1.55:1;
        const up=move.id==='miner'||move.id==='diver';
        actor(target,body*(up?.025:.092)*arc(k)*force,-body*(up?.145:.03)*arc(k),8*Math.sin(k*pi*1.6)*(1-k)*force);
        const r=body*(move.special?.51:.39);
        oval(endX,ty,r*k,r*k,null,tint,body*.052*(1-k));
        if(k<.47)star(endX,ty,r*.68*arc(k/.47),.16,'#fff9bbe6',tint,9);
        scatter(endX,ty,r*1.23,k,tint);
      }
    };
  }

  async function play({move,hit,origin,target,layer,reduced,later,onImpact}){
    let raf=0,landed=false;
    const canvas=document.createElement('canvas');
    canvas.className='raidCanvas';
    layer.append(canvas);
    const impact=times[move.id];
    function land(){
      if(landed)return;
      landed=true;
      onImpact();
      const badge=document.createElement('b');
      badge.className='raidLoss';
      badge.textContent='−'+hit.dealt;
      layer.append(badge);
      if(!reduced&&badge.animate)badge.animate([
        {transform:'translateY(25%) scale(.6)',opacity:.4},
        {transform:'translateY(-18%) scale(1.12)',opacity:1,offset:.32},
        {transform:'translateY(-40%) scale(1)',opacity:1}
      ],{duration:395,fill:'forwards'});
    }
    try{
      window.GameFX.play(move.sound);
      const paint=scene(canvas,origin,target,move,reduced);
      if(reduced||!paint){
        if(paint)paint(impact-28);
        land();await later(405);return;
      }
      const start=performance.now();
      const crosses=move.id==='jelly'||move.id==='astro';
      if(crosses)layer.parentElement.classList.add('rCrossing');
      function frame(){
        const time=performance.now()-start;
        if(time>=impact)land();
        if(time>=impact+195&&crosses)layer.parentElement.classList.remove('rCrossing');
        paint(time);
        if(time<impact+490)raf=requestAnimationFrame(frame);
      }
      frame();
      // 等待时间与动画帧分开，切换到后台也能完成结算。
      await later(impact+505);
    }catch{
      land();await later(405);
    }finally{
      cancelAnimationFrame(raf);
      layer.parentElement?.classList.remove('rCrossing');
      land();
      for(const node of [origin,target])node.style.removeProperty('transform');
      origin.style.removeProperty('clip-path');
      layer.replaceChildren();
    }
  }
  window.RaidFX=Object.freeze({play});
})();
