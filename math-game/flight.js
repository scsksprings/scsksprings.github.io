(() => {
  'use strict';
  const fx=window.GameFX;
  const podPrize=3;
  const vehicles=[12,36,6,24,30,18];
  const rocketPowers=['青芽导弹','双弹齐射','冲天导弹','回旋追击','三弹连发','五星导弹雨'];
  const duduPowers=['种子炮','能量抓钩','蓝翼合击','能量抓钩','种子连发','五星合体炮'];
  const star='<svg aria-hidden="true" viewBox="0 0 48 48"><path d="M24 3Q26 3 32 16L45 18Q48 19 44 23L35 31 37 43Q37 47 32 44L24 39 13 44Q10 46 11 41L13 31 3 21Q1 18 6 17L17 16Q22 3 24 3Z" stroke-width="3" stroke-linejoin="round"/><path d="m22 14-2 5-7 1" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>';
  const deck=key=>key==='missile'?window.MissileMath:window.FlightMath;
  function restore(record,key='dudu'){
    const MathDeck=deck(key);
    if(!record || !MathDeck.valid(record.questions) ||
       !Number.isSafeInteger(record.round) || record.round<0 ||
       !Number.isInteger(record.step) || record.step<0 || record.step>6)return null;
    const state={step:record.step,round:record.round,questions:record.questions,active:record.active===true};
    // 旧版已结算的胜利页没有进化种子，恢复时保留当时的实际奖励。
    if(state.step===6&&record.podPrize===podPrize)state.podPrize=podPrize;
    return state;
  }
  function open(saved,persist,key='dudu',switchMech,rank=1,mechRanks={}){
    const missile=key==='missile';
    const driver=missile?window.Missiles:window.Thrusters;
    const title=missile?'导弹机甲':'嘟嘟机甲';
    const powers=missile?rocketPowers:duduPowers;
    const upgraded=rank>1;
    const art=id=>window.Mechs.art(id,id===key?rank:mechRanks[id]||1);
    const skill=upgraded?window.Mechs.skill(key,rank):null;
    // 每颗星对应一次攻击，集齐后双倍收尾。升级中途返回时直接按已点亮的星星恢复。
    const maxHP=7*rank;
    const fresh=(round=0)=>({round,questions:deck(key).make(),step:0,active:true});
    const root=document.getElementById('flight');
    if(root.open)return;
    const machine=upgraded?'<img id="duAvatar" src="'+art(key)+'" draggable="false" alt="">'+
      (missile?'':window.Escorts.markup()):driver.markup();
    let state=restore(saved,key)||fresh(), busy=false, closed=false, help=false;
    state.active=true;
    if(state.step===6 && !saved?.active)state=fresh((state.round+1)%6);
    root.innerHTML=`
      <div id="duSky" data-mech="${key}" class="${upgraded?'advanced':''}">
        <div class="duTop">
          <button class="face" id="duBack">‹ 回菜园</button>
          <div id="duSelect" role="group" aria-label="选择机甲">
            <button id="duDudu" aria-pressed="${!missile}" aria-label="嘟嘟机甲，加法"><img src="${art('dudu')}" alt="">嘟嘟机甲<b>＋</b></button>
            <button id="duMissile" aria-pressed="${missile}" aria-label="导弹机甲，减法"><img src="${art('missile')}" alt="">导弹机甲<b>−</b></button>
          </div>
          <button class="face round" id="duHelp" aria-label="机甲怎么玩" aria-pressed="false">?</button>
        </div>
        <div id="duStats">
          <div class="duMeter duEnergy"><b>${upgraded?rank+' 级 · '+skill:'植物能量'}</b><span id="duStars">${star.repeat(5)}</span></div>
          <div class="duDash" aria-hidden="true">VS</div>
          <div class="duMeter duLife"><b id="duVehicle"></b><span id="duHearts" role="progressbar" aria-label="博士的体力" aria-valuemax="${maxHP}" aria-valuemin="0">${'<i></i>'.repeat(maxHP)}</span></div>
        </div>
        <div id="duScene">
          <div id="duTeam"><div id="duFloat" role="img" aria-label="小绿苗驾驶${title}">${machine}</div></div>
          <div id="duEnemy"><img id="duDoctor" draggable="false" alt=""></div>
          <div id="duFx" aria-hidden="true"></div>
        </div>
        <div id="duCockpit">
          <div id="duCard">
            <div id="duPrompt" role="status"></div>
            <div id="duExercise">
              <h3 id="duEquation"></h3>
              <div id="duDots" aria-hidden="true"></div>
              <p id="duCue"></p>
            </div>
            <div id="duFinish" hidden></div>
          </div>
          <div id="duChoices" role="group" aria-label="选择答案"></div>
        </div>
        <div id="duGuide" hidden>
          <div><h3>${title} · ${missile?'减法挑战':'加法挑战'}</h3>
            ${missile?`<p>数一数没被划掉的蓝点，答对就能发射导弹。</p>
            <p>遇到 14 − 7，先看看拿走几个黄点能剩 10。拿走 4 个，还要拿走 3 个。</p>`:
            '<p>数一数空圈，选出缺的数。填对一个空，机甲就会出招，点亮一颗星。</p>'}
            <p>${upgraded?`博士带了 ${maxHP} 格装甲！答对一题，用「${skill}」打掉 ${rank} 格。集齐五颗星，点「五星大招」打掉最后 ${2*rank} 格！`:
              missile?'答对五题，点「五星导弹雨」，五枚导弹一起出击！':'集齐五颗星，点「合体大招」，和两架小蓝僚机一起打败博士！'}</p>
            <p>每打赢一场，得 20 金币和 ${podPrize} 颗进化种子。</p>
            <p>答错可以再试。点上方的机甲切换加减法，两边的星星分开保存。</p>
            <button id="duOkay" class="face gold">知道啦</button>
          </div>
        </div>
        <small id="duUnsaved" hidden>浏览器无法存档，进度仅在本页保留</small>
      </div>`;
    const el=id=>root.querySelector('#du'+id);
    root.setAttribute('aria-label',title);
    // 一级机甲使用原画的旋翼、抓钩和发射架。升级后的整机立绘改用与闯关相同的弹道。
    const anim=upgraded?null:driver.setup(el('Scene'));
    const save=(prize=0)=>el('Unsaved').hidden=persist(state,prize);
    function close(){
      if(closed)return;
      closed=true;
      anim?.reset();state.active=false;save();
      root.close();root.replaceChildren();fx.play('tap');
    }
    function change(next){
      if(!switchMech||next===key||busy||closed||help)return;
      close();
      switchMech(next);
    }
    el('Dudu').onclick=()=>change('dudu');
    el('Missile').onclick=()=>change('missile');
    function guide(on){
      if(busy)return;
      help=on;
      el('Guide').hidden=!on;
      el('Help').setAttribute('aria-pressed',String(on));
      for(const key of ['Cockpit','Back','Help','Select']) el(key).inert=on;
      el(on?'Okay':'Help').focus({preventScroll:true});
      fx.play('tap');
    }
    root.oncancel=e=>{e.preventDefault();if(help)guide(false);else close();};
    root.onkeydown=e=>{
      e.stopPropagation();
      if(!help&&!busy&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat&&/^[1-3]$/.test(e.key)){
        el('Choices').children[+e.key-1]?.click();
      }
    };
    el('Back').onclick=close;
    el('Help').onclick=()=>guide(true);
    el('Okay').onclick=()=>guide(false);
    function meters(){
      const step=state.step, left=step===6?0:maxHP-step*rank;
      Array.from(el('Stars').children).forEach((s,i)=>s.classList.toggle('on',i<step));
      el('Stars').setAttribute('aria-label','已点亮 '+Math.min(step,5)+' 颗星');
      el('Hearts').setAttribute('aria-valuenow',left);
      if(upgraded)el('Hearts').dataset.hp=left+' / '+maxHP;
      Array.from(el('Hearts').children).forEach((d,i)=>d.classList.toggle('on',i<left));
    }
    function equation(q,done){
      const blank='<span class="duHole">?</span>';
      const shown='<span class="duRight">'+q.answer+'</span>';
      const box=done?shown:blank;
      el('Equation').innerHTML=q.a+(missile?' − ':' + ')+(q.blank==='b'?box:q.b)+' = '+(q.blank==='total'?box:q.total);
    }
    // 先减到十的题保留整排十个蓝点，待拿走的零头单独摆成一排。
    function minusBeads(q,done){
      const split=q.blank==='b';
      let dots='';
      for(let n=0;n<q.a;n++){
        if(n%10===0)dots+='<span>';
        const kind=n<q.total?'kept':split&&!done?'extra':'removed';
        dots+='<i class="'+kind+'"></i>';
        if(n%10===9||n===q.a-1)dots+='</span>';
      }
      el('Dots').innerHTML=dots;
      el('Dots').classList.toggle('two',q.a>10);
      if(split){
        el('Cue').textContent=done?q.extra+' 分成 '+q.b+' 和 '+(q.extra-q.b)+'，先减 '+q.b:
          q.from+' − '+q.extra+'，先拿走几个黄点能剩 10？';
      }else if(q.from!==undefined){
        el('Cue').textContent=done?q.from+' − '+q.extra+' = '+q.total+'，算对啦！':
          q.from+' − '+q.extra+'，已减 '+(q.extra-q.b)+'，再减 '+q.b;
      }else{
        el('Cue').textContent=done?'拿走 '+q.b+' 个，还剩 '+q.total+' 个':'划掉的不算，还剩几个蓝点？';
      }
    }
    function beads(q,done=false){
      if(missile)return minusBeads(q,done);
      const split=q.extra!==undefined&&q.blank==='b';
      let dots='';
      for(let n=0;n<q.total;n++){
        const kind=n<q.a?'fixed':done||q.blank==='total'?'extra':'empty';
        if(n%10===0)dots+='<span>';
        dots+='<i class="'+kind+'"></i>';
        if(n%10===9 || n===q.total-1)dots+='</span>';
      }
      if(split){
        const rest=q.extra-(done?q.b:0);
        dots+='<span>'+'<i class="extra"></i>'.repeat(rest)+'</span>';
      }
      el('Dots').innerHTML=dots;
      el('Dots').classList.toggle('two',q.total>10||split);
      if(split&&done){
        el('Cue').textContent=q.extra+' 分成 '+q.b+' 和 '+(q.extra-q.b)+'，先拿 '+q.b+' 个。';
        if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
          const row=el('Dots').children[0],spare=el('Dots').children[1];
          const rect=spare.getBoundingClientRect();
          const pitch=rect.width/(q.extra-q.b);
          for(const [i,item] of [...row.querySelectorAll('.extra')].entries()){
            const at=item.getBoundingClientRect();
            item.animate?.([{transform:'translate('+(rect.left-at.left+(i-q.b/2)*pitch)+'px,'+(rect.top-at.top)+'px)'},{transform:'translate(0,0)'}],{duration:435,delay:i*70,fill:'backwards',easing:'ease-out'});
          }
          spare.animate?.([{transform:'translateX('+(q.b*pitch/2)+'px)'},{transform:'translateX(0)'}],510);
        }
      }
    }
    function button(text,fn,name){
      const b=document.createElement('button');
      b.className='duKey';
      b.textContent=text;
      if(name)b.setAttribute('aria-label',name);
      b.onclick=fn;el('Choices').append(b);
    }
    function message(text,kind=''){
      el('Prompt').className=kind;
      el('Prompt').textContent=text;
    }
    function draw(){
      const {questions,step,round}=state;
      const ride=window.Battles.spec(vehicles[(round%6+(missile?1:0))%6]);
      const panel=el('Sky');
      panel.dataset.stage=step<5?'quiz':step===5?'ready':'won';
      window.Doctor.mount(el('Doctor'),ride);
      el('Doctor').alt='咕噜博士驾驶'+ride.name;
      el('Vehicle').textContent=step===6?'博士 · 已击败':'博士 · '+ride.name;
      meters();
      el('Exercise').hidden=step>=5;
      el('Finish').hidden=step<5;
      el('Choices').replaceChildren();
      el('Dots').classList.remove('duHint');
      if(step<5){
        const q=questions[step];
        equation(q,false);beads(q);
        const label=(missile?['数一数','从 10 里减','先减到 10','再减剩下的','最后一题']:
          ['凑成 10','填一填','先凑十','再相加','最后一题'])[step];
        message('第 '+(step+1)+' 题  ·  '+label);
        if(!missile){
          let cue='数一数，还缺几个圆点？';
          if(step===2)cue=q.from+' + '+q.extra+'，拿几个黄点凑成 10？';
          if(step===3)cue=q.from+' + '+q.extra+'，凑成 10，还剩 '+q.b+' 个。';
          el('Cue').textContent=cue;
        }
        for(const n of q.choices)button(n,()=>answer(n),'答案 '+n);
      }else if(step===5){
        message('五颗星，集齐啦！','duGood');
        el('Finish').innerHTML=upgraded?`<strong>${skill}，准备好啦！</strong><p>点下方大招，一次打掉 ${rank*2} 格！</p>`:
          missile?'<strong>导弹已就位！</strong><p>点下面的按钮，一次发射五枚导弹！</p>':
          '<strong>五星合体炮</strong><p>点下方大招，和小蓝队一起出击！</p>';
        button(upgraded?'五星大招':missile?'五星导弹雨':'合体大招',ultimate);
      }else{
        message('打败咕噜博士啦！','duGood');
        const pods=state.podPrize?'<span><img src="./art/pod.webp" alt=""> +'+state.podPrize+' 进化种子</span>':'';
        el('Finish').innerHTML='<strong>答对 5 题，真棒！</strong><p class="duRewards"><span><svg aria-hidden="true"><use href="#goldCoin"/></svg> +20 金币</span>'+pods+'</p>';
        button('回到菜园',close);
        button('下一战',()=>{
          if(busy||closed)return;
          state=fresh((state.round+1)%6);save();
          fx.play('takeoff');draw();
        });
      }
    }
    async function attack(step,award){
      busy=true;
      el('Choices').inert=true;
      el('Help').disabled=true;
      el('Select').inert=true;
      state.step=step+1;
      if(award)state.podPrize=podPrize;
      save(award);
      const finisher=step===5, damage=finisher?2*rank:rank;
      message(upgraded?(finisher?'五星大招':skill)+' · −'+damage:powers[step]+'！','duGood');
      meters();
      try{
        if(upgraded){
          const target=el('Enemy'), motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
          target.dataset.damage='−'+damage;
          await window.Wing.fire({team:key,rank,combo:finisher,origin:el('Float'),target,layer:el('Fx'),motion});
          if(!motion)await new Promise(resolve=>setTimeout(resolve,350));
          delete target.dataset.damage;
        }else await anim.fire(step);
      }
      finally{
        if(!closed){
          busy=false;el('Choices').inert=false;el('Help').disabled=false;el('Select').inert=false;
          if(state.step===6)fx.play('win');
          draw();
        }
      }
    }
    function answer(n){
      if(busy||closed||help||state.step>=5)return;
      const {questions,step}=state,q=questions[step];
      if(n!==q.answer){
        fx.play('hint');
        const hint=missile?(q.blank==='b'?'数数第二排的黄点':'只数没划掉的蓝点'):
          (q.blank==='total'?'把两排一起数一数':'再数一数空圈吧');
        message(hint,'duTry');
        el('Dots').classList.remove('duHint');void el('Dots').offsetWidth;
        el('Dots').classList.add('duHint');
        return;
      }
      el('Dots').classList.remove('duHint');
      equation(q,true);beads(q,true);
      attack(step,0);
    }
    function ultimate(){
      if(busy||closed||help||state.step!==5)return;
      attack(5,20);
    }
    draw();root.showModal();save();fx.play('takeoff');
  }
  window.Flight=Object.freeze({restore,open});
})();
