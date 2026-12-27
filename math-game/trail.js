(() => {
  'use strict';
  // 横纵坐标使用地图的百分比，路径和关卡在各个屏幕上都指向同一个位置。
  const points = [
    [10,86], [26,83], [42,86], [58,87], [74,84], [90,83],
    [90,54], [74,51], [58,53], [42,54], [26,53], [10,51],
    [10,22], [26,20], [42,21], [58,22], [74,20], [90,22]
  ];
  const zones = [
    ['田园', '分两次捉 · 比多少', 70],
    ['果园', '10 以内加减', 38],
    ['雪山', '20 以内加减', 6]
  ];
  const check = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const lock = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12V8a6 6 0 0 1 12 0v4" stroke="#60451f" stroke-width="3" fill="none"/><rect x="3" y="10" width="18" height="13" rx="3" fill="#704a23"/><path d="M12 15v3" stroke="#ffe9a4" stroke-width="3" stroke-linecap="round"/></svg>';
  const crown = '<svg viewBox="0 0 28 24" aria-hidden="true" fill="#ffdb25" stroke="#85400b" stroke-width="2" stroke-linejoin="round"><path d="M2 5l7 5 5-8 5 8 7-5-3 16H5Z"/><path d="M5 17h18" stroke="#c37209"/><path d="M14 8l3 4-3 3-3-3Z" fill="#ec5722" stroke="none"/></svg>';
  const compass = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#f7b431" stroke="#653a1c" stroke-width="2.2"/><circle cx="20" cy="20" r="14" fill="#ffffed" stroke="#b96719" stroke-width="1.5"/><path d="m28 8-12 9 8 6Z" fill="#ff6743" stroke="#a92a16" stroke-width="1.3" stroke-linejoin="round"/><path d="m12 32 12-9-8-6Z" fill="#4cd8ff" stroke="#205d87" stroke-width="1.3" stroke-linejoin="round"/><circle cx="20" cy="20" r="2.2" fill="#fed24d" stroke="#764210"/></svg>';
  function track() {
    // 两个拐弯向外鼓出，给跨区域的转向留出空间。
    const d = points.reduce((path, [x,y], i) => {
      if (!i) return 'M'+x+' '+y;
      const [px,py] = points[i-1];
      if (x === px) {
        const bend=x>50 ? 101 : -1;
        return path+' C'+bend+' '+py+' '+bend+' '+y+' '+x+' '+y;
      }
      const mid=(x+px)/2;
      return path+' C'+mid+' '+py+' '+mid+' '+y+' '+x+' '+y;
    }, '');
    return '<svg class="route" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="'+d+'"/><path d="'+d+'"/><path d="'+d+'"/></svg>';
  }
  function open({current,cleared,saved,onPick,battles={},medals=[]}) {
    const dialog=document.getElementById('trail');
    if (dialog.open) return;
    const done=Number.isInteger(cleared) ? Math.max(0,Math.min(18,cleared)) : 0;
    const last=Math.min(done+1,18);
    const here=Number.isInteger(current) && current>0 && current<=last ? current : last;
    const status=saved ? '已自动存档' : '进度仅在本页保留';
    const inBattle=no=>no<=last && battles[no]?.hp>0;
    const resumeLabel=inBattle(here)?'续战':here<=done?'重玩':'继续';
    dialog.innerHTML=`
      <div class="trail-head">
        <h2 id="trailTitle">${compass}闯关地图</h2>
        <p>${done===18?'全部通关！':'已过 '+done+' / 18 关'}<span class="${saved?'':'temp'}">${saved?check:''}${status}</span></p>
      </div>
      <button class="face round trail-close" aria-label="关闭地图"><svg aria-hidden="true"><use href="#cross"/></svg></button>
      <div class="trail-land">
        ${zones.map(([name,lesson,top],i)=>`<h3 class="zone zone-${i}" style="--top:${top}%"><b>${name}</b><span>${lesson}</span></h3>`).join('')}
        <div class="terrain">${track()}</div>
      </div>
      <div class="trail-foot">
        <button class="face gold resume" data-stage="${here}">${resumeLabel}第 ${here} 关<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m7 4 12 8-12 8Z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg></button>
        <div class="practice">
          <b>自由练习<small>20 以内</small></b>
          <button class="face plus" data-stage="19" aria-label="20以内加法练习"><strong>+</strong>加法</button>
          <button class="face minus" data-stage="20" aria-label="20以内减法练习"><strong>−</strong>减法</button>
        </div>
      </div>`;
    const land=dialog.querySelector('.terrain');
    points.forEach(([x,y],index)=>{
      const no=index+1;
      const passed=no<=done, active=no===here, locked=no>last;
      const item=document.createElement('button');
      const zone=zones[Math.floor(index/6)];
      const boss=window.Battles.spec(no);
      item.dataset.stage=no;
      item.className='stop '+(passed?'passed':locked?'locked':'next');
      const lead='第 '+no+' 关，'+zone[0]+'，'+zone[1]+'，'+(active?'当前关卡，':'');
      if (active) item.setAttribute('aria-current','step');
      item.disabled=locked;
      item.style.left=x+'%';
      item.style.top=y+'%';
      if (boss) {
        // 旧版过关记录保留通行权，只有真正击败博士才会挂上金冠。
        const won=passed && medals.includes(no), ongoing=inBattle(no);
        const badge=ongoing?'续战':won?'再战':'BOSS';
        const hint=locked?'未解锁':ongoing?'继续战斗，还剩 '+battles[no].hp+' 点体力':won?'已击败，点击再战':'点击挑战';
        item.title='咕噜博士 · '+boss.name+' · '+hint;
        item.setAttribute('aria-label',lead+'首领咕噜博士，'+boss.name+'，'+hint);
        item.classList.add('boss-stop',ongoing?'ongoing':won?'defeated':locked?'waiting':'challenge');
        item.innerHTML=`<img src="./art/${boss.art}.webp" alt="" draggable="false">
          <span class="boss-flag">${badge}</span>
          <span class="boss-no">${no}${locked?lock:won?crown:''}</span>`;
      } else {
        item.setAttribute('aria-label',lead+(passed?'已过关':locked?'未解锁':'可以挑战'));
        item.textContent=no;
        if (passed || locked) item.insertAdjacentHTML('beforeend','<i>'+(passed?check:lock)+'</i>');
      }
      land.append(item);
    });
    dialog.querySelector('.trail-close').onclick=()=>{
      dialog.close();
      window.GameFX?.play('tap');
    };
    for (const button of dialog.querySelectorAll('[data-stage]:enabled')) {
      button.onclick=()=>{
        if (!dialog.open) return;
        dialog.close();
        onPick(Number(button.dataset.stage));
      };
    }
    dialog.onkeydown=event=>event.stopPropagation();
    dialog.showModal();
    dialog.querySelector('[aria-current]').focus({preventScroll:true});
  }
  window.Trail=Object.freeze({open});
})();
