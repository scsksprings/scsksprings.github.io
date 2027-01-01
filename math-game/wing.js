// 机甲和植物各有一条弹道，共用同一个目标。只画合击，不碰题目、体力或奖励。
(() => {
  'use strict';
  const colors=['#29d9ff','#ff6351','#ffcc13'];
  function seed(g,curve,t,size){
    const [x,y]=curve(t);
    g.save();
    for(let i=1;i<7;i++){
      if(t<i*.027)break;
      const [px,py]=curve(t-i*.027);
      g.fillStyle=i%2?'#c6ff47':'#fffeba';
      g.beginPath();
      g.arc(px,py,size*(7-i)*.062,0,2*Math.PI);
      g.fill();
    }
    g.translate(x,y);
    g.rotate(4*t);
    g.scale(size/40,size/40);
    g.lineWidth=2.5;
    g.strokeStyle='#345914';
    for(const sign of [-1,1]){
      g.save();g.scale(sign,1);
      g.fillStyle='#9dea35';
      g.beginPath();g.moveTo(0,-10);g.quadraticCurveTo(1,-27,24,-27);
      g.quadraticCurveTo(22,-7,0,-10);g.fill();g.stroke();
      g.restore();
    }
    const glow=g.createRadialGradient(-7,-9,1,0,0,20);
    glow.addColorStop(0,'#fff');glow.addColorStop(.25,'#f5ff75');
    glow.addColorStop(.7,'#92e216');glow.addColorStop(1,'#44ac0a');
    g.fillStyle=glow;
    g.beginPath();g.arc(0,0,18,0,Math.PI*2);g.fill();g.stroke();
    g.restore();
  }
  function sparkle(g,x,y,r,fraction){
    g.save();g.translate(x,y);g.globalAlpha=1-fraction;
    g.strokeStyle='#fff';g.lineWidth=2;
    for(let i=0;i<9;i++){
      g.rotate(2*Math.PI/9);
      const d=r*(.4+fraction*(1.15+.45*(i%2))), w=r*.19*(1-fraction);
      g.beginPath();
      g.moveTo(-w,d);g.lineTo(0,d-2*w);g.lineTo(w,d);g.lineTo(0,d+2*w);
      g.closePath();g.fillStyle=i%2?'#ffcf11':'#e0ff56';g.fill();g.stroke();
    }
    g.restore();
  }
  async function fire({team,combo,origin,target,layer,motion}){
    const missile=team==='missile';
    window.GameFX.play(missile?'takeoff':'pea');
    if(!motion||!origin.animate)return;
    const canvas=document.createElement('canvas');
    let kick,frame;
    try{
      const box=layer.getBoundingClientRect(), ship=origin.getBoundingClientRect(), foe=target.getBoundingClientRect();
      const g=canvas.getContext('2d');
      if(!g||!box.width||!ship.width||!foe.width)return;
      const ratio=Math.min(2,window.devicePixelRatio||1,2400/box.width);
      canvas.width=Math.round(box.width*ratio);canvas.height=Math.round(box.height*ratio);
      canvas.className='wingFx';
      layer.append(canvas);
      g.scale(ratio,ratio);
      g.lineJoin=g.lineCap='round';
      const sx=ship.left-box.left+ship.width*(missile?.91:.84);
      const sy=ship.top-box.top+ship.height*(missile?.4:.44);
      const body=Math.min(foe.width,foe.height);
      const tx=foe.left-box.left+foe.width*.5, ty=foe.bottom-box.top-body*.55;
      const r=Math.max(13,Math.min(54,body*.37,ship.width*.2));
      const arc=Math.min(sy*.42,Math.max(26,Math.abs(tx-sx)*.16),box.height*.16);
      const travel=missile?505:405, gap=80, count=combo?3:1;
      const paths=Array.from({length:count},(_,i)=>{
        const bend=arc*(missile?[1,.49,.78]:[.52,.86,.21])[i];
        return t=>[sx+(tx-sx)*t,sy+(ty-sy+(i?i===1?1:-1:0)*body*.1)*t-bend*4*t*(1-t)];
      });
      kick=origin.animate([{transform:'none'},{transform:'translateX(-6%) rotate(-4deg)',offset:.25},{transform:'none'}],
        {duration:360,easing:'ease-out'});
      const start=performance.now();
      const span=travel+gap*(count-1)+215;
      await new Promise(resolve=>{
        // 即使浏览器在切换标签时暂停绘制，也不让答题一直锁住。
        const timer=setTimeout(resolve,span+80);
        function draw(now){
          const time=now-start;
          if(time>=span||!canvas.isConnected){clearTimeout(timer);resolve();return;}
          g.clearRect(0,0,box.width,box.height);
          paths.forEach((curve,i)=>{
            const t=(time-gap*i)/travel;
            if(t<=0)return;
            if(t<1){
              if(missile)window.Missiles.launchSmall(g,curve,t,r,colors[i]);
              else seed(g,curve,t,r);
            }else if((t-1)*travel<215){
              sparkle(g,...curve(1),r,(t-1)*travel/215);
            }
          });
          frame=requestAnimationFrame(draw);
        }
        frame=requestAnimationFrame(draw);
      });
    }finally{
      cancelAnimationFrame(frame);
      kick?.cancel();
      canvas.remove();
    }
  }
  window.Wing=Object.freeze({fire});
})();
