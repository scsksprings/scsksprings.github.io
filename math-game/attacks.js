(() => {
  'use strict';

  // 每一串攻击共用一条时间线，坐标相对于特效层。消失前只清理这一串的元素。
  const flights = {
    cuke:  {ms:355, size:1.18, sound:'bite'},
    pea:   {ms:345, size:.82, sound:'pea'},
    ice:   {ms:400, size:1.12, sound:'ice'},
    berry: {ms:455, size:1.23, sound:'bubble'}
  };
  const jaw = '<path d="M7 50Q9 5 50 11Q81 13 93 43Q45 34 7 50Z" fill="#82ce24" stroke="#225323" stroke-width="5"/><path d="M23 43Q54 34 91 42L79 58 69 43 58 56 50 42 40 54Z" fill="#fffdd4" stroke="#36551b" stroke-width="3"/><path d="M21 31Q31 17 49 18" stroke="#f4ff97" stroke-width="6" stroke-linecap="round" fill="none"/>';
  const snow = Array.from({length:6},(_,i)=>'<path transform="rotate('+60*i+' 50 50)" d="M50 50V7M34 16 50 31 66 16"/>').join('');
  const art = {
    cuke:'<svg viewBox="0 0 100 100"><g class="vine-top">'+jaw+'</g><g class="vine-low"><g transform="translate(0 100) scale(1 -1)">'+jaw+'</g></g></svg>',
    ice:'<svg viewBox="0 0 100 100" fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#057dca" stroke-width="14">'+snow+'</g><g stroke="#edffff" stroke-width="8">'+snow+'</g><path d="M50 27 70 39 70 61 50 73 30 61 30 39Z" fill="#75ecff" stroke="#fff" stroke-width="5"/></svg>',
    berry:'<svg viewBox="0 0 100 100"><path d="M25 44Q26 22 50 35Q76 22 75 44Q71 68 50 76Q30 68 25 44Z" stroke="#aa2a62" stroke-width="4" fill="#ff5685"/><path d="M31 21 46 27 50 14 56 27 69 21 62 35 73 42 55 40 49 48 44 39 27 42 39 34Z" fill="#bff65e" stroke="#3b7b20" stroke-width="3"/><path d="M39 49v4m21-4v4M50 58v4" stroke="#fff79d" stroke-width="4" stroke-linecap="round"/></svg>'
  };
  const pause = ms => new Promise(resolve=>setTimeout(resolve,ms));
  const pose = (x,y,scale=1,angle=0) =>
    'translate('+x+'px,'+y+'px) rotate('+angle+'deg) scale('+scale+')';

  async function fire({hero,rank,origin,target,layer,win=false,motion=true}={}) {
    const type=Object.prototype.hasOwnProperty.call(flights,hero)?hero:'cuke';
    const count=[1,2,3].includes(rank)?rank:1;
    const {ms,size,sound}=flights[type];
    const animations=[], timers=[];
    let group;
    try {
      const box=layer.getBoundingClientRect();
      const a=origin.getBoundingClientRect(), b=target.getBoundingClientRect();
      const body=Math.min(b.width,b.height);
      const arm=Math.min(a.width,a.height);
      const unit=Math.max(18,Math.min(78,body*.27,arm*.33));
      const x0=a.left-box.left+a.width/2+arm*.27, y0=a.bottom-box.top-arm*.53;
      const x1=b.left-box.left+b.width/2, y1=b.bottom-box.top-body*.52;
      const power=1+(count-1)*.15;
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
      if(!motion||!group.animate||!arm||!body){
        play();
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
        tween(target,[{transform:'none'},{transform:pose(kick,-kick*.36,.96,6),offset:.28},
          {transform:pose(-kick*.3,0,1.02,-3),offset:.73},{transform:'none'}],time,final?216:139,'none');
      }

      const spacing=155, start=65;
      for(let i=0;i<count;i++){
        const final=i===count-1, lane=count===1?0:[-1,1,0][i];
        const launch=start+i*spacing, impact=launch+ms;
        const endX=x1+body*(final?.01:-.10), endY=y1+lane*body*.123;
        const arc=Math.min(Math.abs(x1-x0)*.18,body*.25);
        const radius=unit*size*power*(final?1:.79);
        const bolt=spot('fx-bolt'+(final?' fx-last':''),x0,y0,radius);
        bolt.innerHTML=art[type]||'';
        const points=[];
        for(let k=0;k<=20;k++){
          const t=k/20, bend=4*t*(1-t);
          const x=x0+(endX-x0)*t;
          const y=y0+(endY-y0)*t+arc*bend*(lane||-.56)
            +(type==='berry'||type==='ice'?Math.sin(t*Math.PI*4)*arc*.19*bend:0);
          points.push([x,y]);
        }
        if(type==='cuke')vine(points,bolt,launch);
        else for(let j=2;j<20;j+=2){
          const [px,py]=points[j], w=radius*(j%4?.23:.35);
          const tail=spot(j%4?'fx-glint':'fx-splinter',px,py,w);
          tween(tail,[{opacity:0,transform:'scale(.5)'},{opacity:.94,offset:.20},
            {opacity:0,transform:pose(-w,Math.sin(j)*w,.12,83)}],launch+ms*j/20,205);
        }
        const frames=points.map(([x,y],k)=>({
          transform:pose(x-x0,y-y0,.45+.55*Math.min(1,k/4),type==='ice'?k*16:0),
          opacity:k===0?0:1,offset:k/20*ms/(ms+105)
        }));
        frames.push({opacity:0,transform:pose(endX-x0,endY-y0,type==='berry'?1.85:.58)});
        tween(bolt,frames,launch,ms+105);
        tween(origin,[{transform:'none'},{transform:pose(-unit*.18,0,.97,-3)},{transform:'none'}],launch-50,144,'none');
        timers.push(setTimeout(play,type==='cuke'||type==='berry'?impact:launch));
        burst(endX,endY,impact,final);
      }
      const last=start+(count-1)*spacing+ms;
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
