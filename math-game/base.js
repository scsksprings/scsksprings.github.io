(() => {
  'use strict';
  const H=window.Harvest, P=window.Progress, S=window.Squad, B=window.Battles;
  const roster=H.roster.filter(p=>p.type==='plant');
  const item=id=>roster.find(p=>p.id===id);
  const forms={
    cuke:['烈焰巨瓜','黄金巨瓜王'], pea:['飞羽豆兵','金弓豆将军'],
    ice:['冰龙法师','极光冰菇王'], berry:['蝶翼草莓','彩虹莓公主'],
    lotus:['水镜莲仙','金莲女王'], cactus:['飞刺牛仔','金刺警长'],
    dragon:['赤翼火龙果','烈日火龙王'], bamboo:['雷霆竹将','金雷竹王'],
    nut:['铁盾坚果','城堡坚果王'],radish:['飞旋萝卜','疾风萝卜侠'],
    bell:['星光铃花','月牙星铃仙']
  };
  const name=(id,rank)=>forms[id]?.[rank-4] || item(id)?.name || '';
  const coin='<svg role="img" aria-label="金币"><use href="#goldCoin"/></svg>';
  const pod='<img alt="进化种子" src="./art/pod.webp">';
  const cost=(coins,pods)=>(coins?'<span class="growCost">'+coin+coins+'</span>':'')+
    (pods?'<span class="growCost">'+pod+pods+'</span>':'');
  const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tap=key=>window.GameFX.play(key||'tap');

  function open({state,portrait,save,memoryOK}){
    const base=document.getElementById('base');
    if(base.open)return;
    const find=id=>base.querySelector('#'+id);
    let id=state.plant, preview=state.ranks[id], switching=false, demo=false, drag=null;
    let suppressClick=false;
    const owns=key=>H.owned(item(key),state);
    const picture=(key,rank)=>portrait(key,'ready',rank);
    const lockInfo=p=>'收集 '+p.cost+' 粒金种子'+(p.gate?' 或反攻过第 '+p.gate+' 关':'')+'解锁';
    const field=()=>state.plots.indexOf(id);
    base.innerHTML=`
      <div class="bShell">
        <div class="bTop">
          <button id="bBack" class="bBtn" autofocus>‹ 回菜园</button>
          <h2><img alt="" src="./art/trophy.webp">植物基地</h2>
          <button id="bWallet" aria-label="金币和进化种子怎么获得" aria-expanded="false">
            ${coin}<b id="bCash"></b>${pod}<b id="bPods"></b><span>?</span>
          </button>
        </div>
        <section class="bField" aria-label="我的花园">
          <div class="bToolbar"><span role="status" id="bHint"></span>
            <button id="bSwap" class="bBtn">换位</button><button id="bTake" class="bBtn">收回</button>
          </div>
          <div id="bPlots"></div>
          <div id="bRange" hidden aria-hidden="true">
            <img id="bFighter" alt="">
            <div id="bDummy"><i></i></div><div id="bEffects"></div>
          </div>
        </section>
        <section class="bPanel" aria-label="超级进化">
          <div class="bShow"><div class="bAura"></div><img alt="" id="bHero">
            <div id="bLevel"></div>
          </div>
          <div class="bAbout">
            <h3 id="bName"></h3><div id="bPower"></div>
            <div id="bSkill"></div>
          </div>
          <div id="bRanks" role="group" aria-label="查看五级造型"></div>
          <div class="bActions">
            <button class="bBtn bPlay" id="bTry">▶ 试招</button>
            <button class="bBtn" id="bWear">上阵</button>
            <button class="bBtn bGold" id="bGrow"></button>
          </div>
          <p id="bNeed"></p>
        </section>
        <div id="bShelf" role="group" aria-label="选择植物"></div>
        <div id="bHelp" hidden><div>
          <h2>进化种子怎么得？</h2>
          <p>${pod} 第一次来，送你 3 颗！</p>
          <p>普通关和自由练习每次过关得 1 颗。打败博士、赢下混合战场或嘟嘟机甲挑战得 3 颗。反攻每过 3 关，那一关得 3 颗，其他关得 1 颗。</p>
          <p>${coin} 攒金币升到 3 级。再用金币和进化种子升到 4 级、5 级。金种子只用来解锁伙伴。</p>
          <p>选一株植物，点空地就能安家。点等级看新造型，试招免费，上阵用真实等级。</p>
          <button class="bBtn bGold" id="bGot">知道啦</button>
        </div></div>
      </div>`;
    const board=find('bPlots'), shelf=find('bShelf'), ranks=find('bRanks');
    const img=(key,rank)=>'<img draggable="false" alt="" src="'+picture(key,rank)+'">';
    function hint(message){
      find('bHint').textContent=!memoryOK?'本次进度只在本页保留':message || (switching?'点另一株植物交换位置':
        !owns(id)?'还没解锁，也能试招！':field()<0?'点一块空地安家':'点空地搬家，拖动能换位');
    }
    function drawPanel(){
      const owned=owns(id), current=state.ranks[id], view=preview!==current||!owned;
      const coins=P.price(state,id), pods=P.podCost(state,id);
      const grow=find('bGrow'), wear=find('bWear');
      find('bHero').src=picture(id,preview);
      find('bHero').alt=name(id,preview);
      base.dataset.tier=preview;
      find('bLevel').textContent=preview+' 级'+(view?'预览':' · 当前');
      find('bName').textContent=name(id,preview);
      find('bPower').textContent='攻击 '+B.damage(preview)+'  ·  '+S.moveFor(id,preview);
      find('bSkill').textContent='混合战场 · '+S.skillFor(id,preview);
      ranks.innerHTML=[1,2,3,4,5].map(n=>'<button data-rank="'+n+'" aria-pressed="'+(preview===n)+
        '" aria-label="'+n+' 级 '+name(id,n)+(owned&&n===current?'，当前等级':'，预览')+'">'+img(id,n)+
        '<span>'+(owned&&n===current?'✓ ':'')+n+' 级</span></button>').join('');
      wear.disabled=!owned||state.plant===id;
      wear.textContent=!owned?'未解锁':wear.disabled?'已上阵':'上阵';
      grow.disabled=!P.canUpgrade(state,id);
      grow.innerHTML=!owned?'未解锁':!coins?'★ 已满级':'升 '+(current+1)+' 级 '+cost(coins,pods);
      const missing=[];
      if(coins>state.coins)missing.push((coins-state.coins)+' 金币');
      if(pods>state.pods)missing.push((pods-state.pods)+' 颗进化种子');
      find('bNeed').textContent=!owned?lockInfo(item(id)):missing.length?'还差 '+missing.join('、'):
        !coins?'满级啦！每次主线过关得 22 金币':view?'目前 '+current+' 级 · 试招免费，可以逐级升级':'点上面的等级，看看新造型吧！';
    }
    function draw(message){
      find('bCash').textContent=state.coins;
      find('bPods').textContent=state.pods;
      find('bSwap').textContent=switching?'取消':'换位';
      find('bSwap').hidden=field()<0||state.plots.filter(Boolean).length<2;
      find('bTake').hidden=field()<0||switching;
      board.innerHTML=state.plots.map((key,i)=>{
        const n=state.ranks[key];
        return '<button data-plot="'+i+'" data-id="'+(key||'')+'" aria-label="第 '+(i+1)+' 块地，'+
          (key?name(key,n)+' '+n+' 级':'空地')+'" aria-pressed="'+(key===id)+'">'+
          (key?img(key,n)+'<b>'+n+'</b>':'<span>+</span>')+'</button>';
      }).join('');
      const left=shelf.scrollLeft;
      shelf.innerHTML=roster.map(p=>{
        const key=p.id, rank=state.ranks[key], owned=owns(key);
        return '<button data-id="'+key+'" aria-label="'+p.name+(owned?' '+rank+' 级':'，未解锁，可试招')+
          '" class="'+(owned?'':'bLocked')+'" aria-pressed="'+(key===id)+'">'+img(key,rank)+
          '<b>'+(owned?rank:'<i></i>')+'</b><span>'+p.name+'</span></button>';
      }).join('');
      shelf.scrollLeft=left;
      drawPanel();
      hint(message);
    }
    function change(next,message){
      if(!next)return;
      switching=false;
      state=next;
      memoryOK=save(state);
      preview=state.ranks[id];
      draw(message);
    }
    function choose(key){
      id=key;
      preview=state.ranks[id];
      switching=false;
      draw();
      tap();
    }
    function place(key,i){
      if(!owns(key)){hint('先选已解锁的植物吧！');tap('hint');return;}
      const next=P.place(state,key,i);
      if(!next)return;
      id=key;
      change(next,item(key).name+'住在第 '+(i+1)+' 块地啦！');
      tap();
    }
    board.onclick=e=>{
      if(suppressClick&&e.detail){suppressClick=false;return;}
      const button=e.target.closest('button[data-plot]');
      if(!button||demo)return;
      const key=button.dataset.id;
      if(key&&!switching)choose(key);
      else place(id,+button.dataset.plot);
    };
    shelf.onclick=e=>{
      if(suppressClick&&e.detail){suppressClick=false;return;}
      const key=e.target.closest('button')?.dataset.id;
      if(key&&!demo)choose(key);
    };
    // 触屏上保留卡片架左右滑动，地块支持直接拖动。点选也能完成所有操作。
    base.onpointerdown=e=>{
      suppressClick=false;
      const button=e.target.closest('button[data-id]');
      if(demo||e.button!==0||!e.isPrimary||!button||!owns(button.dataset.id))return;
      if(e.pointerType==='touch'&&shelf.contains(button))return;
      drag={x:e.clientX,y:e.clientY,key:button.dataset.id,pointer:e.pointerId,button};
    };
    base.onpointermove=e=>{
      if(!drag||drag.pointer!==e.pointerId)return;
      if(!drag.ghost){
        if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return;
        drag.button.setPointerCapture(e.pointerId);
        drag.ghost=drag.button.querySelector('img').cloneNode();
        drag.ghost.className='bGhost';
        base.append(drag.ghost);
      }
      drag.ghost.style.left=e.clientX+'px';
      drag.ghost.style.top=e.clientY+'px';
      drag.over?.classList.remove('bOver');
      drag.over=document.elementFromPoint(e.clientX,e.clientY)?.closest('button[data-plot]');
      drag.over?.classList.add('bOver');
    };
    function endDrag(e){
      if(!drag||drag.pointer!==e.pointerId)return;
      const {ghost,over,key}=drag;
      drag=null;
      if(!ghost)return;
      ghost.remove();
      over?.classList.remove('bOver');
      suppressClick=true;
      if(e.type==='pointerup'){
        const drop=document.elementFromPoint(e.clientX,e.clientY)?.closest('button[data-plot]');
        if(drop)place(key,+drop.dataset.plot);
      }
    }
    base.onpointerup=base.onpointercancel=base.onlostpointercapture=endDrag;
    ranks.onclick=e=>{
      const n=Number(e.target.closest('button')?.dataset.rank);
      if(!n||demo)return;
      preview=n;
      drawPanel();
      ranks.querySelector('[aria-pressed=true]').focus({preventScroll:true});
      hint('点「试招」看看'+S.moveFor(id,n)+'！');
      tap();
    };
    find('bSwap').onclick=()=>{switching=!switching;draw();tap();};
    find('bTake').onclick=()=>{change(P.place(state,null,field()),'收回啦！点空地可以再种下');tap();};
    find('bWear').onclick=()=>{
      if(!owns(id))return;
      change({...state,plant:id},name(id,state.ranks[id])+'上阵啦！');
      tap('unlock');
    };
    find('bGrow').onclick=()=>{
      const next=P.upgrade(state,id);
      if(!next)return;
      const rank=next.ranks[id];
      change(next,'升到 '+rank+' 级！'+name(id,rank)+'来了！');
      tap('unlock');
      if(motion()){
        for(const el of [find('bHero'),board.querySelector('[aria-pressed=true] img')]){
          el?.animate?.([{scale:'.55',filter:'brightness(3)'},{scale:'1.13',offset:.53},{scale:'1'}],{duration:680});
        }
      }
    };
    find('bTry').onclick=async()=>{
      if(demo)return;
      demo=true;
      const range=find('bRange'), fighter=find('bFighter');
      fighter.src=picture(id,preview);
      range.hidden=false;
      board.hidden=true;
      base.classList.add('bTesting');
      hint(name(id,preview)+' · '+S.moveFor(id,preview)+'！');
      const disabled=[...base.querySelectorAll('button:enabled')];
      disabled.forEach(b=>b.disabled=true);
      try{
        await window.Attacks.fire({hero:id,rank:preview,origin:fighter,target:find('bDummy'),layer:find('bEffects'),motion:motion()});
      }finally{
        disabled.forEach(b=>b.disabled=false);
        range.hidden=true;
        board.hidden=false;
        base.classList.remove('bTesting');
        demo=false;
        hint('试招成功！没有消耗金币和种子');
        find('bTry').focus({preventScroll:true});
      }
    };
    const help=find('bHelp');
    function showHelp(show){
      help.hidden=!show;
      for(const el of help.parentElement.children)if(el!==help)el.inert=show;
      find('bWallet').setAttribute('aria-expanded',String(show));
      find(show?'bGot':'bWallet').focus({preventScroll:true});
    }
    find('bWallet').onclick=()=>showHelp(true);
    find('bGot').onclick=()=>showHelp(false);
    help.onclick=e=>{if(e.target===help)showHelp(false);};
    base.oncancel=e=>{
      if(demo||!help.hidden)e.preventDefault();
      if(!help.hidden)showHelp(false);
    };
    find('bBack').onclick=()=>base.close();
    draw();
    base.showModal();
    base.scrollTop=0;
    const chosen=shelf.querySelector('[aria-pressed=true]');
    shelf.scrollLeft=chosen.offsetLeft-(shelf.clientWidth-chosen.offsetWidth)/2;
  }
  window.PlantBase=Object.freeze({open,name,cost});
})();
