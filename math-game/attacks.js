(() => {
  'use strict';

  // 每一串攻击共用一条时间线，坐标相对于特效层。消失前只清理这一串的元素。
  const flights = {
    nut:   {ms:405,size:1.41,sound:'bite'},
    radish:{ms:430,size:1.34,sound:'ice'},
    bell:  {ms:410,size:1.18,sound:'seed'},
    cuke:  {ms:355, size:1.18, sound:'bite'},
    pea:   {ms:345, size:.82, sound:'pea'},
    ice:   {ms:400, size:1.12, sound:'ice'},
    berry: {ms:455, size:1.23, sound:'bubble'},
    lotus: {ms:444, size:1.36, sound:'lotus'},
    cactus:{ms:345, size:1.20, sound:'cactus'},
    dragon:{ms:385, size:1.52, sound:'dragon'},
    bamboo:{ms:348, size:1.25, sound:'bamboo'}
  };
  const jaw = '<path d="M7 50Q9 5 50 11Q81 13 93 43Q45 34 7 50Z" fill="#82ce24" stroke="#225323" stroke-width="5"/><path d="M23 43Q54 34 91 42L79 58 69 43 58 56 50 42 40 54Z" fill="#fffdd4" stroke="#36551b" stroke-width="3"/><path d="M21 31Q31 17 49 18" stroke="#f4ff97" stroke-width="6" stroke-linecap="round" fill="none"/>';
  // 巨瓜王的上下颚沿屏幕边缘合拢，保留中间的目标。两颚用同一块金甲。
  const teeth=Array.from({length:11},(_,i)=>{
    const x=50+i*90, y=139+(i%2)*32;
    return '<path d="M'+(x-44)+' 67L'+(x-5)+' '+y+'Q'+x+' '+(y+7)+' '+(x+5)+' '+y+'L'+(x+44)+' 67Z" fill="#fffdde" stroke="#98380e" stroke-width="6"/>'+
      '<path d="M'+(x-31)+' 83L'+x+' '+(y-8)+'L'+(x-9)+' 86Z" fill="#ffcb63"/>';
  }).join('');
  const goldJaw='<svg viewBox="0 0 1000 180" preserveAspectRatio="none">'+teeth+
    '<path d="M-10 -8H1010V86Q500 48 -10 86Z" fill="#ee880a" stroke="#86370c" stroke-width="8"/>'+
    '<path d="M-10 5H1010V57Q500 31 -10 57Z" fill="#ffcf28"/>'+
    '<path d="M-10 56Q500 27 1010 56" fill="none" stroke="#fff5a6" stroke-width="10"/>'+
    '<path d="M404 5L460 32L500 -3L540 32L596 5L564 69L500 83L436 69Z" fill="#ffdd3c" stroke="#a85206" stroke-width="7"/>'+
    '<path d="M500 10L538 44L500 76L462 44Z" fill="#30e9bd" stroke="#157270" stroke-width="6"/>'+
    '<path d="M500 15L528 42H472Z" fill="#dcffff"/></svg>';
  const snow = Array.from({length:6},(_,i)=>'<path transform="rotate('+60*i+' 50 50)" d="M50 50V7M34 16 50 31 66 16"/>').join('');
  const petals = Array.from({length:6},(_,i)=>'<path transform="rotate('+60*i+' 50 50)" d="M50 50Q20 32 50 2Q80 32 50 50Z"/>').join('');
  const art = {
    nut:'<svg viewBox="0 0 100 100"><path d="M50 4L94 24Q97 78 50 97Q3 78 6 24Z" fill="#00afad" stroke="#73400f" stroke-width="6"/><path d="M50 12L86 29Q85 66 50 89Q15 66 14 29Z" fill="none" stroke="#ffe76c" stroke-width="8"/><path d="M50 24L69 48L50 75L31 48Z" fill="#ffcd39" stroke="#ffeeca" stroke-width="4"/></svg>',
    radish:'<svg viewBox="0 0 100 100"><g fill="none" stroke="#1774ba" stroke-width="14" stroke-linecap="round"><path d="M18 16C-36 73 150 27 72 15M21 60Q41 78 80 51M36 84Q48 95 67 79"/></g><path d="M18 16C-36 73 150 27 72 15M21 60Q41 78 80 51M36 84Q48 95 67 79" stroke="#b3ffff" stroke-width="8" fill="none" stroke-linecap="round"/></svg>',
    bell:'<svg viewBox="0 0 100 100"><path d="M50 3L64 33L97 38L72 60L78 95L50 78L22 95L28 60L3 38L36 33Z" fill="#ffe459" stroke="#912568" stroke-width="6" stroke-linejoin="round"/><path fill="#ff99e8" d="M50 24L62 50L50 73L38 50Z"/></svg>',
    lotus:'<svg viewBox="0 0 100 100" stroke-linejoin="round"><g transform="rotate(30 50 50)" fill="#ff7cbd" stroke="#ac286c" stroke-width="4">'+petals+'</g>'+
      '<g transform="translate(10 10) scale(.8)" fill="#ffe2f3" stroke="#fa589d" stroke-width="4">'+petals+'</g>'+
      '<circle cx="50" cy="50" r="15" fill="#ffdc39" stroke="#ce7108" stroke-width="4"/><circle cx="46" cy="45" r="5" fill="#fffbe1"/></svg>',
    cactus:'<svg viewBox="0 0 100 100" stroke-linejoin="round"><path d="M38 50Q8 19 3 34L13 50 3 66Q9 80 38 50Z" fill="#55de61" stroke="#126037" stroke-width="5"/>'+
      '<path d="M28 50L39 27 98 50 39 73Z" fill="#ffce2d" stroke="#793d03" stroke-width="5"/><path d="M35 50L42 34 85 50Z" fill="#fffca8"/><path d="M35 50H85L43 67Z" fill="#ff9738"/></svg>',
    dragon:'<svg viewBox="0 0 100 100" stroke-linejoin="round"><path d="M17 10Q45 30 65 21Q98 21 98 51C97 75 78 89 54 82Q40 78 8 85L28 64Q11 62 0 34L36 42Z" fill="#fa4920" stroke="#a12014" stroke-width="5"/>'+
      '<path d="M23 47L52 50 40 32Q86 22 89 51Q90 80 43 71L51 63Z" fill="#ffb920"/><circle cx="68" cy="52" r="15" fill="#fff589"/><ellipse cx="73" cy="45" rx="7" ry="5" fill="white"/></svg>',
    bamboo:'<svg viewBox="0 0 100 100" stroke-linejoin="round"><path d="M49 2H85L60 39 89 36 19 98 39 57 10 61Z" fill="#ffda25" stroke="#4435a4" stroke-width="6"/>'+
      '<path d="M54 9H70L47 45 66 43 36 72 48 50 27 53Z" fill="white"/></svg>',
    cuke:'<svg viewBox="0 0 100 100"><g class="vine-top">'+jaw+'</g><g class="vine-low"><g transform="translate(0 100) scale(1 -1)">'+jaw+'</g></g></svg>',
    ice:'<svg viewBox="0 0 100 100" fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#057dca" stroke-width="14">'+snow+'</g><g stroke="#edffff" stroke-width="8">'+snow+'</g><path d="M50 27 70 39 70 61 50 73 30 61 30 39Z" fill="#75ecff" stroke="#fff" stroke-width="5"/></svg>',
    berry:'<svg viewBox="0 0 100 100"><path d="M25 44Q26 22 50 35Q76 22 75 44Q71 68 50 76Q30 68 25 44Z" stroke="#aa2a62" stroke-width="4" fill="#ff5685"/><path d="M31 21 46 27 50 14 56 27 69 21 62 35 73 42 55 40 49 48 44 39 27 42 39 34Z" fill="#bff65e" stroke="#3b7b20" stroke-width="3"/><path d="M39 49v4m21-4v4M50 58v4" stroke="#fff79d" stroke-width="4" stroke-linecap="round"/></svg>'
  };
  const pause = ms => new Promise(resolve=>setTimeout(resolve,ms));
  const pose = (x,y,scale=1,angle=0) =>
    'translate('+x+'px,'+y+'px) rotate('+angle+'deg) scale('+scale+')';

  async function fire({hero,rank,origin,target,layer,win=false,motion=true}={}) {
    const type=Object.prototype.hasOwnProperty.call(flights,hero)?hero:'cuke';
    const count=Number.isInteger(rank)&&rank>=1&&rank<=5?rank:1;
    const {ms,size,sound}=flights[type];
    const animations=[], timers=[];
    let group;
    try {
      const box=layer.getBoundingClientRect();
      const a=origin.getBoundingClientRect(), b=target.getBoundingClientRect();
      const body=Math.min(b.width,b.height);
      const arm=Math.min(a.width,a.height);
      const unit=Math.max(18,Math.min(78,body*.27,arm*.33));
      // 反攻时守关植物站在右侧，出手点、尾迹、后坐力与受击方向一起反转。
      const dir=b.left+b.width/2<a.left+a.width/2?-1:1;
      const x0=a.left-box.left+a.width/2+dir*arm*.27, y0=a.bottom-box.top-arm*.53;
      const x1=b.left-box.left+b.width/2, y1=b.bottom-box.top-body*.52;
      const power=1+(count-1)*.15;
      const moving=motion&&!!layer.animate&&arm>0&&body>0;
      group=document.createElement('div');
      group.className='boss-fx fx-'+type+' tier-'+count;
      group.setAttribute('aria-hidden','true');
      layer.append(group);
      function spot(name,x,y,w) {
        const el=document.createElement('span');
        el.className=name;
        Object.assign(el.style,{width:w+'px',height:w+'px',left:x-w/2+'px',top:y-w/2+'px'});
        group.append(el);
        return el;
      }
      const play=()=>window.GameFX?.play?.(sound);
      if(!moving){
        play();
        if(count>=4)evolution(0);
        for(let i=0;i<count;i++){
          const mark=spot('fx-bolt',x1+(i-(count-1)/2)*unit,y1,unit*.88);
          mark.innerHTML=art[type]||'';
        }
        await pause(430);
        return;
      }
      function tween(el,frames,delay,duration,fill='both'){
        animations.push(el.animate(frames,{delay,duration,fill}));
      }

      function evolution(impact){
        if(type==='cuke'&&count===5){
          for(const side of [-1,1]){
            const plate=document.createElement('span');
            plate.className='fx-jaw '+(side===1?'fx-lower':'fx-upper');
            plate.innerHTML=goldJaw;
            group.append(plate);
            if(moving){
              const travel=n=>'translateY('+side*n+'%)';
              tween(plate,[{transform:travel(106),opacity:0},
                {transform:travel(58),opacity:1,offset:.23},
                {transform:travel(66),opacity:1,offset:.50},
                {transform:travel(0),opacity:1,offset:.66},
                {transform:travel(7),opacity:.95,offset:.73},
                {transform:travel(103),opacity:0}],impact-462,700);
            }else plate.style.height='10%';
          }
          return;
        }
        // 以每株植物自己的攻击图案围住受击点。烈焰巨瓜的火球沿半圈向外飞溅。
        const flame=type==='cuke';
        const dots=flame?7:count===5?8:5;
        const w=Math.min(unit*(flame?1.38:.84),body*.29);
        for(let i=0;i<dots;i++){
          const theta=flame?(-.86+i*1.72/(dots-1))*Math.PI:2*Math.PI*i/dots;
          const icon=spot('fx-bolt fx-orbit',x1,y1,w);
          icon.innerHTML=art[flame?'dragon':type]||'';
          const rotate=flame||type==='dragon'||type==='cactus';
          function around(radius,angle,size){
            return pose(body*radius*Math.cos(angle),body*radius*Math.sin(angle)*.84,size,rotate?angle*180/Math.PI:0);
          }
          const ring=flame?1.05:.58;
          if(moving)tween(icon,[
            {opacity:0,transform:around(.08,theta,.25)},
            {opacity:1,transform:around(ring*.76,theta,1),offset:.34},
            {opacity:.96,transform:around(ring,theta+(flame?0:.47),1),offset:.64},
            {opacity:0,transform:around(ring*1.4,theta+(flame?0:.97),.35)}
          ],impact-108,426);
          else icon.style.transform=around(.50,theta,.83);
        }
      }

      // 沿着弹道延展的藤蔓，命中后收回。上下两片叶子在咬合时合拢。
      function vine(points,bolt,launch){
        const paths=spot('fx-vine',box.width/2,box.height/2,box.width);
        paths.style.top='0';
        paths.style.height=box.height+'px';
        const d='M'+points.map(([x,y])=>x+' '+y).join(' L');
        const width=unit*.20;
        paths.innerHTML='<svg><path d="'+d+'" pathLength="100" stroke="#236422" stroke-width="'+width+'"/><path d="'+d+'" pathLength="100" stroke="#b7ef50" stroke-width="'+width*.55+'"/></svg>';
        for(const branch of paths.querySelectorAll('path')){
          tween(branch,[{strokeDashoffset:100,opacity:0},{strokeDashoffset:96,opacity:1,offset:.04},
            {strokeDashoffset:0,opacity:1,offset:ms/(ms+185)},{strokeDashoffset:100,opacity:0}],launch,ms+185);
        }
        bolt.querySelectorAll('g.vine-top,g.vine-low').forEach((part,k)=>{
          tween(part,[{transform:'rotate('+(k?29:-29)+'deg)'},{transform:'rotate(0deg)'}],launch+ms-90,98);
        });
      }

      // 闪电沿折线逐段展开，分叉只亮一次。收尾跟着弹头淡出。
      function lightning(points,launch){
        const layer=spot('fx-lightning',box.width/2,box.height/2,box.width);
        layer.style.top='0';
        layer.style.height=box.height+'px';
        const d='M'+points.map(p=>p.join(' ')).join(' L');
        const width=Math.max(3,unit*.18);
        const ray=(path,color,w)=>'<path d="'+path+'" pathLength="100" stroke="'+color+'" stroke-width="'+w+'"/>';
        const branches=[6,14].map((k,j)=>{
          const [x,y]=points[k], direction=j?-1:1;
          const branch='M'+x+' '+y+' l'+unit*.55+' '+direction*unit*.39+' h'+(-unit*.29)+' l'+unit*.44+' '+direction*unit*.47;
          return ray(branch,'#7244e8',width*.67)+ray(branch,'#caffff',width*.35);
        }).join('');
        layer.innerHTML='<svg>'+ray(d,'#5731bc',width*1.7)+ray(d,'#4de6ff',width)+ray(d,'#ffffff',width*.53)+branches+'</svg>';
        layer.querySelectorAll('path').forEach((path,i)=>{
          const delay=i<3?0:ms*(i<5?.3:.7);
          tween(path,[{strokeDashoffset:100,opacity:0},{opacity:.98,offset:.08},
            {strokeDashoffset:0,opacity:1,offset:(ms-delay)/(ms-delay+150)},
            {strokeDashoffset:0,opacity:0}],launch+delay,ms-delay+150);
        });
      }

      function fly(bolt,points,launch,scale=1){
        const frames=points.map(([x,y],k)=>{
          const [u,v]=points[Math.max(0,k-1)];
          const angle = type==='bell'?k*18:type==='radish'?20*Math.sin(k*.65):type==='ice'?k*16:type==='lotus'?k*12:
            type==='dragon'||type==='cactus'?Math.atan2(y-v,x-u)*180/Math.PI:0;
          return {transform:pose(x-x0,y-y0,scale*(.45+.55*Math.min(1,k/4)),angle),
            opacity:k===0?0:1,offset:k/20*ms/(ms+105)};
        });
        const [x,y]=points[20];
        const swell=type==='berry'?1.85:type==='lotus'||type==='dragon'?1.48:.58;
        frames.push({opacity:0,transform:pose(x-x0,y-y0,scale*swell,type==='lotus'?280:0)});
        tween(bolt,frames,launch,ms+105);
      }

      function burst(x,y,time,final){
        const width=unit*power*(final?1.65:1.18);
        const ring=spot('fx-ring',x,y,width);
        tween(ring,[{opacity:0,transform:'scale(.2)'},{opacity:.93,offset:.18},{opacity:0,transform:'scale(1.47)'}],time,280);
        for(let j=0;j<(final?10:6);j++){
          const r=Math.PI*2*j/(final?10:6)+.28;
          const reach=width*(.62+.20*(j%2));
          const bit=spot(j%3===0?'fx-glint':'fx-splinter',x,y,width*(j%3===0?.27:.15));
          tween(bit,[{opacity:0,transform:pose(0,0,.35)},{opacity:1,offset:.18},
            {opacity:0,transform:pose(Math.cos(r)*reach,Math.sin(r)*reach*.8,.85,160+j*34)}],time,285+j%3*35);
        }
        if(final&&type==='ice'){
          const frost=spot('fx-crystal',x1,y1,body*.95);
          tween(frost,[{opacity:0,transform:'scale(.5)'},{opacity:1,transform:'scale(1.06)',offset:.22},
            {opacity:.96,transform:'scale(1)',offset:.66},{opacity:0,transform:'scale(1.12)'}],time,win?230:395);
        }
        const kick=(final?.099:.054)*body*power;
        tween(target,[{transform:'none'},{transform:pose(dir*kick,-kick*.36,.96,dir*6),offset:.28},
          {transform:pose(-dir*kick*.3,0,1.02,-dir*3),offset:.73},{transform:'none'}],time,final?216:139,'none');
      }

      // 五连击也要给孩子留出看题的时间，四、五级略微缩短弹丸间隔。
      const spacing=count===5?104:count===4?124:155, start=65;
      const lanes=[[],[0],[-1,1],[-1,1,0],[-1.2,1.2,-.5,0],[-1.4,1.4,-.7,.7,0]];
      for(let i=0;i<count;i++){
        const final=i===count-1, lane=lanes[count][i];
        const launch=start+i*spacing, impact=launch+ms;
        const endX=x1+dir*body*(final?.01:-.10), endY=y1+lane*body*.123;
        const arc=Math.min(Math.abs(x1-x0)*.18,body*.25);
        const radius=unit*size*power*(final?1:.79);
        const bolt=spot('fx-bolt'+(final?' fx-last':''),x0,y0,radius);
        bolt.innerHTML=art[type]||'';
        const points=[];
        for(let k=0;k<=20;k++){
          const t=k/20, bend=4*t*(1-t);
          const x=x0+(endX-x0)*t;
          let y=y0+(endY-y0)*t+arc*bend*(lane||-.56);
          if(type==='berry'||type==='ice')y+=Math.sin(t*Math.PI*4)*arc*.19*bend;
          if(type==='lotus'||type==='radish')y+=Math.sin(t*Math.PI*3)*arc*.59*bend;
          if(type==='bamboo')y+=Math.sin(k*Math.PI/2)*arc*.58*bend;
          points.push([x,y]);
        }
        if(type==='cuke')vine(points,bolt,launch);
        else if(type==='bamboo')lightning(points,launch);
        else if(type==='cactus'){
          // 两枚副刺在飞行中展开，最后与主刺一起击中目标。
          for(const side of [-1,1]){
            const dart=spot('fx-bolt fx-dart',x0,y0,radius);
            dart.innerHTML=art.cactus;
            fly(dart,points.map(([x,y],k)=>[x,y+side*(arc*1.4*Math.sin(k*Math.PI/20)+body*.12*k/20)]),launch,.76);
          }
        }
        else for(let j=2;j<20;j+=count>=4?4:2){
          const [px,py]=points[j], w=radius*(j%4?.23:.35);
          const tail=spot(j%4?'fx-glint':'fx-splinter',px,py,w);
          tween(tail,[{opacity:0,transform:'scale(.5)'},{opacity:.94,offset:.20},
            {opacity:0,transform:pose(-dir*w,Math.sin(j)*w,.12,dir*83)}],launch+ms*j/20,205);
        }
        fly(bolt,points,launch);
        tween(origin,[{transform:'none'},{transform:pose(-dir*unit*.18,0,.97,-dir*3)},{transform:'none'}],launch-50,144,'none');
        if(count<=3 || i%2===0 || final)timers.push(setTimeout(play,type==='cuke'||type==='berry'?impact:launch));
        burst(endX,endY,impact,final);
      }
      const last=start+(count-1)*spacing+ms;
      if(count>=4)evolution(last);
      if(win){
        // 座驾向右弹跳着离场，扬起一串小烟团。
        const distance=box.width-b.left+box.left+unit;
        tween(target,[{transform:'none',opacity:1},{transform:pose(.19*distance,-body*.28,.88,14),offset:.37},
          {transform:pose(.55*distance,0,.68,4),offset:.67},{transform:pose(distance,-body*.08,.35,26),opacity:0}],
          last+216,432,'forwards');
        for(let i=0;i<6;i++){
          const puff=spot('fx-puff',x1+body*(i*.105-.18),y1+body*.33,unit*(.51+i%3*.25));
          tween(puff,[{opacity:0,transform:'scale(.21)'},{opacity:.9,offset:.27},
            {opacity:0,transform:pose(-unit*.6,-unit*.52,1.5)}],last+250+i*30,255);
        }
      }
      await pause(last+(win?660:414));
    }catch{
      // 老浏览器即便不能渲染特效，也照常返回给题目流程。
      await pause(330);
    }finally{
      timers.forEach(id=>clearTimeout(id));
      for(const animation of animations)animation?.cancel?.();
      group?.remove();
    }
  }

  window.Attacks=Object.freeze({fire});
})();
