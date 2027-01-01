(() => {
  'use strict';
  const R=window.Patrol, M=window.Steps, F=window.GameFX, squad=window.Squad.enemies;
  const prize=n=>R.stage(n).boss?25:10;
  const svg='<svg aria-hidden="true"><use href="#goldCoin"/></svg>';
  const shield='<svg aria-hidden="true" viewBox="0 0 44 48"><path d="M22 2L42 10C41 29 35 37 22 46C9 37 3 29 2 10Z" fill="#ffe27e" stroke="#763a12" stroke-width="3"/><path d="M22 8L36 14Q36 30 22 39Q8 30 8 14Z" fill="#0c938d"/><path d="M22 8V39Q8 30 8 14Z" fill="#3beedd"/></svg>';
  const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root=document.getElementById('raid');
  const $=id=>root.querySelector('#r'+id);
  const css=(s,part)=>'style="--zone:'+['0%','50%','100%'][s]+';--accent:'+['#9b4813','#11724d','#642d9a'][s]+';'+(part||'')+'"';
  function open({saved,cleared,save,asset,look,portrait}){
    if(root.open)return;
    let data=R.recover(saved,cleared), n=data.here, busy=false, closed=false, page='';
    const timers=new Map();
    function later(ms){
      return new Promise(resolve=>{
        const id=setTimeout(()=>{timers.delete(id);resolve();},ms);
        timers.set(id,resolve);
      });
    }
    const store=(gain=0)=>{
      if(!save(data,cleared,gain))$('Offline').hidden=false;
    };
    function leave(){
      if(closed)return;
      closed=true;data.active=false;data.here=0;store();
      for(const [id,wake] of timers){clearTimeout(id);wake();}
      timers.clear();
      root.close();root.replaceChildren();F.play('tap');
    }
    root.innerHTML='<div id="rShell"></div><small id="rOffline" hidden>本页暂存</small>';
    const shell=$('Shell');
    function home(){
      if(busy||closed)return;
      page='map';n=data.here=0;
      shell.className='rAtlas';
      shell.innerHTML=`
        <div class="rNav"><button class="face" id="rExit">‹ 回菜园</button>
          <h2>僵尸反攻</h2><b>${cleared} / 9 关</b></div>
        <div class="rRoute">
          ${R.regions.map((name,z)=>`
            <section class="rRegion rPanorama" ${css(z)}>
              <h3>${name}<small>${R.lessons[z]}</small></h3>
              <div class="rStops">${[1,2,3].map(i=>{
                const j=z*3+i, info=R.stage(j), locked=j>cleared+1, done=j<=cleared;
                const unit=look(info.id).name;
                const tag=locked?'未解锁':data.rooms[j]?'续战':done?'已过关':'出发';
                return `<button class="rStop ${info.boss?'rBoss':''} ${!done&&!locked?'rHere':''}"
                  data-room="${j}" aria-label="第 ${j} 关，${unit}，${tag}" ${locked?'disabled':''}>
                  <img src="${portrait(info.id,'ready',info.boss?3:i)}" alt="">
                  <b>${j} · ${unit}</b>
                  <small>${locked?'锁':done?'✓':tag}</small>
                  ${info.boss?'<em>BOSS</em>':''}
                </button>`;
              }).join('')}</div>
            </section>`).join('')}
        </div>
        <div class="rFoot"><b>打赢守关植物，就能带它回菜园！</b>
          <button class="face gold" id="rNext">${cleared===9?'再战第 9 关':'第 '+(cleared+1)+' 关　▶'}</button>
        </div>`;
      $('Exit').onclick=leave;
      $('Next').onclick=()=>start(Math.min(9,cleared+1));
      for(const node of shell.querySelectorAll('[data-room]'))node.onclick=()=>start(Number(node.dataset.room));
      root.scrollTop=0;
      store();
    }
    function start(id){
      if(closed||busy||!Number.isInteger(id)||id<1||id>Math.min(9,cleared+1))return;
      page='play';n=data.here=id;
      const scene=R.stage(n), guard=look(scene.id);
      data.rooms[n]??=R.create(n);
      shell.className='rDuel';
      shell.innerHTML=`
        <div class="rNav"><button class="face" id="rBack">‹ 反攻地图</button><h2>${R.regions[scene.zone]}</h2><b>第 ${n} 关</b></div>
        <div class="rMeadow rPanorama" ${css(scene.zone)}>
          <div class="rSide"><b id="rZName"></b><div id="rZed"><img alt="" draggable="false"></div></div>
          <div id="rScore"></div>
          <div class="rSide rRival"><b>${scene.boss?'首领 · ':''}${guard.name}</b>
            <div id="rGuard"><img src="${portrait(scene.id,'ready',scene.boss?3:(n-1)%3+1)}" alt="${guard.name}" draggable="false"></div>
          </div>
          <div id="rEffects" aria-hidden="true"></div>
        </div>
        <div id="rInfo" role="status"></div>
        <div class="rDesk">
          <div id="rSquad" role="group" aria-label="换一位僵尸">
            <b>选队员 · 伤害越大越好</b>
            ${squad.map((key,k)=>`<button data-member="${key}"><img alt="" src="${asset(look(key).art)}"><span>${R.names[k]} <strong></strong></span></button>`).join('')}
          </div>
          <div id="rQuiz">
            <div id="rPaper"><div id="rLine"></div><h3 id="rSum"></h3>
            <div id="rBeads" role="group" aria-label="点一点数豆子"></div><p id="rTip"></p></div>
            <div id="rKeys" role="group" aria-label="选择答案"></div>
          </div>
        </div>`;
      $('Back').onclick=home;
      for(const node of $('Squad').querySelectorAll('button'))node.onclick=()=>{
        if(busy||closed||page!=='play')return;
        data.selected=node.dataset.member;
        team();store();F.play('tap');
      };
      root.scrollTop=0;draw();store();F.play('open');
    }
    function meter(hp,wall){
      const top=R.stage(n).max;
      $('Score').innerHTML='<b>'+(wall?shield+wall:'植物体力')+'</b><strong>'+hp+' / '+top+'</strong>'+
        '<div class="rHeart" role="progressbar" aria-label="植物体力" aria-valuemin="0" aria-valuemax="'+top+'" aria-valuenow="'+hp+'"><i style="width:'+(hp/top*100)+'%"></i></div>';
    }
    function team(){
      const s=data.rooms[n],turn=s.log.length,hp=R.health(n,s.log);
      const who=data.selected,move=R.forecast(n,turn,hp,who);
      const zed=$('Zed').firstElementChild;
      const image=asset(look(who).art);
      if(zed.getAttribute('src')!==image)zed.src=image;
      zed.alt=look(who).name;
      $('ZName').textContent=look(who).name;
      meter(hp,move.wall);
      let best=0;
      for(const item of $('Squad').querySelectorAll('button')){
        const key=item.dataset.member,m=R.forecast(n,turn,hp,key);
        item.querySelector('strong').textContent=m.amount;
        item.setAttribute('aria-label',look(key).name+'，'+m.skill+'打 '+m.amount+' 点');
        item.setAttribute('aria-pressed',String(key===who));
        best=Math.max(best,m.amount);
      }
      $('Info').textContent=move.name+'的'+move.skill+'打 '+move.amount+' 点'+(move.amount<best?'，有队员能打 '+best+' 点哦！':'，算对就出招！');
    }
    function draw(){
      const s=data.rooms[n],q=s.q,part=M.part(q,s.second);
      team();
      $('Line').innerHTML=q.op2?(s.second?'第 2 步 · ':'第 1 步 · ')+M.formula(q,s.second):'第 '+(s.log.length+1)+' 回合　·　'+R.lessons[R.stage(n).zone];
      $('Sum').textContent=part.a+' '+part.op+' '+part.b+' = ?';
      M.beads($('Beads'),$('Tip'),part,()=>busy);
      $('Keys').replaceChildren();
      part.choices.forEach(v=>{
        const key=document.createElement('button');
        key.className='aKey';
        key.textContent=v;key.setAttribute('aria-label','答案 '+v);
        key.onclick=()=>choose(v);
        $('Keys').append(key);
      });
    }
    function flash(node,frames,time,delay=0){
      if(!reduce()&&node?.animate)node.animate(frames,{duration:time,delay,easing:'ease-out'});
    }
    async function cast(move,hit){
      const zone=$('Effects'),z=$('Zed'),g=$('Guard');
      const a=z.getBoundingClientRect(),b=g.getBoundingClientRect(),r=zone.getBoundingClientRect();
      const x=a.left-r.left+a.width*.61,y=a.top-r.top+a.height*.5;
      const dx=b.left-r.left+b.width/2-x,dy=b.top-r.top+b.height/2-y;
      F.play(['bubble','bite','seed','lotus','cactus','takeoff','bamboo','dragon'][squad.indexOf(data.selected)]);
      flash(z,[{transform:'none'},{transform:'translateX(14%) rotate(6deg)'},{transform:'none'}],335);
      if(!reduce()&&zone.animate){
        for(let j=0;j<hit.dealt;j++){
          const orb=document.createElement('i');
          orb.style.cssText='left:'+x+'px;top:'+y+'px;--blast:'+move.color;
          zone.append(orb);
          flash(orb,Array.from({length:15},(_,i)=>{
            const t=i/14;
            return {transform:'translate('+t*dx+'px,'+(t*dy-4*t*(1-t)*r.height*(.26-j*.18))+'px)',opacity:i===0||i===14?0:1};
          }),430,j*55);
        }
      }
      await later(reduce()?80:425);
      if(closed)return;
      meter(hit.hp,'');
      flash(g,[{transform:'none'},{transform:'translateX(7%) rotate(6deg)'},{transform:'none'}],295);
      $('Info').textContent=move.skill+'击中！植物体力 −'+hit.dealt;
      if(!hit.win&&R.stage(n).boss){
        const scene=R.stage(n);
        const trigger=R.forecast(n,data.rooms[n].log.length,hit.hp,data.selected).wall;
        if(trigger){
          $('Info').textContent=look(scene.id).name+'发动'+trigger+'！选一位强力队员吧';
          await window.Attacks.fire({hero:scene.id,rank:1,origin:g,target:z,layer:zone,motion:!reduce()});
        }
      }
      await later(reduce()?220:490);
      if(!closed)zone.replaceChildren();
    }
    async function choose(value){
      if(busy||closed||page!=='play')return;
      const s=data.rooms[n],part=M.part(s.q,s.second),result=R.choose(s,n,data.selected,value);
      if(!result){
        F.play('hint');$('Tip').textContent=(value<part.answer?'少了一点':'多了一点')+'，再数一数吧';
        return;
      }
      busy=true;
      $('Keys').inert=$('Squad').inert=$('Back').disabled=true;
      $('Sum').textContent=part.a+' '+part.op+' '+part.b+' = '+value;
      const move=R.forecast(n,s.log.length,R.health(n,s.log),data.selected);
      const amount=result.win?prize(n):0;
      if(result.win){
        cleared=Math.max(cleared,n);delete data.rooms[n];data.here=0;
      }else data.rooms[n]=result.next;
      store(amount);
      try{
        if(result.middle){F.play('count');$('Info').textContent='第一步对啦，接着算！';await later(500);}
        else await cast(move,result);
      }finally{
        busy=false;
        if(!closed){
          $('Keys').inert=$('Squad').inert=$('Back').disabled=false;
          if(result.win)finish(amount);else draw();
        }
      }
    }
    function finish(gain){
      page='win';
      const stage=R.stage(n);
      const name=look(stage.id).name;
      $('Info').textContent=(stage.boss?name+'加入菜园啦！':'通过第 '+n+' 关啦！');
      shell.querySelector('.rDesk').innerHTML=`<div id="rPrize">
        <h3>${n===9?'三座花园，全部过关！':stage.boss?'拿到守护徽章！':'挑战成功！'}</h3>
        <p>${svg} +${gain} 金币${stage.boss?'　图鉴里可以选'+name:''}</p>
        <div><button class="face" id="rHome">回菜园</button>
        <button class="face gold" id="rContinue">${n<9?'下一关 ▶':'反攻地图'}</button></div></div>`;
      $('Home').onclick=leave;
      $('Continue').onclick=()=>n<9?start(n+1):home();
      F.play(stage.boss?'unlock':'win');
    }
    data.active=true;
    root.oncancel=e=>{e.preventDefault();if(page==='map')leave();else home();};
    root.onkeydown=e=>{
      e.stopPropagation();
      if(page==='play'&&!busy&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.repeat&&/^[1-3]$/.test(e.key))$('Keys').children[+e.key-1]?.click();
    };
    root.showModal();
    if(n)start(n);else home();
  }
  window.Raid=Object.freeze({open});
})();