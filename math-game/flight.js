(() => {
  'use strict';
  const MathDeck=window.FlightMath, fx=window.GameFX;
  const podPrize=3;
  const vehicles=[12,36,6,24,30,18];
  const powers=['种子炮','能量抓钩','蓝翼合击','能量抓钩','种子连发','五星合体炮'];
  const star='<svg aria-hidden="true" viewBox="0 0 48 48"><path d="M24 3Q26 3 32 16L45 18Q48 19 44 23L35 31 37 43Q37 47 32 44L24 39 13 44Q10 46 11 41L13 31 3 21Q1 18 6 17L17 16Q22 3 24 3Z" stroke-width="3" stroke-linejoin="round"/><path d="m22 14-2 5-7 1" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>';
  function fresh(round=0){return {round,questions:MathDeck.make(),step:0,active:true};}
  function restore(record){
    if(!record || !MathDeck.valid(record.questions) ||
       !Number.isSafeInteger(record.round) || record.round<0 ||
       !Number.isInteger(record.step) || record.step<0 || record.step>6)return null;
    const state={step:record.step,round:record.round,questions:record.questions,active:record.active===true};
    // 旧版已结算的胜利页没有进化种子，恢复时保留当时的实际奖励。
    if(state.step===6&&record.podPrize===podPrize)state.podPrize=podPrize;
    return state;
  }
  function open(saved,persist){
    const root=document.getElementById('flight');
    if(root.open)return;
    let state=restore(saved)||fresh(), busy=false, closed=false, help=false;
    state.active=true;
    if(state.step===6 && !saved?.active)state=fresh((state.round+1)%6);
    root.innerHTML=`
      <div id="duSky">
        <div class="duTop">
          <button class="face" id="duBack">‹ 回菜园</button>
          <h2>嘟嘟机甲</h2>
          <button class="face round" id="duHelp" aria-label="机甲怎么玩" aria-pressed="false">?</button>
        </div>
        <div id="duStats">
          <div class="duMeter duEnergy"><b>植物能量</b><span id="duStars">${star.repeat(5)}</span></div>
          <div class="duDash" aria-hidden="true">VS</div>
          <div class="duMeter duLife"><b id="duVehicle"></b><span id="duHearts" role="progressbar" aria-label="博士的体力" aria-valuemax="7" aria-valuemin="0">${'<i></i>'.repeat(7)}</span></div>
        </div>
        <div id="duScene">
          <div id="duTeam"><div id="duFloat" role="img" aria-label="小绿苗驾驶嘟嘟机甲">${window.Thrusters.markup()}</div></div>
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
          <div><h3>小机长，准备起飞！</h3>
            <p>数一数空圈，选出缺的数。填对一个空，机甲就会出招，点亮一颗星。</p>
            <p>集齐五颗星，点「合体大招」，和两架小蓝僚机一起打败博士！</p>
            <p>每打赢一场，得 20 金币和 ${podPrize} 颗进化种子。</p>
            <p>答错可以再试。离开后再点嘟嘟机甲，就能接着玩。</p>
            <button id="duOkay" class="face gold">知道啦</button>
          </div>
        </div>
        <small id="duUnsaved" hidden>浏览器无法存档，进度仅在本页保留</small>
      </div>`;
    const el=id=>root.querySelector('#du'+id);
    const anim=window.Thrusters.setup(el('Scene'));
    const save=(prize=0)=>el('Unsaved').hidden=persist(state,prize);
    function close(){
      if(closed)return;
      closed=true;
      anim.reset();state.active=false;save();
      root.close();root.replaceChildren();fx.play('tap');
    }
    function guide(on){
      if(busy)return;
      help=on;
      el('Guide').hidden=!on;
      el('Help').setAttribute('aria-pressed',String(on));
      for(const key of ['Cockpit','Back','Help']) el(key).inert=on;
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
      const step=state.step, left=step===6?0:7-step;
      Array.from(el('Stars').children).forEach((s,i)=>s.classList.toggle('on',i<step));
      el('Stars').setAttribute('aria-label','已点亮 '+Math.min(step,5)+' 颗星');
      el('Hearts').setAttribute('aria-valuenow',left);
      Array.from(el('Hearts').children).forEach((d,i)=>d.classList.toggle('on',i<left));
    }
    function equation(q,done){
      const blank='<span class="duHole">?</span>';
      const shown='<span class="duRight">'+q.answer+'</span>';
      const box=done?shown:blank;
      el('Equation').innerHTML=q.a+' + '+(q.blank==='b'?box:q.b)+' = '+(q.blank==='total'?box:q.total);
    }
    function beads(q,done=false){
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
      const ride=window.Battles.spec(vehicles[round%6]);
      const panel=el('Sky');
      panel.dataset.stage=step<5?'quiz':step===5?'ready':'won';
      window.Doctor.mount(el('Doctor'),ride);
      el('Doctor').alt='咕噜博士驾驶'+ride.name;
      el('Vehicle').textContent=step===6?'博士 · 已击败':'博士 · '+ride.name;
      meters();
      el('Exercise').hidden=step>=5;
      el('Finish').hidden=step<5;
      el('Choices').replaceChildren();
      if(step<5){
        const q=questions[step];
        equation(q,false);beads(q);
        const label=['凑成 10','填一填','先凑十','再相加','最后一题'][step];
        message('第 '+(step+1)+' 题  ·  '+label);
        let cue='数一数，还缺几个圆点？';
        if(step===2)cue=q.from+' + '+q.extra+'，拿几个黄点凑成 10？';
        if(step===3)cue=q.from+' + '+q.extra+'，凑成 10，还剩 '+q.b+' 个。';
        el('Cue').textContent=cue;
        for(const n of q.choices)button(n,()=>answer(n),'答案 '+n);
      }else if(step===5){
        message('五颗星，集齐啦！','duGood');
        el('Finish').innerHTML='<strong>五星合体炮</strong><p>点下方大招，和小蓝队一起出击！</p>';
        button('合体大招',ultimate);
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
      state.step=step+1;
      if(award)state.podPrize=podPrize;
      save(award);
      message(powers[step]+'！','duGood');
      meters();
      try{await anim.fire(step);}
      finally{
        if(!closed){
          busy=false;el('Choices').inert=false;el('Help').disabled=false;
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
        message(q.blank==='total'?'把两排一起数一数':'再数一数空圈吧','duTry');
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
