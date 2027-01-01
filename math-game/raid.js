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
        <div class="rFoot"><b>打赢首领，带它回菜园！<small>进化种子　普通关 +1　首领关 +3</small></b>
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
            <b id="rOrder">选队员，看看谁打得多</b>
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
      $('Zed').dataset.member=who;
      $('ZName').textContent=look(who).name;
      meter(hp,move.wall);
      let best=0;
      for(const item of $('Squad').querySelectorAll('button')){
        const key=item.dataset.member,m=R.forecast(n,turn,hp,key);
        item.querySelector('strong').textContent=m.amount;
        item.classList.toggle('rBoost',m.special);
        item.title=m.skill+' · '+m.tip;
        item.setAttribute('aria-label',look(key).name+'，'+m.skill+'，'+m.tip+'，打 '+m.amount+' 点');
        item.setAttribute('aria-pressed',String(key===who));
        best=Math.max(best,m.amount);
      }
      $('Order').textContent=move.amount<best?'谁能打 '+best+' 点？换一位试试！':'选好队员，算对就出招！';
      const action=(move.special?'★ ':'')+move.tip;
      $('Info').innerHTML='<b>'+move.skill+'</b> · '+action+' · 打 '+move.amount+' 点';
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
    async function cast(move,hit){
      const layer=$('Effects'),origin=$('Zed'),target=$('Guard');
      const scene=R.stage(n),reduced=reduce();
      const nextWall=!hit.win&&scene.boss&&R.forecast(n,hit.next.log.length,hit.hp,move.id).wall;
      $('Info').textContent=move.name+'出招！'+move.skill;
      $('Order').textContent=move.ignores?move.tip:'看好啦！';
      await window.RaidFX.play({move,hit,origin,target,layer,reduced,later,onImpact(){
        if(closed)return;
        meter(hit.hp,'');
        $('Info').textContent=move.skill+'击中！植物体力 −'+hit.dealt;
      }});
      if(!closed&&nextWall){
        meter(hit.hp,nextWall);
        $('Info').textContent=look(scene.id).name+'发动'+nextWall+'！';
        await window.Attacks.fire({hero:scene.id,rank:1,origin:target,target:origin,layer,motion:!reduced});
      }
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
      $('Info').textContent=(stage.boss?name+'加入菜园啦！快去图鉴选它吧！':'通过第 '+n+' 关啦！');
      shell.querySelector('.rDesk').innerHTML=`<div id="rPrize">
        <h3>${n===9?'三座花园，全部过关！':stage.boss?'拿到守护徽章！':'挑战成功！'}</h3>
        <p><span>${svg} +${gain} 金币</span>
          <span><img src="./art/pod.webp" alt=""> +${stage.boss?3:1} 进化种子</span></p>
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
