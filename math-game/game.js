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
    for(const b of [...tray.children, $('make'), $('help'), $('undo')]) b.disabled = on;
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
      j.setAttribute('aria-label','果冻僵尸，点我数一数');
      j.removeAttribute('data-index');
    }
  }
  function arrange() {
    const n = pack.children.length;
    pack.dataset.count = n;
    pack.classList.toggle('many',n>5);
    pack.style.setProperty('--columns',n>3 ? Math.ceil(n/2) : Math.max(n,1));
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
      image.src = './art/' + skins[(i + level) % skins.length] + '.webp';
      j.appendChild(image);
      j.addEventListener('click',() => mark(j));
      pack.appendChild(j);
    }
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
    $('undo').hidden = first === null;
    if(first === null){
      message('分两口吃光 ' + value(total) + ' 只果冻僵尸');
      prompt.textContent = recent ? '换个数试试？' : '第一口吃几只？';
    } else {
      message('吃了 ' + value(first) + ' 只，还剩几只？');
      prompt.textContent = '第二口吃几只？';
    }
  }
  function start(previous = null){
    recent = previous;
    won = false;
    first = null;
    total = secret ? secret[0] + secret[1] : levels[level];
    $('level').querySelector('span').textContent = secret ? '亲子挑战' : '第 ' + (level+1) + ' 关';
    plant.className = '';
    $('turn').hidden = false;
    $('after').hidden = $('solved').hidden = true;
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
      if(kind === 'less') message('还要留给第二口哦！',true);
      else message('下一口最多吃 5 只，这口多吃点',true);
    } else if(kind === 'more') {
      message('还会剩 ' + value(delta) + ' 只，多吃一点！',true);
    } else {
      message('多选了 ' + value(delta) + ' 只，少吃一点！',true);
    }
    if(!motion())return;
    const movers = [...pack.children].slice(kind==='more' ? n : 0);
    movers.forEach((j,i) => j.animate([
      {transform:'translateY(0)'},{transform:'translateY(-10%)'},{transform:'translateY(0)'}
    ],{delay:42*i,duration:350}));
  }
  async function eat(n,button){
    if(busy || won || editor.open || tutorial.open) return;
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
    message('啊呜！吃掉 ' + value(n) + ' 只！');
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
      j.classList.add('nibble');
      if(moving){
        const flight = j.animate([
          {transform:'translate(0,0) rotate(0) scale(1)'},
          {transform:'translate(' + dx*.45 + 'px,' + (dy*.45 - arc) + 'px) rotate(-18deg) scale(.89)',offset:.45},
          {transform:'translate(' + dx + 'px,' + dy + 'px) rotate(-48deg) scale(.05)'}
        ],{duration:k,easing:'ease-in',fill:'forwards'});
        await flight.finished.catch(()=>{});
      }else await wait(k);
      j.style.visibility = 'hidden';
      if(moving || !i)fx.play('bite');
    }));
    selected.forEach(j=>j.remove());
    arrange();
    button.classList.remove('pressed');
    plant.className = '';
    setBusy(false);
    if(kind === 'win') {
      finish(n);
      if(keyboard) $('next').focus({preventScroll:true});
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
    $('turn').hidden = true;
    $('after').hidden = $('solved').hidden = false;
    const end = !secret && level === levels.length-1;
    message('');
    goal.textContent = cheer;
    if(end) $('level').querySelector('span').textContent = '全部过关！';
    $('solved').querySelector('.equation').innerHTML = '<b>'+first+'</b> + <b>'+n+'</b> = <b>'+total+'</b>';
    const compare = $('compare');
    compare.hidden = !secret && !recent;
    if(secret) compare.textContent = secret[0]===first ? '猜中你藏的两个数啦！' : '你藏的是 ' + secret[0] + ' + ' + secret[1] + ' = ' + total;
    else if(recent) compare.textContent = first === recent[0] ? '和上次的吃法一样！' : '上次是 ' + recent[0] + ' + ' + recent[1] + ' = ' + total;
    $('live').textContent = first + ' 加 ' + n + ' 等于 ' + total + (compare.hidden?'':'，'+compare.textContent);
    $('again').textContent = secret ? '再出一题' : pairs(total).length>1 ? '换个吃法' : '再玩一次';
    $('next').textContent = secret ? '回去闯关' : end ? '从头再玩' : '下一关';
    fx.play('win');
    confetti();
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
    if(won) goal.textContent = cheer;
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
    if(secret) secret = null;
    else level = (level+1)%levels.length;
    fx.play('open');
    start();
  };
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey || e.altKey || e.metaKey || e.repeat || busy || tutorial.open || !/^[1-5]$/.test(e.key))return;
    if(editor.open){if(draft.length<2) pick(+e.key);}
    else if(!won) eat(+e.key,tray.children[+e.key-1]);
  });
  makeKeys(tray,eat);
  makeKeys($('picker'),pick);
  start();
})();
