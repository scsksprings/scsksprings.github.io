(() => {
  'use strict';
  // 和孩子一起改的地方。每关的总数可以是 2 到 10。
  const cfg = window.GardenConfig || {};
  const levels = Array.isArray(cfg.levels) && cfg.levels.length && cfg.levels.every(n=>Number.isInteger(n) && n>=2 && n<=10)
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
  const saveKey = 'math-game-garden-v11';
  let memoryOK=true, data;
  try {data=H.clean(JSON.parse(localStorage.getItem(saveKey)),levels.length);}
  catch {data=H.clean(null);}
  const album=$('album'), guide=$('info'), collection=$('collection');
  let puzzle=null, chosenPlant, comparing=false;
  level = Math.min(data.level,levels.length-1);
  const look = id => H.roster.find(x=>x.id===id);
  const asset = id => './art/'+id+'.webp';
  function storeState(){
    try {localStorage.setItem(saveKey,JSON.stringify(data));memoryOK=true;} catch {memoryOK=false;}
    $('storageNote').hidden=memoryOK;
  }
  function updateCounter() {
    $('amount').textContent=data.seeds;
    collection.setAttribute('aria-label','菜园图鉴，已收集 '+data.seeds+' 粒金种子');
    collection.title='打开图鉴，切换植物和僵尸';
  }
  function setPlant(id) {
    chosenPlant = id;
    const item=look(id);
    plant.setAttribute('aria-label',item.name);
    plant.dataset.hero=id;
    for(const pose of ['ready','bite','happy']){
      plant.querySelector('.'+pose).src=asset(item.art.replace('ready',pose));
    }
    for(const key of tray.children){
      key.setAttribute('aria-label',(id==='cuke' ? '吃 ' : '捉 ')+key.dataset.n+' 只');
    }
  }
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
    const left=item.cost-data.seeds;
    guide.textContent=left>0 ? '再收 '+left+' 粒就能解锁'+item.name+'！' :
      item.name+' · '+item.detail + (won?' 下局登场！':'');
  }
  function select(item){
    if(item.cost>data.seeds){fx.play('hint');showInfo(item);return;}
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
      if(choice.cost<=data.seeds)cell.querySelector('small').textContent=chosen?'已选':'选我';
    }
    showInfo(item);
    fx.play('tap');
  }
  collection.onclick=()=>{
    if(busy || album.open)return;
    fx.play('open');
    $('stock').textContent=data.seeds;
    const next=H.roster.filter(r=>r.cost>data.seeds).sort((a,b)=>a.cost-b.cost)[0];
    $('forecast').textContent=next?'再收 '+(next.cost-data.seeds)+' 粒解锁'+next.name:'全部解锁啦！';
    $('plantList').replaceChildren();
    $('zombieList').replaceChildren();
    for(const item of H.roster){
      const card=document.createElement('button');
      const locked=item.cost>data.seeds, selected=data[item.type]===item.id;
      card.className='entry'+(locked?' locked':'');
      card.setAttribute('aria-pressed',String(selected));
      card.dataset.id=item.id;
      const status=locked ? '<img src="./art/seed.webp" alt="">'+item.cost+' 粒解锁' : (selected?'已选':'选我');
      card.innerHTML='<img class="portrait" alt="" src="'+asset(item.art)+'"><b>'+item.name+'</b><small>'+status+'</small>';
      card.onclick=()=>select(item);
      $(item.type+'List').append(card);
    }
    guide.textContent='选一株植物和一队僵尸，种子不会扣掉哦！';
    album.showModal();
  };
  function setScene(id){
    $('game').dataset.phase=id;
    $('harvest').hidden=id!=='compare';
    $('field').hidden=id==='compare';
    $('turn').hidden=id!=='play';
    $('after').hidden=id!=='result';
    $('solved').hidden=id!=='result';
    $('make').disabled=id==='compare';
    comparing=id==='compare';
  }
  function showPrizeQuestion(){
    puzzle=H.question(data.seeds);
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
    fx.play('win');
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
  function showWin(unlocked,a,b) {
    setScene('result');
    $('level').querySelector('span').textContent=secret?'亲子挑战':level===levels.length-1?'全部过关！':'第 '+(level+1)+' 关';
    message('');
    goal.textContent=cheer===defaultCheer && chosenPlant!=='cuke' ? '两次刚刚好！' : cheer;
    const preview=plant.querySelector('.happy');
    if(unlocked) {
      if(unlocked.type==='plant')setPlant(unlocked.id);
      else {
        preview.src=asset(unlocked.art);
        plant.setAttribute('aria-label',unlocked.name);
      }
    }
    $('announcement').textContent=unlocked?'解锁了'+unlocked.name+'！':('已收集 '+data.seeds+' 粒金种子');
    $('relation').textContent=a+(a===b?' = ':a>b?' > ':' < ')+b;
    $('live').textContent=$('relation').textContent+'，获得两粒金种子，'+$('announcement').textContent;
    fx.play(unlocked?'unlock':'win');
    confetti();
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
    const payout=H.reward(data,levels.length);
    data=payout.state;
    if(!secret)data.level=(level+1)%levels.length;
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
    showWin(payout.unlocked,a,b);
    if(keyboard)$('next').focus({preventScroll:true});
  }
  for(const side of ['left','right','equal'])$(side).onclick=()=>compareChoice(side);

  // 让豌豆沿抛物线飞向目标，泡泡则慢慢升起。
  async function shoot(x,y,rect,i,moving) {
    const berry=chosenPlant==='berry';
    if(!moving){if(!i)fx.play(berry?'bubble':'pea');return;}
    const shot=document.createElement('i');
    shot.className='shot '+chosenPlant;
    shot.style.left=x+'px';shot.style.top=y+'px';
    const dx=rect.x+rect.width*.5-x,dy=rect.y+rect.height*.5-y;
    const time=270+Math.min(165,Math.abs(dx)*.14);
    const arc=Math.min(85,Math.abs(dx)*.17);
    $('sparkles').append(shot);
    if(!berry)fx.play('pea');
    const frames=Array.from({length:15},(_,i)=>{
      const t=i/14;
      return {transform:'translate('+dx*t+'px,'+(dy*t-4*arc*t*(1-t))+'px) scale('+(berry?.4+t*1.4:.85)+')'};
    });
    await shot.animate(frames,{duration:time,fill:'forwards'}).finished.catch(()=>{});
    if(berry)fx.play('bubble');
    shot.remove();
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
    for(const b of [...tray.children, collection, $('make'), $('help'), $('undo')]) b.disabled = on;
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
    if(won || busy) return;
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
  function start(previous = null){
    recent = previous;
    won = false;
    first = null;
    total = secret ? secret[0] + secret[1] : levels[level];
    $('level').querySelector('span').textContent = secret ? '亲子挑战' : '第 ' + (level+1) + ' 关';
    plant.className = '';
    setScene('play');
    setPlant(data.plant);
    tray.setAttribute('aria-label','选择本次数量');
    pack.hidden = false;
    $('live').textContent = '';
    $('sparkles').replaceChildren();
    lineUp();
    setBusy(false);
    instruct();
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
    const keyboard = button.matches(':focus-visible');
    setBusy(true);
    clearMarks();
    button.classList.add('pressed');
    fx.play('tap');
    const selected = [...pack.children].slice(0,n);
    const moving = motion() && !!plant.animate;
    plant.className = 'eating';
    const ranged=chosenPlant!=='cuke';
    message((ranged?(chosenPlant==='berry'?'泡泡捉住 ':'豌豆击中 '):'啊呜！吃掉 ') + value(n) + ' 只！');
    // 飞向嘴巴的弧线取决于角色在当前屏幕上的实际位置。
    const target = plant.getBoundingClientRect();
    const w = Math.min(target.width, target.height * 438 / 494);
    const mouthX = target.left + target.width/2 + w*.21;
    const mouthY = target.bottom - w*494/438*.49;
    await Promise.all(selected.map(async (j,i) => {
      const rect = j.getBoundingClientRect(), dx = mouthX - rect.left - rect.width/2, dy = mouthY-rect.top-rect.height/2;
      const arc = Math.min(rect.height*.76,Math.abs(dx)*.19);
      const k = moving ? 395 + (i*22) : 80;
      if(moving) await wait(125*i);
      if(ranged) await shoot(target.left+target.width/2+w*.32,target.bottom-w*.48,rect,i,moving);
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
      instruct();
      if(keyboard) button.focus({preventScroll:true});
    }
  }
  function finish(n) {
    won = true;
    pack.hidden = true;
    plant.className = 'full';
    const end = !secret && level === levels.length-1;
    $('solved').querySelector('.equation').innerHTML = '<b>'+first+'</b> + <b>'+n+'</b> = <b>'+total+'</b>';
    const compare = $('compare');
    compare.hidden = !secret && !recent;
    if(secret) compare.textContent = secret[0]===first ? '猜中你藏的两个数啦！' : '你藏的是 ' + secret[0] + ' + ' + secret[1] + ' = ' + total;
    else if(recent) compare.textContent = first === recent[0] ? '和上次的分法一样！' : '上次是 ' + recent[0] + ' + ' + recent[1] + ' = ' + total;
    $('live').textContent = first + ' 加 ' + n + ' 等于 ' + total + (compare.hidden?'':'，'+compare.textContent);
    $('again').textContent = secret ? '再出一题' : pairs(total).length>1 ? '换个方法' : '再玩一次';
    $('next').textContent = secret ? '回去闯关' : end ? '从头再玩' : '下一关';
    showPrizeQuestion();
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
    $('handoff').querySelector('img').src=asset(look(data.plant).art.replace('ready','happy'));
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
    if(secret){openEditor();return;}
    fx.play('open');
    start(pairs(total).length>1 ? [first,total-first] : null);
  };
  $('next').onclick = () => {
    if(secret) { secret=null; level=Math.min(data.level,levels.length-1); }
    else level = (level+1)%levels.length;
    fx.play('open');
    start();
  };
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey || e.altKey || e.metaKey || e.repeat || busy || album.open || tutorial.open || !/^[1-5]$/.test(e.key))return;
    if(editor.open){if(draft.length<2) pick(+e.key);}
    else if(!won) eat(+e.key,tray.children[+e.key-1]);
  });
  updateCounter();
  makeKeys(tray,eat);
  makeKeys($('picker'),pick);
  start();
})();
