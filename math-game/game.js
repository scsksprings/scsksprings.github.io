(() => {
  'use strict';
  // 和孩子一起改的地方。每关的总数可以是 2 到 10。
  const cfg = window.GardenConfig || {};
  const levels = Array.isArray(cfg.levels) && cfg.levels.length === 6 && cfg.levels.every(n=>Number.isInteger(n) && n>=2 && n<=10)
    ? cfg.levels : [5, 6, 7, 8, 9, 10];
  const defaultCheer = String(cfg.cheer || '啊呜！两口刚刚好！').slice(0,12);
  let cheer = defaultCheer;
  try { cheer = localStorage.getItem('garden-cheer-v1')?.slice(0,12) || defaultCheer; } catch {}
  const skins = ['blue', 'lilac', 'mint', 'blue', 'lilac', 'mint'];
  const $ = id => document.getElementById(id);
  const {judge, pairs} = window.GardenRules;
  const fx = window.GameFX;
  const {plant,pack,goal,prompt,tray,editor,tutorial} =
    Object.fromEntries(['plant','pack','goal','prompt','tray','editor','tutorial'].map(key => [key,$(key)]));
  const motion = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(resolve => setTimeout(resolve,ms));
  let level = 0, total, first = null, secret = null, busy = false, won = false;
  let marked = 0, draft = [], sound = true, resetText, recent = null;
  const value = n => '<strong>' + n + '</strong>';
  // 图鉴共用一袋种子。达到要求就能用，不扣种子。
  const H = window.Harvest;
  const P=window.Progress, L=window.Learning;
  const B=window.Battles, M=window.Mechs;
  const saveKey='math-game-garden-v19', lastLevel=P.lastLevel;
  const steps=window.Steps;
  const zones=['garden','orchard','snow','pond','dune','stars','sky','reef','aurora'];
  const free=['加法','减法','连加','连减','加减混合'];
  let second=false;
  let battle=null;
  const battles={}, medals=[];
  let memoryOK=true, data, exercise=null, practice=0;
  function readSave(key){
    try {
      const value=JSON.parse(localStorage.getItem(key));
      return value && typeof value==='object' && !Array.isArray(value)?value:null;
    } catch {return null;}
  }
  const currentSave=readSave(saveKey) || readSave('math-game-garden-v18');
  let mechRanks=M.clean(currentSave?.mechRanks);
  const latest=currentSave || readSave('math-game-garden-v17') || readSave('math-game-garden-v16') || readSave('math-game-garden-v15') || readSave('math-game-garden-v14');
  const raw=latest || readSave('math-game-garden-v13') || readSave('math-game-garden-v12');
  data=raw && typeof raw==='object' && !Array.isArray(raw) ? P.clean(raw) : P.migrate(readSave('math-game-garden-v11'));
  // 各场未结束的首领战单独保存。旧版通关记录继续有效，金冠从首次打赢时算起。
  for(let stage=6;stage<=lastLevel;stage+=6){
    const saved=raw?.battles?.[stage];
    if(stage<=data.cleared+1 && B.valid(stage,saved) && saved.hp>0)battles[stage]=saved;
    if(stage<=data.cleared && Array.isArray(raw?.medals) && raw.medals.includes(stage))medals.push(stage);
  }
  if(!latest && data.cleared===18 && data.current===18 && !battles[18]){
    data.current=19;
    data.checkpoint=null;
  }
  // 仅迁移旧版停留在终点的存档。正在重玩旧关或续战的玩家原地继续。
  if(!currentSave && data.cleared===36 && data.current===36 && !battles[36]){
    data.current=37;
    data.checkpoint=null;
  }
  const isCampaign=()=>!secret && !practice;
  const campaignComplete=()=>data.cleared===lastLevel && data.current===lastLevel && !battles[lastLevel];
  const atEnd=()=>level+1===lastLevel;
  const levelId=()=>practice || level+1;
  const answers=$('answers');
  const album=$('album'), guide=$('info'), collection=$('collection');
  let puzzle=null, chosenPlant, comparing=false;
  level = data.current-1;
  const look = id => H.roster.find(x=>x.id===id);
  const asset = id => './art/'+id+(id.endsWith('.png')?'':'.webp');
  const portrait=(id,pose,rank=data.ranks[id])=>rank>=4?asset(id+'-'+rank):look(id).gate?asset(id+'-'+rank+'.png'):asset(rank>1 ? id+'-'+rank+'-'+pose : look(id).art.replace('ready',pose));
  const skill={...window.Squad.moves,cuke:'藤蔓咬击',pea:'豌豆弹',ice:'冰雪风暴',berry:'草莓泡泡'};
  const form=window.PlantBase.name;
  const attackName=id=>data.ranks[id]>=4 ? window.Squad.moveFor(id,data.ranks[id]) : skill[id];
  let arenaSave=window.Arena.restore(latest?.arena);
  function enterArena(){
    if(busy || $('arena').open)return;
    window.Arena.open({record:arenaSave,portrait,look,asset,ranks:data.ranks,mechRanks,
      save:(record,reward)=>{
        arenaSave=record;
        if(reward){
          data=P.addPods(data,3);
          data.coins=Math.min(Number.MAX_SAFE_INTEGER,data.coins+reward);
          updateCounter();
        }
        storeState();
        return memoryOK;
      }
    });
  }
  $('skirmish').onclick=enterArena;
  // 老存档里的 flight 仍是嘟嘟机甲。两台机甲各记题目、星星和下一场的座驾。
  const mechs={
    dudu:window.Flight.restore(latest?.flight,'dudu'),
    missile:window.Flight.restore(latest?.missile,'missile')
  };
  let lastMech=latest?.lastMech==='dudu'?'dudu':'missile';
  function parkMechs(){
    for(const record of Object.values(mechs))if(record)record.active=false;
  }
  function openFlight(key=lastMech){
    if(busy || $('arena').open || $('flight').open || $('raid').open)return;
    lastMech=key;
    window.Flight.open(mechs[key],(record,prize=0)=>{
      const other=mechs[key==='missile'?'dudu':'missile'];
      if(other)other.active=false;
      mechs[key]=record;
      if(prize){
        data=P.addPods(data,3);
        data.coins=Math.min(Number.MAX_SAFE_INTEGER,data.coins+prize);
        updateCounter();
      }
      storeState();
      return memoryOK;
    },key,openFlight,mechRanks[key],mechRanks);
  }
  // 闯关的出战伙伴和独立机甲练习各自存档。换伙伴不会重新生成题目。
  const hangar=$('hangar');
  const cardId=key=>key==='dudu'?'Dudu':'Missile';
  let wing=['missile','dudu'].includes(currentSave?.wing)?currentSave.wing:null;
  const partner=()=>isCampaign()?wing:null;
  const wingRank=()=>mechRanks[partner()]||1;
  const power=()=>B.damage(data.ranks[chosenPlant],partner(),wingRank(),battle?.stage);
  function renderWing(){
    const active=partner(), fly=$('fly');
    const label=isCampaign()?'机甲出战':'机甲练习';
    $('game').dataset.wing=active||'';
    $('game').dataset.wingRank=wingRank();
    $('wingHull').hidden=!active||won;
    if(active)$('wingArt').src=M.art(active,wingRank());
    fly.querySelector('img').src=M.art(active||lastMech,mechRanks[active||lastMech]);
    fly.querySelector('span').textContent=label;
    fly.setAttribute('aria-label',label+(active?'，当前是'+wingRank()+' 级'+M.name(active):''));
  }
  let previewKey=null, previewRank=1, trial=0;
  function resetTrial(){
    // 换等级时移除上一轮弹道，旧动画完成时也不能报出别台机甲的招式。
    trial++;
    $('mechFx').replaceChildren();
    $('mechReport').textContent='';
    $('mechTry').disabled=false;
  }
  function showBay(message){
    resetTrial();
    previewKey=null;
    $('mechLab').hidden=true;
    $('mechBay').hidden=false;
    $('hangarTitle').textContent='机甲出战';
    $('mechGold').textContent=data.coins;
    $('mechPods').textContent=data.pods;
    for(const key of ['dudu','missile']){
      const id=cardId(key), button=$('wing'+id), rank=mechRanks[key];
      button.setAttribute('aria-pressed',String(wing===key));
      button.querySelector('b').textContent=M.name(key)+' '+rank+' 级';
      button.querySelector('img').src=M.art(key,rank);
      button.querySelector('span').textContent=M.skill(key,rank)+' · 合击 +'+rank;
      button.querySelector('strong').textContent=wing===key?'✓ 已出战':'闯关出战';
      const tune=$('upgrade'+id);
      tune.textContent=M.price(rank)?'↑ 升级'+(key==='dudu'?'嘟嘟':'导弹'):'★ 满级试招';
      tune.setAttribute('aria-label',M.name(key)+'，'+tune.textContent);
    }
    $('wingLead').textContent=message||(won?'选好机甲，下一关一起出发！':'点升级，免费试试新招式！');
    hangar.scrollTop=0;
  }
  function preview(key,rank){
    if(!hangar.open || busy)return;
    resetTrial();
    const current=mechRanks[key];
    previewKey=key;
    previewRank=rank;
    $('mechBay').hidden=true;
    $('mechLab').hidden=false;
    $('hangarTitle').textContent=M.name(key)+'升级';
    for(let i=1;i<=3;i++){
      $('preview'+i).textContent=i+' 级'+(i===current?' · 当前':'');
      $('preview'+i).setAttribute('aria-pressed',String(i===rank));
    }
    $('mechDemo').src=M.art(key,rank);
    $('mechDemo').alt=rank+' 级'+M.name(key);
    $('mechMove').textContent=M.skill(key,rank);
    $('mechCombo').textContent='闯关合击 +'+rank+' · 最多连发 '+(rank+2)+(key==='dudu'?' 颗':' 枚');
    $('mechArea').textContent='混合战场 · '+window.Squad.skillFor(key,rank);
    const cost=M.price(current), confirm=$('upgradeConfirm');
    confirm.disabled=rank!==current+1 || !M.upgrade(data,mechRanks,key);
    if(rank===current+1 && cost){
      const missing=[];
      if(cost.coins>data.coins)missing.push((cost.coins-data.coins)+' 金币');
      if(cost.pods>data.pods)missing.push((cost.pods-data.pods)+' 颗进化种子');
      $('mechBill').textContent=missing.length?'还差 '+missing.join(' 和 '):'升级后，闯关、混合战场和练习都能用！';
      confirm.innerHTML='升到 '+rank+' 级 '+window.PlantBase.cost(cost.coins,cost.pods);
    }else{
      $('mechBill').textContent=rank>current?'先升到 '+(current+1)+' 级，再来升级吧！':'可以免费试招，出战时用最高等级。';
      confirm.textContent=rank>current?'先升 '+(current+1)+' 级':rank===3?'★ 已满级':'已拥有';
    }
    hangar.scrollTop=0;
  }
  for(const key of ['dudu','missile']){
    $('upgrade'+cardId(key)).onclick=()=>{
      preview(key,Math.min(3,mechRanks[key]+1));
      $('preview'+previewRank).focus({preventScroll:true});
      fx.play('open');
    };
  }
  for(let i=1;i<=3;i++)$('preview'+i).onclick=()=>{
    if(previewKey){preview(previewKey,i);fx.play('tap');}
  };
  $('upgradeCancel').onclick=()=>{
    const id=cardId(previewKey);
    showBay();
    $('upgrade'+id).focus({preventScroll:true});
  };
  $('upgradeConfirm').onclick=()=>{
    const key=previewKey;
    if(!hangar.open||busy||!key||previewRank!==mechRanks[key]+1)return;
    const purchase=M.upgrade(data,mechRanks,key);
    if(!purchase)return;
    mechRanks=purchase.ranks;
    data.coins=purchase.coins;
    data.pods=purchase.pods;
    storeState();
    updateCounter();
    renderWing();
    if(wing===key&&!won){setRank(chosenPlant);instruct();}
    showBay(memoryOK?M.name(key)+'升到 '+mechRanks[key]+' 级，学会了'+M.skill(key,mechRanks[key])+'！':'已升级，本次进度只能临时保存。');
    fx.play('unlock');
    const card=$('wing'+cardId(key));
    card.focus({preventScroll:true});
    if(motion()&&card.animate)card.animate([{scale:1},{scale:1.05,filter:'brightness(1.3)'},{scale:1}],{duration:550});
  };
  $('mechTry').onclick=async()=>{
    if(!hangar.open||!previewKey||$('mechTry').disabled)return;
    const key=previewKey, rank=previewRank, turn=++trial;
    $('mechReport').textContent='';
    $('mechTry').disabled=true;
    try{
      await window.Wing.fire({team:key,rank,combo:true,origin:$('mechDemo'),target:$('mechTarget'),
        layer:$('mechFx'),motion:motion()});
      if(hangar.open&&turn===trial){
        $('mechReport').textContent=M.skill(key,rank)+'！连发 '+(rank+2)+(key==='dudu'?' 颗种子':' 枚导弹')+'，试招不花金币。';
      }
    }finally{if(turn===trial)$('mechTry').disabled=false;}
  };
  function openHangar(){
    if(busy||hangar.open)return;
    if(!isCampaign()){openFlight();return;}
    fx.play('open');
    showBay();
    hangar.showModal();
    $(wing==='missile'?'wingMissile':'wingDudu').focus({preventScroll:true});
  }
  function deploy(key){
    if(!hangar.open||busy)return;
    wing=key;
    hangar.close();
    storeState();
    renderWing();
    if(!won){setRank(chosenPlant);instruct();}
    const label=key?M.name(key)+'出战！':'植物单独出战！';
    $('live').textContent=label;
    fx.play(key?'takeoff':'tap');
    if(key&&!won&&motion()&&$('wingHull').animate){
      $('wingHull').animate([{translate:'-65% -15%',opacity:0},{translate:'4% 0',offset:.78},{translate:'0 0',opacity:1}],
        {duration:465,easing:'ease-out'});
    }
  }
  $('fly').onclick=openHangar;
  $('wingDudu').onclick=()=>deploy('dudu');
  $('wingMissile').onclick=()=>deploy('missile');
  $('wingNone').onclick=()=>deploy(null);
  $('wingArena').onclick=()=>{hangar.close();enterArena();};
  $('wingPractice').onclick=()=>{hangar.close();openFlight();};
  let raidSave=window.Patrol.recover(latest?.raid,data.raidCleared);
  function openRaid(){
    if(busy || $('arena').open || $('flight').open || $('raid').open)return;
    window.Raid.open({saved:raidSave,cleared:data.raidCleared,asset,look,portrait,
      save:(state,done,gain=0)=>{
        raidSave=state;
        data.raidCleared=done;
        if(gain){
          data=P.addPods(data,gain===25?3:1);
          data.coins=Math.min(Number.MAX_SAFE_INTEGER,data.coins+gain);
          updateCounter();
        }
        storeState();
        return memoryOK;
      }
    });
  }
  $('raidDoor').onclick=openRaid;
  function openBase(){
    if(busy || $('base').open)return;
    if(album.open)album.close();
    fx.play('open');
    window.PlantBase.open({state:data,portrait,memoryOK,save:next=>{
      const changed=next.plant!==data.plant || next.ranks[next.plant]!==data.ranks[data.plant];
      data=next;
      storeState();
      updateCounter();
      if(changed&&!won){setPlant(data.plant);instruct();}
      return memoryOK;
    }});
  }
  $('baseDoor').onclick=$('fromBook').onclick=openBase;
  const combo=rank=>['','单发','双连击','三连击','四连击','五连击'][rank];
  function storeState(){
    try {localStorage.setItem(saveKey,JSON.stringify({...data,battles,medals,wing,mechRanks,arena:arenaSave,flight:mechs.dudu,missile:mechs.missile,lastMech,raid:raidSave}));memoryOK=true;} catch {memoryOK=false;}
    $('storageNote').hidden=memoryOK;
  }
  function updateCounter() {
    $('amount').textContent=data.seeds;
    $('wallet').textContent=data.coins;
    $('goldCount').textContent=data.coins;
    $('podCount').textContent=data.pods;
    collection.classList.toggle('canGrow',H.roster.some(a=>a.type==='plant'&&P.canUpgrade(data,a.id)));
    collection.setAttribute('aria-label','菜园图鉴，已收集 '+data.seeds+' 粒金种子，'+data.coins+' 枚金币，升级植物');
    collection.title='切换伙伴，升级植物';
  }
  function setPlant(id) {
    if(id!==chosenPlant)releaseIce();
    chosenPlant = id;
    plant.dataset.hero=id;
    setRank(id);
    showSkill();
    for(const pose of ['ready','bite','happy']){
      plant.querySelector('.'+pose).src=portrait(id,pose);
    }
    for(const key of tray.children){
      key.setAttribute('aria-label',(id==='cuke' ? '吃 ' : '捉 ')+key.dataset.n+' 只');
    }
  }
  // 手动冰冻让整队停下来，方便按自己的节奏点数。它本身不减少数量。
  function showSkill(){
    $('holdStill').hidden=chosenPlant!=='ice' || !!exercise || won || comparing;
  }
  function releaseIce(){
    pack.classList.remove('chilled');
    $('holdStill').setAttribute('aria-pressed','false');
    $('holdStill').textContent='❄ 冻住';
  }
  $('holdStill').onclick=()=>{
    if(busy||won||chosenPlant!=='ice'||exercise)return;
    if(pack.classList.contains('chilled')){
      releaseIce();
      fx.play('tap');
      $('live').textContent='冻住的果冻又能动啦！';
    }else{
      pack.classList.add('chilled');
      $('holdStill').setAttribute('aria-pressed','true');
      $('holdStill').textContent='解除冰冻';
      $('live').textContent='全冻住啦，点僵尸数一数！';
      fx.play('ice');
    }
  };
  function setRank(id) {
    const rank=data.ranks[id];
    const team=partner();
    const label=(rank>=4&&!battle&&!team?form(id,rank)+' · ':'')+rank+' 级'+(battle?' · 攻击 '+power():'');
    $('rankTag').textContent=label;
    plant.setAttribute('aria-label',team?wingRank()+' 级'+M.name(team)+'和'+form(id,rank)+'，'+label:rank>=4&&!battle?label:form(id,rank)+'，'+label);
    plant.dataset.rank=rank;
  }
  function drawUpgrade(){
    const id=data.plant, cost=P.price(data,id), button=$('upgrade');
    const rank=data.ranks[id], amount=10+P.bonus(data,id);
    const preview=cost?rank+1:rank;
    $('evolution').src=portrait(id,'ready',preview);
    $('evolution').alt=preview+' 级'+form(id,preview)+'造型';
    $('boostPower').textContent='攻击 '+B.damage(rank)+(cost?'→'+B.damage(preview):'')+' · '+combo(preview);
    $('boostDesc').textContent='每关金币 '+amount+(cost?'→'+(10+P.bonus({...data,ranks:{...data.ranks,[id]:preview}},id)):'');
    $('boostName').textContent=form(id,preview)+' '+rank+(cost?'→'+preview:'')+' 级';
    const pods=P.podCost(data,id);
    button.disabled=!P.canUpgrade(data,id);
    button.title=cost?'升级需要 '+cost+' 枚金币'+(pods?'和 '+pods+' 颗进化种子':''):'已经是最高等级';
    button.innerHTML=cost?'<span>'+(button.disabled?'还差':'升级')+'</span>'+window.PlantBase.cost(
      button.disabled?Math.max(0,cost-data.coins):cost,button.disabled?Math.max(0,pods-data.pods):pods):'已满级';
    button.setAttribute('aria-label',button.title);
    for(const card of $('plantList').children){
      const hero=card.dataset.id;
      card.querySelector('.portrait').src=portrait(hero,'ready');
      if(H.owned(look(hero),data))card.querySelector('small').textContent=data.ranks[hero]+' 级'+(hero===id?' ✓':'');
    }
  }
  $('upgrade').onclick=()=>{
    const id=data.plant, next=P.upgrade(data,id);
    if(!next)return;
    data=next;
    storeState();
    updateCounter();
    drawUpgrade();
    if(chosenPlant===id&&!won){setPlant(id);instruct();}
    guide.textContent=form(id,data.ranks[id])+'升到 '+data.ranks[id]+' 级啦！'+attackName(id)+' · '+combo(data.ranks[id])+'，攻击力 '+B.damage(data.ranks[id])+'！';
    fx.play('unlock');
    const card=$('plantList').querySelector('[aria-pressed=true]');
    if(motion()&&card?.animate)card.animate([{transform:'scale(1)'},{transform:'translateY(-6px) scale(1.08)'},{transform:'scale(1)'}],{duration:550});
  };
  function applyZombie(){
    // 换队员不改变这道题的总数、点数标记和已经完成的第一步。
    const last=pack.lastElementChild;
    if(!last)return;
    const id=data.zombie;
    last.classList.toggle('giant',id==='giant');
    last.classList.toggle('star',id==='star');
    last.querySelector('img').src=asset(id==='jelly' ? last.dataset.skin : look(id).art);
    last.dataset.role=id==='jelly'?'果冻僵尸':look(id).name;
    if(!last.classList.contains('marked'))last.setAttribute('aria-label',last.dataset.role+'，点我数一数');
    pack.classList.toggle('bigGuest',id==='giant');
  }
  function showInfo(item){
    const left=H.owned(item,data)?0:item.cost-data.seeds;
    const ability=item.type==='plant'?window.Squad.skillFor(item.id,data.ranks[item.id]):window.Squad.powers[item.id];
    guide.textContent=(left>0?'还差 '+left+' 粒种子'+(item.gate?'，或打赢反攻第 '+item.gate+' 关。':'。'):item.name+' · ')+(ability?'混合战场中'+ability:item.detail);
  }
  function select(item){
    if(!H.owned(item,data)){fx.play('hint');showInfo(item);return;}
    data[item.type]=item.id;
    storeState();
    if(!won){
      if(item.type==='plant') {setPlant(item.id);instruct();}
      else applyZombie();
    }
    for(const cell of album.querySelectorAll('.entry')){
      const choice=look(cell.dataset.id);
      const chosen=data[choice.type]===choice.id;
      cell.setAttribute('aria-pressed',String(chosen));
      if(H.owned(choice,data))cell.querySelector('small').textContent=chosen?'已选':'选我';
    }
    showInfo(item);
    if(battle&&!won&&item.type==='zombie')guide.textContent='已选'+item.name+'，普通关再见！这关要打咕噜博士。';
    drawUpgrade();
    fx.play('tap');
  }
  function showBook(plants){
    $('pickPlants').setAttribute('aria-pressed',String(plants));
    $('pickZombies').setAttribute('aria-pressed',String(!plants));
    $('plantList').parentElement.hidden=!plants;
    $('zombieList').parentElement.hidden=plants;
    guide.textContent=plants?'选植物看新造型，升级就能学会连击！':'点僵尸看本领，混合战场里都能遇到！';
  }
  $('pickPlants').onclick=()=>showBook(true);
  $('pickZombies').onclick=()=>showBook(false);
  collection.onclick=()=>{
    if(busy || album.open)return;
    fx.play('open');
    $('stock').textContent=data.seeds;
    const next=H.roster.filter(r=>!H.owned(r,data)).sort((a,b)=>a.cost-b.cost)[0];
    $('forecast').textContent=next?'再收 '+(next.cost-data.seeds)+' 粒解锁'+next.name:'全部解锁啦！';
    $('plantList').replaceChildren();
    $('zombieList').replaceChildren();
    for(const item of H.roster){
      const card=document.createElement('button');
      const locked=!H.owned(item,data), selected=data[item.type]===item.id;
      card.className='entry'+(locked?' locked':'');
      card.setAttribute('aria-pressed',String(selected));
      card.dataset.id=item.id;
      const status=locked ? '<img src="./art/seed.webp" alt="">'+item.cost+' 粒解锁' : (selected?'已选':'选我');
      card.innerHTML='<img class="portrait" alt="" src="'+asset(item.art)+'"><b>'+item.name+'</b><small>'+status+'</small>';
      card.onclick=()=>select(item);
      $(item.type+'List').append(card);
    }
    showBook(true);
    guide.textContent=battle&&!won?'换植物也能接着打哦！':'选植物看新造型，升级就能学会连击！';
    drawUpgrade();
    album.showModal();
    album.scrollTop=0;
  };
  function setScene(id){
    $('game').dataset.phase=id;
    renderWing();
    $('game').classList.toggle('chain',!!exercise?.op2);
    $('harvest').hidden=id!=='compare';
    $('field').hidden=id==='compare';
    $('turn').hidden=id!=='play';
    $('after').hidden=id!=='result';
    $('solved').hidden=id!=='result';
    $('countBoard').hidden=id!=='play'||!exercise;
    $('game').classList.toggle('math',id==='play'&&!!exercise);
    $('rival').hidden=id!=='play'||!battle;
    $('game').classList.toggle('fight',!$('rival').hidden);
    answers.hidden=!exercise;
    tray.hidden=!!exercise;
    $('make').disabled=id==='compare';
    comparing=id==='compare';
    showSkill();
  }
  function showPrizeQuestion(restored){
    puzzle=restored || H.question(data.seeds);
    const more=puzzle.ask==='more';
    setScene('compare');
    $('level').querySelector('span').textContent='收种子';
    message('哪一篮的种子更<strong>'+(more?'多':'少')+'</strong>？');
    $('tips').textContent='点选一篮，一样多就点等号';
    $('tips').className='';
    for(const side of ['left','right']){
      const card=$(side), count=puzzle[side];
      card.className='basket';
      card.setAttribute('aria-label',(side==='left'?'左篮 ':'右篮 ')+count+' 粒');
      card.querySelector('b').textContent=count+' 粒';
      const pile=card.querySelector('.pile');
      pile.innerHTML='<img src="./art/seed.webp" alt="">'.repeat(count);
      pile.dataset.n=count;
    }
    $('equal').classList.remove('rightAnswer');
    for(const el of $('baskets').children)el.disabled=false;
    if(!restored)fx.play('win');
    checkpoint();
  }
  function pairsHint(){
    // 两排种子从左边对齐，没配成对的种子保留金色。
    const {left:a,right:b}=puzzle;
    $('tips').className='matching';
    $('tips').innerHTML=[a,b].map((n,i)=>'<span>'+(i?'右':'左')+Array.from({length:n},(_,k)=>
      '<img src="./art/seed.webp" alt="" class="'+(k<Math.min(a,b)?'pair':'extra')+'">').join('')+'</span>').join('')+
      '<b>'+(a===b?'两边刚好配成对！':'看看哪边多了 '+Math.abs(a-b)+' 粒')+'</b>';
  }
  function animateToBank(el){
    if(!motion()||!el.animate)return;
    const s=el.getBoundingClientRect(),e=collection.getBoundingClientRect();
    for(let i=0;i<2;i++){
      const img=new Image();
      img.src=asset('seed');
      img.className='coin';
      const x=s.x+s.width*.5,y=s.y+s.height*.5;
      img.style.left=x+'px';img.style.top=y+'px';
      $('sparkles').append(img);
      const dx=e.x+e.width*.15-x, dy=e.y+e.height*.5-y;
      img.animate([{transform:'scale(.6)'},{transform:'translate('+dx*.4+'px,'+(dy*.5-45)+'px) rotate(-28deg) scale(1.3)',offset:.46},
        {transform:'translate('+dx+'px,'+dy+'px) scale(.55)'}],{duration:590,easing:'ease-in-out',delay:i*135,fill:'both'})
        .finished.then(()=>img.remove(),()=>img.remove());
    }
  }
  let advanceTimer;
  function cancelAdvance(){
    clearTimeout(advanceTimer);
    advanceTimer=undefined;
  }
  function advance(){
    if(!won || busy || comparing || document.querySelector('dialog[open]'))return;
    cancelAdvance();
    if(isCampaign()?atEnd():campaignComplete()){
      $('next').textContent='查看地图';
      openMap();
      return;
    }
    fx.play('open');
    resume();
  }
  function autoAdvance(){
    cancelAdvance();
    if(!isCampaign())return;
    const last=atEnd(), label=last?'查看地图':'下一关';
    const destination=last?'返回闯关地图':'进入第 '+data.current+' 关';
    $('live').textContent+='，3 秒后自动'+destination;
    let remaining=3;
    function tick(){
      // 看图鉴、选关或暂时切到别的窗口时，不在后台换题。
      if(!document.hidden && !document.querySelector('dialog[open]')){
        if(!remaining){advance();return;}
        $('next').textContent=label+' · '+remaining+'秒';
        remaining--;
      }
      advanceTimer=setTimeout(tick,1000);
    }
    tick();
  }
  function showWin(unlocked,a,b,gain,pods) {
    setScene('result');
    $('level').querySelector('span').textContent=secret?'亲子挑战':practice?free[practice-101]+'练习':atEnd()?'全部过关！':'第 '+(level+1)+' 关';
    message('');
    goal.textContent=cheer!==defaultCheer ? cheer : exercise ? '算对啦！' : chosenPlant!=='cuke' ? '两次刚刚好！' : cheer;
    $('podPrize').querySelector('em').textContent='+'+pods;
    $('podPrize').setAttribute('aria-label','获得 '+pods+' 颗进化种子');
    $('coinPrize').querySelector('em').textContent='+'+gain;
    $('coinPrize').setAttribute('aria-label','获得 '+gain+' 枚金币');
    const preview=plant.querySelector('.happy');
    if(unlocked) {
      if(unlocked.type==='plant')setPlant(unlocked.id);
      else {
        preview.src=asset(unlocked.art);
        plant.setAttribute('aria-label',unlocked.name);
      }
    }
    if(unlocked?.type==='zombie')plant.removeAttribute('data-rank');
    $('announcement').textContent=unlocked?'解锁了'+unlocked.name+'！':(P.canUpgrade(data,data.plant)?'去基地升级'+look(data.plant).name+'吧！':'已收集 '+data.seeds+' 粒金种子');
    if(battle)goal.textContent='打败咕噜博士啦！';
    $('relation').textContent=battle?'答对 '+battle.solved+' 题':a+(a===b?' = ':a>b?' > ':' < ')+b;
    $('live').textContent=$('relation').textContent+'，获得两粒金种子、'+pods+'颗进化种子和'+gain+'枚金币，'+$('announcement').textContent;
    fx.play(unlocked?'unlock':'win');
    confetti();
    autoAdvance();
  }
  async function compareChoice(side) {
    if(!comparing || busy || !puzzle || album.open || tutorial.open)return;
    const source=$(side);
    if(H.answer(puzzle)!==side){
      pairsHint(); fx.play('hint');
      if(motion())source.animate([{translate:'0'},{translate:'-5px'},{translate:'5px'},{translate:'0'}],{duration:270});
      return;
    }
    const keyboard=source.matches(':focus-visible');
    setBusy(true);
    for(const el of $('baskets').children)el.disabled=true;
    const {left:a,right:b}=puzzle;
    puzzle=null;
    const payout=P.reward(data,isCampaign()?level+1:0,chosenPlant);
    data=payout.state;
    // 提前存下次首领战。刷新时可以区分将要挑战最终关和已经打完最终关。
    if(isCampaign() && B.spec(data.current) && !battles[data.current]){
      battles[data.current]=B.start(data.current);
    }
    storeState();
    source.classList.add('rightAnswer');
    $('tips').className='';
    $('tips').textContent=a===b?'一样多，都是 '+a+' 粒！':(a>b?'左':'右')+'篮比'+(a>b?'右':'左')+'篮多 '+Math.abs(a-b)+' 粒！';
    animateToBank(source);
    fx.play('seed');
    await wait(motion()?720:250);
    updateCounter();
    await wait(390);
    setBusy(false);
    showWin(payout.unlocked,a,b,payout.gain,payout.pods);
    if(keyboard)$('next').focus({preventScroll:true});
  }
  for(const side of ['left','right','equal'])$(side).onclick=()=>compareChoice(side);

  // 让豌豆沿抛物线飞向目标，泡泡则慢慢升起。
  async function shoot(x,y,rect,i,moving) {
    const berry=chosenPlant==='berry', ice=chosenPlant==='ice';
    const soundName=berry?'bubble':chosenPlant;
    if(!moving){if(!i)fx.play(soundName);return;}
    const shot=document.createElement('i');
    shot.className='shot '+chosenPlant;
    if(ice)shot.textContent='❄';
    shot.style.setProperty('--power',1+.14*(data.ranks[chosenPlant]-1));
    shot.style.left=x+'px';shot.style.top=y+'px';
    const dx=rect.x+rect.width*.5-x,dy=rect.y+rect.height*.5-y;
    const time=270+Math.min(165,Math.abs(dx)*.14);
    const arc=Math.min(85,Math.abs(dx)*.17);
    $('sparkles').append(shot);
    if(ice){if(i===0)fx.play('ice');}else if(!berry)fx.play(soundName);
    const frames=Array.from({length:15},(_,i)=>{
      const t=i/14;
      return {transform:'translate('+dx*t+'px,'+(dy*t-4*arc*t*(1-t))+'px) scale('+(berry?.4+t*1.4:.85)+')'};
    });
    await shot.animate(frames,{duration:time,fill:'forwards'}).finished.catch(()=>{});
    if(berry)fx.play('bubble');
    shot.remove();
  }

  async function freeze(target,moving) {
    target.classList.add('frozen');
    const shell=document.createElement('span');
    shell.className='iceBlock';
    shell.setAttribute('aria-hidden','true');
    shell.textContent='❄';
    target.append(shell);
    await wait(moving?780:380);
  }
  function makeKeys(node, choose) {
    for (let n = 1; n <= 5; n++) {
      const key = document.createElement('button');
      key.className = 'key';
      key.dataset.n = n;
      key.innerHTML = n + '<span class="pips" aria-hidden="true">' + '<i></i>'.repeat(n) + '</span>';
      key.setAttribute('aria-label', node === tray ? '吃 ' + n + ' 只' : '选 ' + n);
      key.addEventListener('click', () => choose(n, key));
      node.appendChild(key);
    }
  }
  function setBusy(on) {
    busy = on;
    for(const b of [...tray.children,...answers.children,collection,$('baseDoor'),$('mapButton'),$('skirmish'),$('fly'),$('raidDoor'),$('holdStill'),$('make'),$('help'),$('undo')]) b.disabled = on;
    pack.setAttribute('aria-busy',String(on));
  }
  function mark(jelly) {
    if(busy || won) return;
    if(jelly.classList.contains('marked')) {
      if (marked !== pack.children.length) {
        fx.play('tap');
        return;
      }
      clearMarks();
      $('live').textContent = '可以重新数啦';
      fx.play('tap');
      return;
    }
    jelly.dataset.index = ++marked;
    jelly.classList.add('marked');
    jelly.setAttribute('aria-label','数到第 ' + marked + ' 只');
    fx.play('count');
    $('live').textContent = '第 ' + marked + ' 只';
    if(motion()) jelly.animate([{transform:'translateY(0)'},{transform:'translateY(-10%)'},{transform:'translateY(0)'}],{duration:300,easing:'ease-out'});
  }
  function clearMarks(){
    marked = 0;
    $('live').textContent = '';
    for(const j of pack.children){
      j.classList.remove('marked');
      j.setAttribute('aria-label',(j.dataset.role||'果冻僵尸')+'，点我数一数');
      j.removeAttribute('data-index');
    }
  }
  function arrange() {
    const n = pack.children.length;
    pack.dataset.count = n;
    pack.classList.toggle('many',n>5);
    pack.style.setProperty('--columns',n>3 ? Math.ceil(n/2) : Math.max(n,1));
    pack.style.setProperty('--smallCols',Math.max(1, n<=3 ? n-1 : Math.ceil((n-1)/2)));
    pack.style.setProperty('--rows',n>3 ? 2 : 1);
    pack.setAttribute('aria-label','还有 ' + n + ' 只果冻僵尸，点一下数一数');
    marked = 0;
  }
  function lineUp() {
    pack.replaceChildren();
    for(let i=0; i<total; i++) {
      const j = document.createElement('button');
      j.className = 'jelly';
      j.setAttribute('aria-label','果冻僵尸，点我数一数');
      j.style.setProperty('--beat',(-i * .71) + 's');
      const image = new Image();
      image.alt = '';
      image.draggable = false;
      j.dataset.skin=skins[(i+level)%skins.length];
      image.src = asset(j.dataset.skin);
      j.appendChild(image);
      j.addEventListener('click',() => mark(j));
      pack.appendChild(j);
    }
    applyZombie();
    arrange();
  }
  function message(text,hint = false){
    clearTimeout(resetText);
    goal.classList.toggle('hint',hint);
    goal.classList.remove('pop');
    goal.innerHTML = text;
    if(hint) {
      void goal.offsetWidth;
      goal.classList.add('pop');
      resetText = setTimeout(instruct,3900);
    }
  }
  function instruct() {
    if(won || busy)return;
    if(exercise){
      const {a,b,op}=steps.part(exercise,second);
      $('undo').hidden=true;
      if(exercise.op2){
        const tag=practice?free[practice-101]:'第 '+levelId()+' 关'+(battle?' · BOSS':'');
        $('level').querySelector('span').innerHTML=tag+' · '+steps.formula(exercise,second);
      }
      message(value(a)+' '+op+' '+value(b)+' = <span>?</span>');
      if(battle){
        const left=Math.ceil(battle.hp/power());
        prompt.textContent=(battle.solved?'再答对 ':'答对 ')+left+' 题就赢啦！';
      }else prompt.textContent=op==='+'?'合起来有几颗？':'还剩几颗？';
      if(exercise.op2){
        const step=second?'第 2 步':'第 1 步';
        const left=battle?Math.ceil(battle.hp/power()):0;
        const clue=L.lesson(levelId(),second)||(second?(op==='+'?'接着加':'接着减'):'先算左边');
        prompt.textContent=step+' · '+(battle?'还要答对 '+left+' 题':clue);
      }
      return;
    }
    const normal=chosenPlant==='cuke';
    $('undo').hidden = first === null;
    if(first === null){
      message((normal?'分两口吃光 ':'分两次捉完 ') + value(total) + ' 只果冻僵尸');
      prompt.textContent = recent ? '换个数试试？' : normal?'第一口吃几只？':'第一次捉几只？';
    } else {
      message((normal?'吃了 ':'捉了 ') + value(first) + ' 只，还剩几只？');
      prompt.textContent = normal?'第二口吃几只？':'第二次捉几只？';
    }
  }
  // 普通闯关只在确定的步骤落盘；练习和家人出题不会写入地图上的题目。
  function checkpoint(){
    if(!isCampaign())return;
    data.current=level+1;
    if(battle){
      battles[level+1]={...battle,second};
      data.checkpoint=null;
    }else data.checkpoint={level:level+1,first,exercise,puzzle,second,hero:chosenPlant};
    storeState();
  }
  const goodPuzzle=q=>q&&[q.left,q.right].every(n=>Number.isInteger(n)&&n>=1&&n<=5)&&['more','less'].includes(q.ask);
  function resume(){
    practice=0;
    secret=null;
    level=data.current-1;
    const cp=data.checkpoint;
    start(null,cp?.level===level+1?cp:null);
  }
  function start(previous=null,cp=null,preview=false){
    cancelAdvance();
    releaseIce();
    recent=previous;
    won=false;
    first=null;
    puzzle=null;
    exercise=null;
    const code=levelId();
    battle=isCampaign()&&B.spec(code)?battles[code]||B.start(code):null;
    const math=!secret&&(!!battle||code>=7);
    if(battle){
      exercise=battle.q;
      const boss=B.spec(code);
      $('ride').textContent=' · '+boss.name;
      window.Doctor.mount($('vehicle').querySelector('img'),boss);
      $('vehicle').querySelector('img').alt='咕噜博士驾驶'+boss.name;
      showHealth(battle);
    }else if(math){
      exercise=L.valid(code,cp?.exercise)?cp.exercise:L.make(code);
      if(exercise!==cp?.exercise)cp=null;
    }
    second=!!exercise?.op2 && (battle||cp)?.second===true;
    total=math?1:secret?secret[0]+secret[1]:levels[level];
    $('level').querySelector('span').textContent=secret?'亲子挑战':practice?free[practice-101]+'练习':'第 '+code+' 关'+(battle?' · BOSS':'');
    $('game').dataset.zone=secret?'garden':practice?zones[[1,2,3,4,5][practice-101]]:zones[Math.floor((code-1)/6)];
    plant.className='';
    setScene('play');
    setPlant(data.plant);
    tray.setAttribute('aria-label','选择本次数量');
    pack.hidden=!!battle;
    $('live').textContent='';
    $('sparkles').replaceChildren();
    if(battle)pack.replaceChildren();else lineUp();
    if(math)drawQuestion();
    else if(cp&&pairs(total).some(pair=>pair[0]===cp.first)){
      first=cp.first;
      [...pack.children].slice(0,first).forEach(node=>node.remove());
      arrange();
    }
    setBusy(false);
    if(!battle&&(math||first!==null)&&goodPuzzle(cp?.puzzle)){
      const player=look(cp.hero);
      if(player?.type==='plant'&&H.owned(player,data))setPlant(cp.hero);
      finish(math?exercise.answer:total-first,cp.puzzle);
      return;
    }
    instruct();
    if(!preview)checkpoint();
  }
  // 每五颗间隔一下，每行十颗。绿色和橙色合起来，减掉的用红线划掉。
  function drawQuestion(){
    const part=steps.part(exercise,second), {choices}=part;
    steps.beads($('beads'),$('countTip'),part,()=>busy||won);
    answers.replaceChildren();
    choices.forEach((n,i)=>{
      const button=document.createElement('button');
      button.className='key';
      button.dataset.n=[1,3,4][i];
      button.setAttribute('aria-label','答案 '+n);
      button.textContent=n;
      button.onclick=()=>chooseAnswer(n,button);
      answers.append(button);
    });
  }
  async function chooseAnswer(n,button){
    if(busy||won||!exercise)return;
    const {a,b,op,answer}=steps.part(exercise,second);
    if(n!==answer){
      fx.play('hint');
      prompt.textContent=n>answer?'多了一点，再试试':'少了一点，再试试';
      $('countTip').textContent=op==='+'?'点绿豆和橙豆一起数':answer===0?'全划掉了，还剩几颗？':'点没划掉的豆子数一数';
      if(motion()&&button.animate)button.animate([{translate:'0'},{translate:'-6px'},{translate:'6px'},{translate:'0'}],{duration:280});
      return;
    }
    const keyboard=button.matches(':focus-visible');
    setBusy(true);
    button.classList.add('pressed');
    message(value(a)+' '+op+' '+value(b)+' = '+value(answer));
    if(exercise.op2&&!second){
      second=true;
      checkpoint();
      fx.play('count');
      prompt.textContent='算对了，接着算！';
      await wait(motion()?580:210);
      drawQuestion();
      setBusy(false);
      instruct();
      if(keyboard)answers.firstElementChild.focus({preventScroll:true});
      return;
    }
    if(battle)return attackBoss(n,keyboard);
    const target=pack.lastElementChild, rect=target.getBoundingClientRect();
    const moving=motion()&&!!target.animate;
    plant.className='eating';
    const origin=attackOrigin().getBoundingClientRect();
    prompt.textContent=chosenPlant==='ice'?'雪花冻住它啦！':'答对啦！';
    await fireAt(target);
    if(chosenPlant==='ice')await freeze(target,moving);
    if(moving){
      const dx=origin.left+origin.width*.70-(rect.left+rect.width/2);
      await target.animate([{transform:'scale(1)'},{transform:chosenPlant==='cuke'?'translate('+dx+'px,-8%) scale(.08)':'translateY(-30%) scale(.35)',opacity:0}],{duration:510,fill:'forwards',easing:'ease-in'}).finished.catch(()=>{});
    }else await wait(350);
    setBusy(false);
    finish(answer);
    if(keyboard)$('left').focus({preventScroll:true});
  }
  function showHealth(state){
    const max=B.spec(state.stage).hp, bar=$('meter');
    bar.setAttribute('aria-valuemax',max);
    bar.setAttribute('aria-valuenow',state.hp);
    $('health').textContent=state.hp+' / '+max;
    bar.innerHTML='<i></i>'.repeat(state.hp)+'<i class="spent"></i>'.repeat(max-state.hp);
  }
  function attackOrigin(){
    return partner()?plant.querySelector('.bite'):plant;
  }
  function fireAt(target,win=false){
    const layer=$('sparkles'), moving=motion(), team=partner();
    const plantShot=window.Attacks.fire({hero:chosenPlant,rank:data.ranks[chosenPlant],origin:attackOrigin(),
      target,layer,win,motion:moving});
    if(!team||!window.Wing)return plantShot;
    const symbol=exercise?.op2||exercise?.op;
    const combo=win || !symbol || symbol===(team==='dudu'?'+':'−');
    // 动画不可用时也要让答题流程走完。
    return Promise.allSettled([plantShot,window.Wing.fire({team,rank:wingRank(),combo,origin:$('wingHull'),target,layer,motion:moving})]);
  }
  async function attackBoss(n,keyboard){
    const rank=data.ranks[chosenPlant], next={...B.hit(battle,n,rank,Math.random,partner(),wingRank()),second:false};
    second=false;
    const dealt=battle.hp-next.hp;
    const victory=next.hp===0;
    let payout;
    // 先存下整次命中或结算，再播动画。刷新后既不会丢掉已答的题，也不会重复发奖。
    if(victory){
      payout=P.reward(data,battle.stage,chosenPlant);
      data=payout.state;
      delete battles[battle.stage];
      if(!medals.includes(battle.stage))medals.push(battle.stage);
    }else battles[battle.stage]=next;
    storeState();
    plant.className='eating';
    prompt.textContent=partner()?M.skill(wing,wingRank())+' · 合击！':attackName(chosenPlant)+(rank>1?' · '+combo(rank):'')+'！';
    const effect=fireAt($('vehicle'),victory);
    await wait(motion()?410:80);
    showHealth(next);
    const popup=$('impact');
    popup.textContent='−'+dealt;
    popup.hidden=false;
    await effect;
    popup.hidden=true;
    battle=next;
    exercise=battle.q;
    setBusy(false);
    if(victory){
      updateCounter();
      finish(n,null,payout);
      if(keyboard)$('next').focus({preventScroll:true});
    }else{
      plant.className='';
      drawQuestion();
      instruct();
      $('live').textContent='击中！博士还剩 '+battle.hp+' 点体力。';
      if(keyboard)answers.firstElementChild.focus({preventScroll:true});
    }
  }
  function hint(kind,n,delta) {
    fx.play('hint');
    if(first === null) {
      if(kind === 'less') message('还要留给下一次哦！',true);
      else message('下次最多 5 只，这次多选点',true);
    } else if(kind === 'more') {
      message('还会剩 ' + value(delta) + ' 只，多选一点！',true);
    } else {
      message('多选了 ' + value(delta) + ' 只，少选一点！',true);
    }
    if(!motion())return;
    const movers = [...pack.children].slice(kind==='more' ? n : 0);
    movers.forEach((j,i) => j.animate([
      {transform:'translateY(0)'},{transform:'translateY(-10%)'},{transform:'translateY(0)'}
    ],{delay:42*i,duration:350}));
  }
  async function eat(n,button){
    if(busy || won || editor.open || tutorial.open || album.open) return;
    const {kind,delta} = judge(total,first,n);
    if(kind === 'more' || kind === 'less'){hint(kind,n,delta);return;}
    releaseIce();
    const keyboard = button.matches(':focus-visible');
    setBusy(true);
    clearMarks();
    button.classList.add('pressed');
    fx.play('tap');
    const selected = [...pack.children].slice(0,n);
    const moving = motion() && !!plant.animate;
    plant.className = 'eating';
    const ranged=chosenPlant!=='cuke';
    message((ranged?(chosenPlant==='ice'?'冰冻了 ':chosenPlant==='berry'?'泡泡捉住 ':attackName(chosenPlant)+'击中 '):'啊呜！吃掉 ') + value(n) + ' 只！');
    // 飞向嘴巴的弧线取决于角色在当前屏幕上的实际位置。
    const target = attackOrigin().getBoundingClientRect();
    const w = Math.min(target.width, target.height * 438 / 494);
    const mouthX = target.left + target.width/2 + w*.21;
    const mouthY = target.bottom - w*494/438*.49;
    // 升级后对首个目标发动连击，捉到的数量仍按孩子选的数字计算。
    const empowered=!!partner() || data.ranks[chosenPlant]>1 || ['lotus','cactus','dragon','bamboo','nut','radish','bell'].includes(chosenPlant);
    if(empowered)await fireAt(selected[0]);
    await Promise.all(selected.map(async (j,i) => {
      const rect = j.getBoundingClientRect(), dx = mouthX - rect.left - rect.width/2, dy = mouthY-rect.top-rect.height/2;
      const arc = Math.min(rect.height*.76,Math.abs(dx)*.19);
      const k = moving ? 395 + (i*22) : 80;
      if(moving) await wait(125*i);
      if(ranged&&(!empowered||i)) await shoot(target.left+target.width/2+w*.32,target.bottom-w*.48,rect,i,moving);
      if(chosenPlant==='ice')await freeze(j,moving);
      j.classList.add('nibble');
      if(moving){
        const flight = ranged ? j.animate([
          {transform:'translateY(0) scale(1)'},
          {transform:'translateY(-11%) rotate(-8deg) scale(1.04)',offset:.32},
          {transform:'translateY(-60%) rotate(20deg) scale(.28)',opacity:0}
        ],{duration:chosenPlant==='berry'?385:215,fill:'forwards',easing:'ease-out'}) : j.animate([
          {transform:'translate(0,0) rotate(0) scale(1)'},
          {transform:'translate(' + dx*.45 + 'px,' + (dy*.45 - arc) + 'px) rotate(-18deg) scale(.89)',offset:.45},
          {transform:'translate(' + dx + 'px,' + dy + 'px) rotate(-48deg) scale(.05)'}
        ],{duration:k,easing:'ease-in',fill:'forwards'});
        await flight.finished.catch(()=>{});
      }else await wait(k);
      j.style.visibility = 'hidden';
      if(!ranged && (moving || !i))fx.play('bite');
    }));
    selected.forEach(j=>j.remove());
    arrange();
    button.classList.remove('pressed');
    plant.className = '';
    setBusy(false);
    if(kind === 'win') {
      finish(n);
      if(keyboard) $('left').focus({preventScroll:true});
    }
    else {
      first = n;
      checkpoint();
      instruct();
      if(keyboard) button.focus({preventScroll:true});
    }
  }
  function finish(n,restored=null,payout=null) {
    won = true;
    pack.hidden = true;
    plant.className = 'full';
    const {a,b,op,answer}=exercise || {a:first,b:n,op:'+',answer:total};
    $('solved').querySelector('.equation').innerHTML='<b>'+a+'</b> '+op+' <b>'+b+'</b> = <b>'+answer+'</b>';
    if(exercise?.op2)$('solved').querySelector('.equation').textContent=steps.full(exercise)+' = '+answer;
    const compare = $('compare');
    compare.hidden = !secret && !recent;
    if(secret) compare.textContent = secret[0]===first ? '猜中你藏的两个数啦！' : '你藏的是 ' + secret[0] + ' + ' + secret[1] + ' = ' + total;
    else if(recent) compare.textContent = first === recent[0] ? '和上次的分法一样！' : '上次是 ' + recent[0] + ' + ' + recent[1] + ' = ' + total;
    $('live').textContent = exercise?.op2 ? steps.full(exercise)+' 等于 '+answer : a + (op==='+'?' 加 ':' 减 ') + b + ' 等于 ' + answer + (compare.hidden?'':'，'+compare.textContent);
    $('again').textContent = secret ? '再出一题' : exercise?'再练一题':pairs(total).length>1?'换个方法':'再玩一次';
    $('next').textContent = isCampaign()?'下一关':campaignComplete()?'查看地图':'回去闯关';
    if(payout){
      $('again').textContent='再战一次';
      showWin(payout.unlocked,null,null,payout.gain,payout.pods);
    }else showPrizeQuestion(restored);
  }
  function confetti() {
    if(!motion() || !plant.animate) return;
    const colors = ['#ffc722','#ec5195','#3cb8ff','#ff6e3b','#a6ea3e','#fffbde'];
    for(let i=0;i<54;i++){
      const p = document.createElement('i');
      const x = Math.random() * 100;
      p.style.cssText = 'left:'+x+'%;top:-4%;background:'+colors[i%colors.length];
      $('sparkles').appendChild(p);
      p.animate([
        {transform:'translate(0,0)',opacity:1},
        {transform:'translate('+ (Math.random()*30-15)+'vw, 108vh) rotate('+(Math.random()*720+180)+'deg)',opacity:.65}
      ],{duration:1250+Math.random()*1050,delay:Math.random()*400,easing:'ease-in'}).finished.then(()=>p.remove());
    }
  }
  function resetDraft(){
    draft = [];
    $('slot1').textContent = '?';
    $('slot1').classList.remove('filled');
    $('editorPrompt').textContent = '偷偷选两个数，先选第一个';
    $('clearPair').disabled = true;
    $('picking').hidden = false;
    $('handoff').hidden = true;
  }
  function openEditor() {
    if(busy || editor.open || tutorial.open) return;
    resetDraft();
    $('handoff').querySelector('img').src=portrait(data.plant,'happy');
    fx.play('open');
    editor.showModal();
  }
  function pick(n) {
    if(draft.length>=2) return;
    fx.play('tap');
    draft.push(n);
    if(draft.length===1){
      $('slot1').textContent = n;
      $('slot1').classList.add('filled');
      $('editorPrompt').textContent = '再选一个数，可以和刚才一样';
      $('clearPair').disabled = false;
    }else{
      $('picking').hidden = true;
      $('handoff').hidden = false;
      $('slot1').textContent = '?';
      $('startCustom').focus({preventScroll:true});
    }
  }
  $('startCustom').onclick = () => {
    practice=0;
    secret = draft.slice();
    editor.close();
    fx.play('open');
    start();
  };
  $('rechoose').onclick = $('clearPair').onclick = resetDraft;
  $('make').onclick = openEditor;
  $('help').onclick = () => {
    if(!busy){
      fx.play('open');
      $('cheer').value = cheer;
      tutorial.showModal();
    }
  };
  $('restore').onclick = () => { $('cheer').value = defaultCheer; };
  $('words').onsubmit = event => {
    event.preventDefault();
    cheer = $('cheer').value.trim() || defaultCheer;
    try { localStorage.setItem('garden-cheer-v1',cheer); } catch {}
    if(won && !comparing) goal.textContent = cheer;
    tutorial.close();
    fx.play('tap');
  };
  document.querySelectorAll('.close').forEach(b => b.onclick = () => {
    b.closest('dialog').close();
    fx.play('tap');
  });
  $('audio').onclick = () => {
    sound = !sound;
    fx.setEnabled(sound);
    $('audio').setAttribute('aria-pressed',String(sound));
    $('audio').querySelector('use').setAttribute('href',sound ? '#soundOn':'#soundOff');
    $('audio').title = sound ? '关闭音效':'打开音效';
    fx.play('tap');
  };
  $('undo').onclick = () => {if(!busy){fx.play('tap');start(recent);}};
  $('again').onclick = () => {
    if(!won || busy || comparing)return;
    if(secret){openEditor();return;}
    fx.play('open');
    if(isCampaign())data.current=level+1;
    start(!exercise && pairs(total).length>1 ? [first,total-first] : null);
  };
  function openMap(){
    if(busy)return;
    fx.play('open');
    window.Trail.open({current:data.current,cleared:data.cleared,saved:memoryOK,battles,medals,onPick:id=>{
      if(id===202){openRaid();return;}
      if(id===201){openFlight();return;}
      if(id===200){enterArena();return;}
      if(id>=101&&id<=105){
        secret=null;
        practice=id;
        start();
      }else if(id>=1&&id<=Math.min(lastLevel,data.cleared+1)){
        if(id!==data.current){
          data.current=id;
          data.checkpoint=null;
        }
        resume();
      }
    }});
  }
  $('mapButton').onclick=openMap;
  $('next').onclick=advance;
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey || e.altKey || e.metaKey || e.repeat || busy || hangar.open || album.open || tutorial.open || $('trail').open || $('arena').open || $('flight').open || $('raid').open || $('base').open || !/^[1-5]$/.test(e.key))return;
    if(editor.open){if(draft.length<2) pick(+e.key);}
    else if(!won && !exercise) eat(+e.key,tray.children[+e.key-1]);
  });
  updateCounter();
  makeKeys(tray,eat);
  makeKeys($('picker'),pick);
  const completed=campaignComplete();
  if(completed){
    // 关闭通关地图后从第一关开始，直到真正操作才写入新一轮的进度。
    level=0;
    start(null,null,true);
  }else resume();
  function followLink(){
    const raidLink=location.hash==='#raid';
    const baseLink=location.hash==='#base';
    const mechLink=location.hash==='#missile'?'missile':location.hash==='#dudu'?'dudu':null;
    const hangarLink=location.hash==='#hangar', arenaLink=location.hash==='#arena';
    if(!raidLink && !baseLink && !mechLink && !hangarLink && !arenaLink) return false;
    // 游戏快捷入口只决定首次展示。回菜园再刷新，依旧回到原有进度。
    if (document.querySelector('dialog[open]:not(#trail)') || busy) return false;
    if($('trail').open)$('trail').close();
    try { history.replaceState(history.state,'',location.pathname+location.search); }catch{}
    if(arenaSave)arenaSave.active=false;
    if(baseLink || hangarLink || arenaLink){
      parkMechs();
      if(raidSave)raidSave.active=false;
      storeState();
      if(baseLink)openBase();else if(arenaLink)enterArena();else openHangar();
    }else if(raidLink){
      parkMechs();
      openRaid();
    }else{
      if(raidSave)raidSave.active=false;
      openFlight(mechLink);
    }
    return true;
  }
  window.addEventListener('hashchange',followLink);
  if(!followLink()){
    if(raidSave?.active)openRaid();
    else if(mechs.missile?.active)openFlight('missile');
    else if(mechs.dudu?.active)openFlight('dudu');
    else if(arenaSave?.active)enterArena();
    else if(completed)openMap();
  }
})();
