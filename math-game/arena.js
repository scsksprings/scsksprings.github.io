(() => {
  'use strict';
  const S=window.Squad,L=window.Learning,M=window.Steps,F=window.GameFX;
  const $=id=>document.getElementById(id);
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const lesson=s=>[19,25,31,32,103,104,105,105][s.turn%8];
  const prize=30,podPrize=3;
  const root=$('arena');
  const isMech=id=>S.mechs.includes(id);
  const short={dudu:'嘟嘟',missile:'导弹',cuke:'大嘴瓜',pea:'豌豆',ice:'寒冰菇',berry:'草莓',lotus:'莲花',cactus:'仙人球',dragon:'火龙果',bamboo:'雷电竹',nut:'高坚果',radish:'萝卜',bell:'星铃花',jelly:'果冻',giant:'巨人',star:'星星',diver:'潜水',miner:'矿工',astro:'太空',storm:'雷云',flame:'火焰',boss:'博士'};
  const sprites={storm:'⚡',flame:'🔥',jelly:'●',star:'★',boss:'☁',giant:'◆',diver:'◉',miner:'⛏',astro:'✦'};
  function next(state,hero,target){
    const ready=S.heroes(state), alive=S.targets(state);
    // 一台机甲休息时，另一台自动接力。仍然可以随时换队员。
    const backup=isMech(hero)?S.mechs.find(id=>id!==hero):ready[(state.turn+1)%ready.length];
    return {state,hero:ready.includes(hero)?hero:backup,
      target:alive.includes(target)?target:alive[0]||'boss',
      q:alive.length?L.make(lesson(state)):null,second:false,active:true};
  }
  // 仅持久化已通过验证的关卡和选择。已胜利的战斗再次打开时只展示结算。
  function restore(raw){
    if(!S.valid(raw?.state))return null;
    const {state,q,hero,target,second,active}=raw;
    const result=next(state,hero,target);
    // 早期版本已结算的战局只显示当时领到的金币。
    if(!state.hp.boss && raw.podPrize===podPrize)result.podPrize=podPrize;
    if(state.hp.boss && L.valid(lesson(state),q)){
      result.q=q;
      result.second=second===true;
    }
    result.active=active===true;
    return result;
  }

  function open({record,portrait,look,asset,ranks:plantRanks,mechRanks,save}){
    if(root.open)return;
    const ranks={...plantRanks,...window.Mechs.clean(mechRanks)};
    let game=restore(record)||next(S.start(),'dudu','jelly'),busy=false;
    const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
    const spec=()=>window.Battles.spec(game.state.stage);
    const name=id=>isMech(id)?window.Mechs.name(id,ranks[id]):id==='boss'?'咕噜博士':ranks[id]>=4?window.PlantBase.name(id,ranks[id]):look(id).name;
    const allyArt=(id,pose)=>isMech(id)?window.Mechs.art(id,ranks[id]):portrait(id,pose);
    const move=id=>S.moveFor(id,ranks[id]);
    const skill=id=>S.skillFor(id,ranks[id]);
    const rival=id=>asset(id==='boss'?spec().art:look(id).art);
    root.innerHTML=`
      <div id="arenaFloor">
        <div class="aTop">
          <button id="exitField" class="face">‹ 回菜园</button>
          <h2>混合战场</h2>
          <div><span id="aScore"></span><button id="aHelp" class="face round" aria-label="战场玩法">?</button></div>
        </div>
        <section class="bench allies" aria-label="选择机甲或植物">
          <h3>选队员 <small>机甲和植物</small></h3><div id="aTeam"></div>
        </section>
        <section class="bench foes" aria-label="选择僵尸">
          <h3>选目标 <small id="aWave"></small></h3><div id="aGang"></div>
        </section>
        <div id="arenaCore">
          <div id="aFight">
            <div class="fighter"><div id="aHeroBody"><img alt=""></div><b id="aHeroName"></b></div>
            <div id="aComment"><strong id="aAbility"></strong><span id="aEffect"></span></div>
            <div class="fighter"><div id="aFoeBody"><img alt=""></div><b id="aFoeName"></b></div>
          </div>
          <p id="aLog" role="status"></p>
          <section id="aLesson" aria-label="两步运算">
            <div id="aWhole"></div>
            <h3 id="aPart"></h3>
            <div id="aBeads" role="group" aria-label="点一点数豆子"></div>
            <p id="aHint"></p>
          </section>
          <div id="aAnswers" role="group" aria-label="选择答案"></div>
        </div>
        <div id="aFinish" hidden>
          <div class="aTrophy">★ ★ ★</div>
          <h3>守住菜园啦！</h3>
          <img id="aChampion" alt="">
          <p id="aSummary"></p>
          <div id="aPrizes">
            <b><svg aria-hidden="true"><use href="#goldCoin"/></svg> +${prize} 金币</b>
            <b id="aPods"><img src="./art/pod.webp" alt=""> +${podPrize} 颗进化种子</b>
          </div>
          <button class="face gold" id="aReplay">再战一局</button>
          <button class="face" id="aHome">回到菜园</button>
        </div>
        <div id="aParticles" aria-hidden="true"></div>
        <small id="aOffline" hidden>本页暂存</small>
      </div>
      <dialog id="aHow">
        <h2>一起守菜园</h2>
        <p>① 选机甲或植物，再点想打的僵尸。嘟嘟扫射附近，导弹穿盾追击强敌。</p>
        <p>② 先算左边，再接着算。答对两步就出招，答错可以重试。</p>
        <p>③ 僵尸会反击。队员休息一回合就能回来。机甲休息时，另一台会来接力！</p>
        <p>④ 打完小队再打博士。赢一局得 ${prize} 金币和 ${podPrize} 颗进化种子，回菜园给机甲和植物升级吧！</p>
        <button class="face gold" id="aGot">知道啦！</button>
      </dialog>`;
    const floor=$('arenaFloor'), heroBody=$('aHeroBody'), foeBody=$('aFoeBody'), log=$('aLog');
    function persist(reward=0){
      $('aOffline').hidden=save(game,reward);
    }
    function exit(){
      if(busy)return;
      game.active=false;
      persist();
      root.close();
      F.play('tap');
    }
    root.oncancel=e=>{e.preventDefault();exit();};
    $('exitField').onclick=$('aHome').onclick=exit;
    $('aHelp').onclick=()=>{if(!busy)$('aHow').showModal();};
    $('aGot').onclick=()=>$('aHow').close();
    $('aReplay').onclick=()=>{
      if(busy)return;
      game=next(S.start(game.state.round+1),game.hero,'storm');
      persist();
      draw();
      F.play('open');
    };
    function status(text){log.textContent=text;}
    function combatants(){
      const {state,hero,target}=game;
      const boss=target==='boss';
      const alive=S.targets(state);
      $('aScore').textContent='第 '+(state.round+1)+' 战';
      $('aWave').textContent=boss?'博士来啦':'剩 '+alive.length+' 只';
      $('aHeroName').textContent=name(hero)+' · '+ranks[hero]+' 级';
      heroBody.dataset.rank=ranks[hero];
      heroBody.dataset.mech=isMech(hero)?hero:'';
      $('aFoeName').textContent=name(target)+' · '+state.hp[target]+'/'+S.max[target];
      heroBody.firstElementChild.src=allyArt(hero,'ready');
      if(boss)window.Doctor.mount(foeBody.firstElementChild,spec());
      else window.Doctor.plain(foeBody.firstElementChild,rival(target));
      $('aAbility').textContent=move(hero);
      $('aEffect').textContent=!boss?skill(hero):isMech(hero)?'击中博士减 '+Math.min(state.hp.boss,ranks[hero]+1)+' 点':
        hero==='ice'||hero==='berry'||hero==='nut'?'挡住博士的烟雾弹':'打败'+spec().name;
      $('aGang').classList.toggle('lastWave',boss);
      function fill(ids,list,ally){
        const parent=$(list);
        if(!ally&&boss&&parent.firstElementChild?.id==='chip-boss'&&parent.firstElementChild.firstElementChild.dataset.ride===spec().art){
          const card=parent.firstElementChild;
          window.Doctor.mount(card.firstElementChild,spec());
          card.classList.remove('aDamage','counter');
          card.querySelector('small').textContent='♥ '+state.hp.boss;
          card.setAttribute('aria-label','咕噜博士，体力 '+state.hp.boss);
          return;
        }
        parent.replaceChildren();
        for(const id of ids){
          const card=document.createElement('button');
          const selected=id===(ally?hero:target);
          const out=ally?id===state.blocked:state.hp[id]===0;
          const shield=!ally&&state.guard===id;
          const hp=state.hp[id];
          const art=ally?allyArt(id,'ready'):rival(id);
          const title=ally?skill(id):S.powers[id];
          const label=out?(ally?'休息一次':'已击败'):ally?move(id):(shield?'护盾，':'')+'体力 '+hp;
          card.id='chip-'+id;
          if(ally)card.dataset.rank=ranks[id];
          card.className='aCard'+(isMech(id)?' isMech':'')+(out?' isOut':'')+(shield?' guard':'');
          card.title=name(id)+' · '+title;
          card.setAttribute('aria-label',name(id)+'，'+(ally?ranks[id]+' 级，':'')+label);
          card.setAttribute('aria-pressed',String(selected));
          card.disabled=out;
          const badge=out?(ally?'歇一次':'✓'):ally?move(id):(shield?'盾 ':'')+'♥ '+hp;
          const caption=id==='boss'?spec().name:isMech(id)?name(id):short[id];
          card.innerHTML='<img alt="" draggable="false" '+(id==='boss'?'':'src="'+art+'"')+'><span><b>'+caption+'</b><small>'+badge+'</small></span>';
          if(id==='boss')window.Doctor.mount(card.firstElementChild,spec());
          card.onclick=()=>{
            if(busy||out)return;
            const keyboard=card.matches(':focus-visible');
            if(ally)game.hero=id;
            else game.target=id;
            F.play('tap');
            combatants();
            status(name(id)+' · '+(isMech(id)?move(id):title));
            persist();
            if(keyboard)$('chip-'+id).focus({preventScroll:true});
          };
          parent.append(card);
        }
      }
      fill(S.fighters,'aTeam',true);
      fill(boss?['boss']:S.enemies,'aGang',false);
    }
    function math(keyboard=false){
      const {q,second}=game,part=M.part(q,second);
      $('aWhole').innerHTML=(second?'第 2 步':'第 1 步')+' · '+M.formula(q,second);
      $('aPart').textContent=part.a+' '+part.op+' '+part.b+' = ?';
      M.beads($('aBeads'),$('aHint'),part,()=>busy);
      $('aAnswers').replaceChildren();
      for(const n of part.choices){
        const button=document.createElement('button');
        button.className='aKey';
        button.textContent=n;
        button.setAttribute('aria-label','答案 '+n);
        button.onclick=()=>choose(n,button);
        $('aAnswers').append(button);
      }
      if(keyboard)$('aAnswers').firstElementChild.focus({preventScroll:true});
    }
    function draw(message,keyboard){
      const won=!game.state.hp.boss;
      floor.classList.toggle('victory',won);
      $('aFinish').hidden=!won;
      floor.dataset.zone=['garden','orchard','snow','pond','dune','stars'][game.state.stage/6-1];
      if(won){
        $('aChampion').src=allyArt(game.hero,'happy');
        $('aChampion').alt=name(game.hero);
        $('aSummary').textContent=name(game.hero)+'和你答对了 '+game.state.turn+' 道两步题！';
        $('aPods').hidden=!game.podPrize;
        $('aScore').textContent='第 '+(game.state.round+1)+' 战';
        if(keyboard)$('aReplay').focus();
        return;
      }
      combatants();
      status(message||(game.second?'第一步算对啦，接着算！':'选机甲或植物，算对两步就出招！'));
      math(keyboard);
    }
    function freeze(on){
      busy=on;
      floor.classList.toggle('animating',on);
      floor.inert=on;
    }
    const burst=(el,frames,duration)=>{
      if(motion()&&el?.animate)el.animate(frames,{duration,easing:'ease-out'});
    };
    function fly(from,to,token,type){
      if(!from||!to)return;
      const a=from.getBoundingClientRect(),b=to.getBoundingClientRect(),layer=$('aParticles'),box=layer.getBoundingClientRect();
      const mark=document.createElement('b');
      mark.className='aBolt '+type;
      mark.textContent=token;
      const x=a.left+a.width/2,y=a.top+a.height/2,dx=b.left+b.width/2-x,dy=b.top+b.height/2-y;
      Object.assign(mark.style,{left:x-box.left+'px',top:y-box.top+'px'});
      layer.append(mark);
      if(motion()&&mark.animate){
        const anim=mark.animate([{transform:'scale(.3)'},{transform:'translate('+dx*.5+'px,'+(dy*.5-28)+'px) scale(1.3)'},{transform:'translate('+dx+'px,'+dy+'px)'}],{duration:360,fill:'forwards'});
        anim.finished.then(()=>mark.remove(),()=>mark.remove());
      }else mark.remove();
    }
    async function perform(prev,result){
      const {hero,target}=prev;
      heroBody.firstElementChild.src=allyArt(hero,'bite');
      status(name(hero)+'发动'+move(hero)+'！');
      const shot={rank:ranks[hero],origin:heroBody,target:foeBody,layer:$('aParticles'),motion:motion()};
      if(isMech(hero))await window.Wing.fire({...shot,team:hero,combo:true});
      else await window.Attacks.fire({...shot,hero,win:result.win});
      const trail=hero==='dudu'?'🌱':hero==='missile'?'🚀':
        hero==='dragon'||(hero==='cuke'&&ranks[hero]===4)?'🔥':hero==='bamboo'?'⚡':'✦';
      for(const hit of result.hits){
        const chip=$('chip-'+hit.id);
        if(hit.id!==target)fly(foeBody,chip,trail,'hit');
        chip.querySelector('small').textContent='−'+hit.damage;
        chip.classList.add('aDamage');
        burst(chip,[{translate:'-7px'},{translate:'6px'},{translate:'0'}],340);
      }
      if(result.hits.length>1)await wait(motion()?390:100);
      const c=result.counter;
      if(c){
        const caster=$('chip-'+c.id), mark=$('chip-'+c.target);
        caster.classList.add('counter');
        status(name(c.id)+'反击！'+(c.kind==='block'?short[c.target]+'歇一次':short[c.target]+'得到护盾'));
        F.play(c.kind==='guard'?'bubble':c.id==='storm'?'bamboo':c.id==='flame'?'dragon':'hint');
        fly(caster,mark,sprites[c.id],c.kind);
        burst(caster,[{scale:1},{scale:1.15},{scale:1}],385);
        await wait(motion()?390:180);
        burst(mark,[{scale:1},{scale:.82},{scale:1}],270);
        await wait(300);
      }else await wait(280);
    }
    async function choose(n,button){
      if(busy||!game.q)return;
      const part=M.part(game.q,game.second);
      if(part.answer!==n){
        F.play('hint');
        $('aHint').textContent=n<part.answer?'少了一点，再数一数':'多了一点，再数一数';
        burst(button,[{translate:'-6px'},{translate:'6px'},{translate:'0'}],270);
        return;
      }
      const keyboard=button.matches(':focus-visible');
      freeze(true);
      $('aPart').textContent=part.a+' '+part.op+' '+part.b+' = '+n;
      button.classList.add('picked');
      if(!game.second){
        game.second=true;
        persist();
        status('第一步对啦，接着算！');
        F.play('count');
        await wait(motion()?550:220);
        freeze(false);
        math(keyboard);
        return;
      }
      const prev=game;
      const result=S.hit(prev.state,prev.hero,prev.target,ranks[prev.hero]);
      if(!result){freeze(false);return;}
      game=next(result.state,prev.hero,prev.target);
      if(result.win)game.podPrize=podPrize;
      // 先整体保存回合与奖励，再播放命中和反击。关闭网页不会重发奖励。
      persist(result.win?prize:0);
      try{await perform(prev,result);}
      finally{
        freeze(false);
        if(result.win)F.play('win');
        draw(result.text,keyboard);
      }
    }
    game.active=true;
    persist();
    draw();
    F.play('open');
    root.showModal();
  }
  window.Arena=Object.freeze({restore,open});
})();
