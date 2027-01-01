(() => {
  'use strict';
  const shots=[
    {count:1, travel:480, gap:0, sound:'seed'},
    {count:2, travel:550, gap:0, sound:'bubble'},
    {count:1, travel:680, gap:0, sound:'takeoff'},
    {count:1, travel:865, gap:0, sound:'cable'},
    {count:3, travel:465, gap:130, sound:'cactus'},
    {count:5, travel:800, gap:88, sound:'comet'}
  ];
  // 从原画上单独取下长导弹，轨道和两个支架留在机身。两处共用同一条分界线。
  const rail=[[390,418],[530,418],[560,412],[590,411],[591,394],[596,384],
    [608,378],[622,381],[630,392],[634,408],[801,403],[805,387],
    [812,377],[825,375],[836,383],[842,401],[901,401],[940,390],[984,377],[1056,372]];
  const unloaded='polygon('+[[0,0],[390,0],...rail,[1056,860],[0,860]]
    .map(([x,y])=>100*x/1056+'% '+100*y/860+'%').join(',')+')';
  const colors=['#85ed26','#21d8ff','#ffb400','#ff4c86','#b681ff'];
  const pi=Math.PI, clamp=x=>Math.max(0,Math.min(1,x));
  const mix=(a,b,t)=>a+(b-a)*t;
  const markup=()=>`<div class="msShip">
    <div class="msHover"><i></i><i></i><i></i></div>
    <img class="msHull" src="./art/missile.webp" alt="" draggable="false">
  </div>`;

  // 曲线按当前战场尺寸计算。导弹沿切线转向，尾迹只经过已飞过的位置。
  function path(step,index,x,y,tx,ty,height,r,vertical){
    const dx=tx-x, dy=ty-y;
    if(vertical){
      const top=Math.max(r*.86,y-height*.32)+(step===5?index*r*.08:0);
      const mid=x+dx*.48;
      return t=>{
        if(t<.5){
          const p=2*t;
          return [mix(x,mid,p*p),mix(top,y,(1-p)**2)];
        }
        const p=t*2-1;
        return [mix(tx,mid,(1-p)**2),mix(top,ty,p*p)];
      };
    }
    if(step===3){
      const cx=x+dx*.52,cy=y+dy*.32;
      const loop=Math.min(dx*.29,height*.2,cy*.41);
      return t=>{
        if(t<.24)return [mix(x,cx,t/.24),mix(y,cy,t/.24)];
        if(t>.76)return [mix(cx,tx,(t-.76)/.24),mix(cy,ty,(t-.76)/.24)];
        const angle=(t-.24)*2*pi/.52;
        return [cx+loop*Math.sin(angle),cy-loop*(1-Math.cos(angle))];
      };
    }
    const bend=step===1?.18:step===4?(index-1)*.22:-.08;
    return t=>[x+dx*t,y+dy*t+height*4*bend*t*(1-t)];
  }
  function star(g,x,y,r,color,rotation=0,sides=5){
    g.beginPath();
    for(let k=0;k<2*sides;k++){
      const a=rotation+pi*k/sides, d=r*(k%2?(sides===4?.24:.49):1);
      g.lineTo(x+Math.sin(a)*d,y-Math.cos(a)*d);
    }
    g.closePath();
    g.fillStyle=color;g.fill();
    g.lineWidth=r*.1;g.strokeStyle='#fff7b8';g.stroke();
  }
  function longRocket(g,art,scale){
    g.scale(scale,scale);g.translate(-715,-357);
    g.beginPath();g.moveTo(390,265);for(const point of rail)g.lineTo(...point);
    g.lineTo(1056,265);g.closePath();g.clip();
    g.drawImage(art,0,0,1056,860);
  }
  // 叶片尾翼、金色卡扣和笑脸都随小导弹一起转向。
  function rocket(g,curve,t,r,color,art,baseScale){
    const [x,y]=curve(t), [ax,ay]=curve(t-.002);
    g.save();
    for(let i=1;i<=10;i++){
      const p=i/10, a=t-.3*(1-p);
      if(a<=.03)continue;
      const [u,v]=curve(a-.03), [w,h]=curve(a);
      g.beginPath();g.moveTo(u,v);g.lineTo(w,h);
      g.globalAlpha=.22+p*.46;g.lineWidth=r*.39*p;
      g.strokeStyle=color;g.stroke();
      g.lineWidth=r*.16*p;g.strokeStyle='#fff8b4';g.stroke();
      if(i%3===1)star(g,w,h+r*(i%2?.33:-.34),r*.14,'#fff',t*pi,4);
    }
    g.globalAlpha=1;
    g.translate(x,y);g.rotate(Math.atan2(y-ay,x-ax));
    if(art){
      const scale=mix(baseScale,r/260,clamp(t*2.6));
      g.beginPath();g.moveTo(-260*scale,-27*scale);g.lineTo(-260*scale,27*scale);
      g.lineTo((-438+40*Math.sin(t*55))*scale,0);g.closePath();
      g.fillStyle='#fff686';g.fill();g.strokeStyle=color;g.lineWidth=12*scale;g.stroke();
      g.rotate(.04);longRocket(g,art,scale);g.restore();return;
    }
    const scale=r/50*Math.min(1,.28+t*5,.44+(1-t)*6);
    g.scale(scale,scale);
    function shape(d,fill,edge='#14384c',line=3){
      const p=new Path2D(d);
      if(fill){g.fillStyle=fill;g.fill(p);}
      if(edge){g.strokeStyle=edge;g.lineWidth=line;g.stroke(p);}
    }
    const tail=-74-11*Math.sin(50*t);
    shape('M-33 -10 Q-51 -15 '+tail+' 0 Q-53 15 -33 10Z','#ffab1c','#ffec80',3);
    shape('M-34 -6 L-65 0 L-34 6Z','#fff',null);
    shape('M-7 -11 Q-24 -34 -46 -28 Q-45 -7 -26 -5 M-7 11 Q-24 34 -46 28 Q-45 7 -26 5',color);
    shape('M-29 -10 L-39 -11 L-39 11 L-29 10Z','#f79815');
    shape('M-29 -13 Q17 -31 45 0 Q17 31 -29 13Z','#fffdf2');
    shape('M-27 5 Q-12 18 25 6 Q2 21 -27 11Z','#b6d7eb',null);
    shape('M16 -16 Q35 -14 47 0 Q35 14 16 16 Q24 0 16 -16Z',color);
    shape('M23 -10 Q31 -8 36 -4 M-30 -10 L-30 10',null,'#fffbd0',4);
    shape('M-27 -13 L-27 13',null,'#ffbf23',5);
    shape('M-16 -4 v3 M4 -4 v3 M-11 4 Q-6 10 -1 4',null,'#193653',4);
    g.restore();
  }
  function impact(g,x,y,r,t,big){
    if(t<0||t>1)return;
    g.save();
    const p=1-(1-t)**3;
    g.globalAlpha=1-t*t;
    if(t<.61){
      g.beginPath();g.arc(x,y,r*p,0,2*pi);
      g.strokeStyle='#fff9bf';g.lineWidth=r*.11*(1-t/.61);g.stroke();
      star(g,x,y,r*.89*Math.sin(pi*t/.61),'#ffb423',t,9);
      star(g,x,y,r*.58*Math.sin(pi*t/.61),'#fffce6',-t,8);
    }
    const n=big?22:12;
    for(let i=0;i<n;i++){
      const a=i*2*pi/n+.24,d=r*(1.05+.33*(i%3))*p;
      const u=x+d*Math.cos(a),v=y+d*Math.sin(a)+r*.42*t*t;
      star(g,u,v,r*(i%2?.15:.25)*(1-.69*t),i%2?colors[i%5]:'#fff352',t*4+i,i%2?4:5);
    }
    const size=r*(big?1.13:1.28);
    g.font='1000 '+size+'px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';
    g.strokeStyle='#b34409';g.lineWidth=size*.14;g.fillStyle='#fffba2';
    const text=big?'−2':'−1';
    g.strokeText(text,x,y-r*.93*p);g.fillText(text,x,y-r*.93*p);
    g.restore();
  }
  function animation(canvas,ship,hull,foe,step,still){
    const g=canvas.getContext('2d');
    if(!g)return null;
    const {count,travel,gap}=shots[step];
    const big=step===5, large=step!==2&&!big&&hull.complete&&hull.naturalWidth>0;
    return ms=>{
      const box=canvas.getBoundingClientRect(), a=ship.getBoundingClientRect(), b=foe.parentElement.getBoundingClientRect();
      const {width:w,height:h}=box;
      if(!w||!h)return;
      const ratio=Math.min(2,window.devicePixelRatio||1,2440/w);
      if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
        canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
      }
      g.setTransform(ratio,0,0,ratio,0,0);
      g.clearRect(0,0,w,h);g.lineCap=g.lineJoin='round';
      const tx=b.left-box.left+b.width*.44,ty=b.top-box.top+b.height*.52;
      const body=Math.min(b.width,b.height),r=Math.min(w*.08,h*.17)*(big?.72:count>1?.83:1);
      const age=ms-travel;
      if(large){
        const loaded=clamp(age/248);
        hull.style.clipPath=loaded<1?unloaded:'';
        if(loaded>0&&loaded<1){
          g.save();g.globalAlpha=loaded;
          g.translate(a.left-box.left+a.width*(.677-.095*(1-loaded)),a.top-box.top+a.height*.415);
          longRocket(g,hull,a.width/1056);g.restore();
        }
      }
      for(let i=0;i<count;i++){
        const t=(ms-i*gap)/travel;
        if(t<=0||t>=1)continue;
        const vertical=step===2||big||(step===1&&i===1);
        const payload=large&&i===0;
        const x=a.left-box.left+a.width*(vertical?.235:payload?.677:.926);
        const y=a.top-box.top+a.height*(vertical?.068:.415);
        const endX=tx+(big?(i-2)*body*.11:0),endY=ty+(step===1?(.5-i)*body*.2:0);
        const curve=path(step,i,x,y,endX,endY,h,r,vertical);
        if(t<.32)star(g,x,y,r*.85*Math.sin(pi*t/.32),'#fff97a',t*2,8);
        rocket(g,curve,t,r,colors[(big?i:step===2?0:step+i)%5],payload?hull:null,a.width/1056);
      }
      if(!still){
        const kick=Math.sin(clamp(ms/300)*pi),hit=Math.sin(clamp(age/430)*pi);
        hull.style.transform=step===2||big?
          'translateY('+kick*3+'%)':'translateX('+(-kick*4)+'%) rotate('+(-kick*3)+'deg)';
        foe.style.transform='translateX('+hit*(big?13:7)+'%) rotate('+hit*(big?12:6)+'deg)';
      }
      impact(g,tx,ty,Math.min(h*.24,body*(big?.43:.31)),still?.26:age/(550+gap*(count-1)),big);
    };
  }
  function setup(scene){
    const ship=scene.querySelector('.msShip'),foe=scene.querySelector('#duDoctor');
    const layer=scene.querySelector('#duFx'),hull=scene.querySelector('.msHull');
    let stop;
    const reset=()=>stop?.();
    function fire(step){
      reset();
      if(!shots[step]||!ship||!foe||!hull||!layer)return Promise.resolve();
      const {count,travel,gap,sound}=shots[step];
      const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
      const canvas=document.createElement('canvas');
      canvas.className='msAir';layer.append(canvas);
      return new Promise(done=>{
        let frame,timer,landed=false;
        // 切换关卡或机甲时只清掉本次特效，不清空共用的场景层。
        stop=()=>{
          clearTimeout(timer);cancelAnimationFrame(frame);
          canvas.remove();hull.style.clipPath='';hull.style.transform='';foe.style.transform='';
          stop=null;done();
        };
        const paint=animation(canvas,ship,hull,foe,step,still);
        const start=performance.now();
        function tick(){
          if(!canvas.isConnected){reset();return;}
          const t=performance.now()-start;
          if(t>=travel&&!landed){landed=true;window.GameFX.play(step===5?'unlock':'bite');}
          paint(t);frame=requestAnimationFrame(tick);
        }
        window.GameFX.play(sound);
        timer=setTimeout(reset,still||!paint?370:travel+gap*(count-1)+555);
        if(still)paint?.(travel*.65);
        else if(paint)tick();
      });
    }
    return {fire,reset};
  }
  // 闯关合击沿用同一枚叶翼小导弹，轨迹和伤害结算交给主线。
  const launchSmall=(g,curve,t,r,color)=>rocket(g,curve,t,r,color,null,0);
  window.Missiles=Object.freeze({markup,setup,launchSmall});
})();
