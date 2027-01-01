(() => {
  'use strict';
  // 机身、叶片、吊索和抓手都是独立部件，坐标来自同一张 1536 × 1024 的游戏原画。
  const sprite='./art/dudu.webp';
  function markup(){
    const part=cls=>'<img alt="" class="'+cls+'" draggable="false" src="'+sprite+'">';
    return '<div id="duPlane">'+part('duHull')+part('duRotor')+
        '<div id="duCable"></div>'+part('duGrab')+
        '<div class="duLight"></div></div>'+window.Escorts.markup();
  }

  function setup(scene){
    const $=s=>scene.querySelector(s);
    const plane=$('#duPlane'),foe=$('#duDoctor'),wings=[$('.wingOne'),$('.wingTwo')];
    const layer=$('#duFx'), flying=new Set(),timers=new Map();
    const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
    const xy=(node,x=.5,y=.5)=>{
      const r=node.getBoundingClientRect(),p=scene.getBoundingClientRect();
      return [r.x-p.x+r.width*x,r.y-p.y+r.height*y];
    };
    const play=name=>window.GameFX.play(name);
    const sleep=t=>new Promise(resolve=>{
      const id=setTimeout(()=>{timers.delete(id);resolve();},t);
      timers.set(id,resolve);
    });
    const move=(node,frames,duration,delay=0,easing='linear')=>{
      if(!node.animate || reduce())return;
      const a=node.animate(frames,{duration,delay,easing,fill:'backwards'});
      flying.add(a);
      a.onfinish=()=>flying.delete(a);
    };
    function spot(cls,x,y,txt=''){
      const node=document.createElement('i');
      node.className=cls;
      node.textContent=txt;
      node.style.left=x+'px';node.style.top=y+'px';
      layer.appendChild(node);
      return node;
    }
    function burst(x,y,big){
      const n=big?26:13;
      const reach=Math.min(scene.clientWidth*.15,scene.clientHeight*.45)*(big?1.4:1);
      for(let j=0;j<n;j++){
        const ang=j*2*Math.PI/n;
        const d=reach*(.5+Math.random()*.55);
        const p=spot('duBurst duB'+(j%3),x,y,j%2?'✦':'');
        move(p,Array.from({length:13},(_,i)=>{
          const t=i/12;
          return {transform:'translate('+Math.cos(ang)*d*t+'px,'+(Math.sin(ang)*d*t+d*t*t*.34)+'px) rotate('+(t*200)+'deg) scale('+(1.2-.7*t)+')',opacity:Math.min(1,(1-t)*2)};
        }),530+Math.random()*150);
        p.style.opacity=0;
      }
    }
    function shot(start,end,cls,bend,duration,delay){
      const p=spot('duShot '+cls,...start);
      const [dx,dy]=end.map((v,i)=>v-start[i]);
      const curve=Array.from({length:20},(_,i)=>{
        const t=i/19;
        return {transform:'translate('+dx*t+'px,'+(dy*t+4*bend*t*(1-t))+'px) rotate('+360*t+'deg) scale('+(.72+Math.sin(Math.PI*t)*.4)+')',opacity:i===0||i===19?0:1};
      });
      p.style.opacity=0;
      move(p,curve,duration,delay);
    }
    function grab(target){
      const tip=xy(plane,.936,.192),palm=xy(plane,.936,.314);
      const x=target[0]-palm[0],y=target[1]-palm[1];
      const line=$('#duCable');
      const grabber=[];
      const frames=Array.from({length:23},(_,i)=>{
        const r=Math.min(1,Math.sin(Math.PI*i/22)*1.08);
        const dx=x*r,dy=y*r+palm[1]-tip[1];
        grabber.push({transform:'translate('+dx+'px,'+(y*r)+'px)'});
        return {height:Math.hypot(dx,dy)+'px',transform:'rotate('+(-Math.atan2(dx,dy))+'rad)'};
      });
      move(line,frames,730);
      move($('.duGrab'),grabber,730);
      shot(target,palm,'duIce',0,290,440);
    }
    async function fire(k){
      const big=k===5,hook=k===1||k===3;
      play(big?'comet':hook?'cable':k===2?'bubble':'pea');
      if(reduce()){await sleep(310);return;}
      const to=xy(foe,.42,.51),origin=xy(plane,.843,.444);
      const arc=scene.clientHeight*.18;
      if(hook)grab(to);
      if(k===2 || big){
        wings.forEach((wing,i)=>{
          const start=xy(wing,.8,.45);
          const offset=(to[0]-start[0])*.36;
          move(wing,[{transform:'none'},{transform:'translate('+offset+'px,'+(to[1]-start[1])*.32+'px)'},{transform:'none'}],800,0,'ease-in-out');
          shot(start,to,'duIce',i===0?-arc:arc,420,i*75);
        });
      }
      if(!hook && k!==2){
        const count=big?5:k===4?3:1;
        move(plane,[{transform:'translateX(0)'},{transform:'translateX(-6%) rotate(-4deg)',offset:.25},{transform:'translateX(0)'}],490,0,'ease-out');
        for(let j=0;j<count;j++)shot(origin,to,big?'duSun':'duPod',(j-count/2)*arc*.56,400,j*70);
      }
      await sleep(hook?325:400);
      if(!scene.isConnected || !scene.closest('dialog[open]'))return;
      play(big?'unlock':'bite');
      move(foe,[{transform:'translateX(0)'},{transform:'translateX(9%) rotate(8deg)'},{transform:'translateX(-2%) rotate(-3deg)'},{transform:'none'}],420);
      burst(...to,big);
      const damage=spot('duMinus',...to,big?'−2':'−1');
      move(damage,[{transform:'scale(.5)'},{transform:'translateY(-80%) scale(1.2)',offset:.32},{transform:'translateY(-150%)',opacity:0}],720);
      damage.style.opacity=0;
      await sleep(755);
      layer.replaceChildren();
    }
    function reset(){
      for(const animation of flying)animation.cancel();
      flying.clear();
      for(const [id,done] of timers){clearTimeout(id);done();}
      timers.clear();
      layer.replaceChildren();
    }
    return {fire,reset};
  }
  window.Thrusters=Object.freeze({markup,setup});
})();
