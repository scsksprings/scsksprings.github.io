// 闯关、混合战场、机甲练习和试招共用同一套机甲动画。命中结算由各自的战斗规则处理。
(() => {
  'use strict';
  const colors=[['#29d9ff','#ff6351','#ffcc13'],['#ff3c24','#ff9c1a','#ff3c24','#ff9c1a'],
    ['#ff305e','#ff9a12','#ffec1e','#21e2ff','#b773ff']];
  function seed(g,curve,t,size,rank){
    const [x,y]=curve(t);
    g.save();
    for(let i=1;i<7;i++){
      if(t<i*.027)break;
      const [px,py]=curve(t-i*.027);
      g.fillStyle=i%2?['#c6ff47','#53ffff','#ffe145'][rank-1]:'#fffeba';
      g.beginPath();
      g.arc(px,py,size*(7-i)*.062,0,2*Math.PI);
      g.fill();
    }
    g.translate(x,y);
    g.rotate(4*t);
    g.scale(size/40,size/40);
    if(rank===3){
      // 金色太阳炮弹，在绿色叶片外面加八道光芒。
      g.save();
      g.fillStyle='#ffb311';g.strokeStyle='#fffc95';g.lineWidth=2;
      for(let n=0;n<8;n++){
        g.rotate(Math.PI/4);
        g.beginPath();g.moveTo(-8,15);g.lineTo(0,31);g.lineTo(8,15);g.fill();g.stroke();
      }
      g.restore();
    }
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
    glow.addColorStop(.7,['#92e216','#2affe4','#ffc107'][rank-1]);
    glow.addColorStop(1,['#44ac0a','#0fafba','#ff7500'][rank-1]);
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
  function trail(g,curve,t,r,color){
    g.save();
    g.beginPath();
    for(let i=0;i<=16;i++){
      const point=curve(Math.max(0,t-(16-i)*.027));
      if(i)g.lineTo(...point);else g.moveTo(...point);
    }
    g.globalAlpha=.76;g.lineWidth=r*.32;g.strokeStyle=color;g.stroke();
    g.lineWidth=r*.095;g.strokeStyle='#fffddb';g.stroke();
    g.restore();
  }
  async function fire({team,rank=1,combo,origin,target,layer,motion}){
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
      const sx=ship.left-box.left+ship.width*(rank>1?.88:missile?.91:.84);
      const sy=ship.top-box.top+ship.height*(missile?.37:rank===1?.44:.52);
      const body=Math.min(foe.width,foe.height);
      const tx=foe.left-box.left+foe.width*.5, ty=foe.bottom-box.top-body*.55;
      const r=Math.max(13,Math.min(54,body*.37,ship.width*.2));
      const arc=Math.min(sy*.42,Math.max(26,Math.abs(tx-sx)*.16),box.height*.16);
      const travel=missile?505:405, gap=rank===1?80:64, count=rank+(combo?2:0);
      const paths=Array.from({length:count},(_,i)=>{
        const spread=count===1?0:i/(count-1)-.5;
        const bend=rank===1?arc*(missile?[1,.49,.78]:[.52,.86,.21])[i]:
          arc*((missile?.62:.32)-spread*(rank===3?2.5:1.8));
        const muzzle=sy+(rank===1?0:spread*ship.height*.19);
        const aim=ty+(rank===1?(i===0?0:i===1?.1:-.1):spread*.42)*body;
        return t=>[sx+(tx-sx)*t,muzzle+(aim-muzzle)*t-bend*4*t*(1-t)];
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
              const color=colors[rank-1][i];
              if(rank>1)trail(g,curve,t,r,missile?color:rank===3?'#ffa609':'#18ccbf');
              if(missile)window.Missiles.launchSmall(g,curve,t,r,color);
              else seed(g,curve,t,r,rank);
            }else if((t-1)*travel<215){
              sparkle(g,...curve(1),r*(1+.15*(rank-1)),(t-1)*travel/215);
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
