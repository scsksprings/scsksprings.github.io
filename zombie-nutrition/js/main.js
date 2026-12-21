(() => {
  'use strict'
  const $ = id => document.getElementById(id)
  const el = (tag, cls) => Object.assign(document.createElement(tag), {className:cls})
  const icon = name => `<svg class="ico" aria-hidden="true"><use href="#${name}"/></svg>`
  const picture = id => '<span class="veg-icon">'+foodIcon(id)+'<span class="check">'+icon('check')+'</span></span>'
  const storageKey = 'zombie-nutrition.album.v2'
  function loadAlbum() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey))
      return recipes.filter(r => Array.isArray(saved) && saved.includes(r.id)).map(r => r.id)
    } catch { return [] }
  }
  const unlocked = new Set(loadAlbum())
  const tasted = new Set()
  const pageSize = 12
  const pageCount = Math.ceil(foods.length / pageSize)
  const pageOf = id => Math.floor(foods.indexOf(foodById.get(id)) / pageSize)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const voice = $('voice')
  const actor = $('zombie')
  const grid = $('vegetableGrid')
  const dialog = $('panel')
  let page = 0, target = recipes[0], wearing = 'base'
  let muted = false, narration = '', sequence = null, nextTimer, noteTimer, hintTimer, factTimer
  let playback = 0
  let flyer, reactionTimer, settleTimer

  function notify(text) {
    clearTimeout(noteTimer)
    $('notice').textContent = text
    noteTimer = setTimeout(() => { $('notice').textContent = '' }, 2300)
  }
  function silence() {
    playback++
    voice.pause()
    $('listen').classList.remove('playing')
  }
  function speak(id) {
    silence()
    if (muted) return
    const token = playback
    voice.src = 'sounds/'+id+'.mp3'
    $('listen').classList.add('playing')
    voice.play().catch(error => {
      if (token===playback && error.name !== 'AbortError') {
        silence()
        notify('暂时听不到声音，点小喇叭再试试')
      }
    })
  }
  voice.addEventListener('ended', silence)
  function say(text,id,play=true) {
    clearTimeout(factTimer)
    narration = id
    $('speechText').innerHTML = text
    $('speechText').classList.toggle('long', text.length>15 && !text.includes('<b>'))
    if(play) speak(id)
  }
  function showGoal(play=true) {
    say('喂我这三样，<b>一起变身吧！</b>', 'find-'+target.id, play)
  }
  function announce(recipe) {
    say('我变成<b>'+recipe.name+'啦！</b>','win-'+recipe.id)
    const started=performance.now()
    function explain() {
      if (!voice.paused && performance.now()-started<4900) {
        factTimer=setTimeout(explain,120)
      } else say(recipe.tip,'idea-'+recipe.id)
    }
    factTimer=setTimeout(explain,2600)
  }
  function drawSound() {
    $('muteBtn').innerHTML = icon(muted?'quiet':'sound')
    $('muteBtn').setAttribute('aria-label',muted?'打开声音':'关闭声音')
  }
  function drawGrid() {
    const tints = ['#e4f6cb','#ffedcf','#ffe7d6','#fff0c8','#e5f7d7','#fff2ca']
    grid.replaceChildren(...foods.slice(page*pageSize,(page+1)*pageSize).map((f,i)=>{
      const button = el('button','veg-card')
      button.dataset.id = f.id
      button.style.setProperty('--tint',tints[i%tints.length])
      button.innerHTML = picture(f.id)+'<span>'+f.name+'</span>'
      button.addEventListener('click',()=>{ stopAuto(); feed(f.id) })
      return button
    }))
    $('page').textContent = (page+1)+' / '+pageCount
    markGrid()
  }
  function markGrid() {
    for(const button of grid.children) {
      const id=button.dataset.id
      const done=tasted.has(id)
      button.classList.toggle('tasted',done)
      button.setAttribute('aria-label',foodById.get(id).name+(done?'，尝过了，再喂一次':'，喂给咕噜'))
    }
    $('count').textContent=tasted.size+'/'+foods.length
    $('logBtn').setAttribute('aria-label','本餐尝过 '+tasted.size+' 种，查看营养记录')
    $('albumCount').textContent=unlocked.size+'/'+recipes.length
  }
  function switchPage(n) {
    page=(n+pageCount)%pageCount
    drawGrid()
  }
  const collected = recipe => recipe.items.filter(id=>tasted.has(id))
  function equip(id) {
    wearing=id
    actor.innerHTML=zombieArt.scene(id)
  }
  function drawRecipe() {
    const got=collected(target)
    const complete=got.length===target.items.length
    document.querySelector('.stage').classList.toggle('ready',complete)
    $('recipeLabel').innerHTML=complete?'变身成功！':'<span>变身食谱 · </span>'+got.length+'/3'
    $('recipeName').textContent=target.name
    $('recipePortrait').innerHTML=zombieArt.portrait(target.id)
    $('ingredients').replaceChildren(...target.items.map(id=>{
      const food=foodById.get(id)
      const b=el('button','ingredient'+(tasted.has(id)?' tasted':''))
      b.innerHTML=picture(id)+'<span>'+food.name+'</span>'
      b.setAttribute('aria-label',food.name+(tasted.has(id)?'，已尝过，听讲解':'，在食物篮中找一找'))
      b.onclick=()=>{
        stopAuto()
        if (tasted.has(id)) { say(food.fact,id); return }
        switchPage(pageOf(id))
        const card=grid.querySelector('[data-id="'+id+'"]')
        card.classList.add('hint')
        card.scrollIntoView({block:'nearest',behavior:reduced.matches?'instant':'smooth'})
        clearTimeout(hintTimer)
        hintTimer=setTimeout(()=>card.classList.remove('hint'),1900)
        showGoal()
      }
      return b
    }))
    $('plate').innerHTML=got.map(foodIcon).join('')
    markGrid()
  }
  function chooseRecipe(recipe,wear=false) {
    stopAuto()
    cancelEffects()
    target=recipe
    switchPage(pageOf(recipe.items[0]))
    if (wear || collected(recipe).length===3) {
      equip(recipe.id)
      announce(recipe)
      celebrate()
    } else showGoal()
    drawRecipe()
  }

  // No animation callback changes the meal. Reset and rapid taps can cancel every effect.
  function cancelEffects() {
    clearTimeout(reactionTimer)
    clearTimeout(settleTimer)
    flyer?.remove()
    actor.classList.remove('eating','transforming')
    $('sparkles').replaceChildren()
  }
  function fly(button) {
    if (reduced.matches || !button.animate) return 0
    const a=button.querySelector('svg').getBoundingClientRect()
    const b=actor.querySelector('.z-mouth').getBoundingClientRect()
    const x=a.left+a.width/2-36, y=a.top+a.height/2-36
    const u=b.left+b.width/2-36, v=b.top+b.height/2-36
    flyer=el('div','flying-veg')
    flyer.innerHTML=foodIcon(button.dataset.id)
    document.body.append(flyer)
    const item=flyer
    const motion=item.animate([
      {transform:`translate(${x}px,${y}px) scale(.9)`},
      {transform:`translate(${(x+u)/2}px,${(y+v)/2-55}px) rotate(-22deg) scale(1.1)`},
      {transform:`translate(${u}px,${v}px) scale(.28)`}
    ],{duration:420,easing:'ease-in'})
    motion.onfinish=()=>item.remove()
    return 395
  }
  function celebrate() {
    if(reduced.matches) return
    actor.classList.add('transforming')
    const colors=['#ffce26','#ff7552','#7864d5','#fffbea','#18c7bb']
    const radius=actor.clientWidth*.64
    $('sparkles').replaceChildren(...Array.from({length:26},(_,i)=>{
      const spark=el('i','')
      const angle=i*2.4
      const distance=radius*(.74+i%4/8)
      spark.style.setProperty('--x',Math.cos(angle)*distance+'px')
      spark.style.setProperty('--y',Math.sin(angle)*distance*.73+'px')
      spark.style.setProperty('--color',colors[i%colors.length])
      return spark
    }))
    settleTimer=setTimeout(cancelEffects,1100)
  }
  function feed(id) {
    cancelEffects()
    const food=foodById.get(id)
    if(pageOf(id)!==page) switchPage(pageOf(id))
    const button=grid.querySelector('[data-id="'+id+'"]')
    const delay=fly(button)
    target=recipeByFood.get(id)
    const isNew=!tasted.has(id)
    tasted.add(id)
    const complete=collected(target).length===3
    const transform=complete && (isNew || wearing!==target.id)
    if(complete && !unlocked.has(target.id)) {
      unlocked.add(target.id)
      try { localStorage.setItem(storageKey,JSON.stringify([...unlocked])) } catch {}
    }
    drawRecipe()
    if(transform) {
      equip(target.id)
      announce(target)
    } else say(food.fact,id)
    reactionTimer=setTimeout(()=>{
      if(transform) celebrate()
      else {
        actor.classList.add('eating')
        settleTimer=setTimeout(cancelEffects,720)
      }
    },delay)
  }

  function drawAuto() {
    $('feedAllBtn').classList.toggle('running',!!sequence)
    $('feedAllBtn').innerHTML=sequence?icon('stop')+'停止投喂':icon('dish')+'全部投喂'
  }
  function stopAuto() {
    if(sequence) {
      clearTimeout(factTimer)
      silence()
    }
    clearTimeout(nextTimer)
    sequence=null
    drawAuto()
  }
  function nextBite() {
    if(!sequence) return
    if(!sequence.length) {
      stopAuto()
      say('八套变身<b>全找到了！</b>','full')
      return
    }
    feed(sequence.shift())
    const started=performance.now()
    function advance() {
      if(!muted && !voice.paused && performance.now()-started<8500)
        nextTimer=setTimeout(advance,120)
      else nextBite()
    }
    const win=narration.startsWith('win-')
    nextTimer=setTimeout(advance,win?3550:muted?1400:1850)
  }
  function reset() {
    stopAuto()
    cancelEffects()
    silence()
    tasted.clear()
    clearTimeout(hintTimer)
    clearTimeout(noteTimer)
    $('notice').textContent=''
    target=recipes[0]
    switchPage(0)
    equip('base')
    drawRecipe()
    showGoal(false)
  }
  $('feedAllBtn').onclick=()=>{
    if(sequence) { stopAuto(); silence(); return }
    if(tasted.size===foods.length) reset()
    const order=[target,...recipes.filter(r=>r!==target)]
    sequence=order.flatMap(r=>r.items).filter(id=>!tasted.has(id))
    drawAuto()
    nextBite()
  }
  $('resetBtn').onclick=reset
  $('listen').onclick=()=>{ stopAuto(); muted=false; drawSound(); speak(narration) }
  $('muteBtn').onclick=()=>{
    muted=!muted
    drawSound()
    if(muted) silence()
    else speak(narration)
  }
  for(const [name,step] of [['prev',-1],['next',1]]) {
    $(name+'Page').onclick=()=>{ stopAuto(); switchPage(page+step) }
    $(name+'Recipe').onclick=()=>chooseRecipe(recipes[(recipes.indexOf(target)+step+recipes.length)%recipes.length])
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden) { stopAuto(); clearTimeout(factTimer); silence() }
  })

  const sources=`<details><summary>家长阅读 · 营养资料</summary>
    <p>食谱是游戏里的变身线索，不代表一顿饭的推荐搭配或食量。孩子需要多样化的饮食，吃某种食物不会立刻改变智力、视力或外貌。</p>
    <a href="https://www.nhc.gov.cn/xcs/nwwd/202002/2d772d9f7b6449799dbad59352b00af9.shtml" target="_blank" rel="noopener">国家卫健委 · 食物多样化</a>
    <a href="https://ods.od.nih.gov/factsheets/Choline-HealthProfessional/" target="_blank" rel="noopener">NIH · 胆碱与神经系统</a>
    <a href="https://ods.od.nih.gov/factsheets/VitaminA-Consumer/" target="_blank" rel="noopener">NIH · 维生素 A</a>
    <a href="https://ods.od.nih.gov/factsheets/Iron-Consumer/" target="_blank" rel="noopener">NIH · 铁的吸收</a>
    <a href="https://medlineplus.gov/carbohydrates.html" target="_blank" rel="noopener">MedlinePlus · 淀粉与膳食纤维</a>
    <a href="https://jgs.moa.gov.cn/kptd/202208/t20220831_6408237.htm" target="_blank" rel="noopener">农业农村部 · 茄子皮与花青素</a>
    <a href="https://www.fda.gov/food/nutrition-food-labeling-and-critical-foods/nutrition-information-raw-vegetables" target="_blank" rel="noopener">FDA · 常见蔬菜成分</a>
    <a href="https://www.qingdao.gov.cn/lslm/zt/spaq/spjb/scaq/202111/t20211126_3875630.shtml" target="_blank" rel="noopener">青岛市政府 · 瓜类</a>
    <a href="https://wjw.beijing.gov.cn/bmfw_20143/jkzs/jksh/202512/t20251202_4316100.html" target="_blank" rel="noopener">北京市卫健委 · 芝麻</a>
  </details>`
  function openBook(title,html) {
    stopAuto()
    clearTimeout(factTimer)
    silence()
    $('dialogTitle').textContent=title
    $('dialogContent').innerHTML=html
    dialog.showModal()
    dialog.scrollTop=0
  }
  function album() {
    openBook('变身图鉴 · '+unlocked.size+'/'+recipes.length,`
      <p>同一餐里尝齐三样就能变身，顺序不限。点选一套去找食物，已解锁的装扮可以随时穿上。</p>
      <div class="album">${recipes.map((r,i)=>`
        <button data-recipe="${i}" class="outfit ${target===r?'current':''}">
          <div><span class="avatar">${zombieArt.portrait(r.id)}</span>
            <span>${r.name}<small>${unlocked.has(r.id)?(wearing===r.id?'已穿上':'已解锁 · 穿上'):'去收集 · '+collected(r).length+'/3'}</small></span>
          </div>
          <div class="combo">${r.items.map(id=>`<span class="${tasted.has(id)?'seen':''}">${foodById.get(id).name}</span>`).join('')}</div>
          <p>${r.fact}</p>
        </button>`).join('')}</div>
      <p class="footnote">图鉴保存在当前浏览器。重开一餐会清空餐盘，保留已解锁的装扮。</p>${sources}`)
    for(const btn of dialog.querySelectorAll('[data-recipe]')) btn.onclick=()=>{
      const r=recipes[btn.dataset.recipe]
      dialog.close()
      chooseRecipe(r,unlocked.has(r.id))
    }
  }
  function guide(onlyTasted) {
    const entries=onlyTasted?[...tasted].reverse().map(id=>foodById.get(id)):foods
    const nutrients=new Set(entries.flatMap(f=>f.nutrients))
    const intro=onlyTasted?entries.length?
      '<p>这一餐里发现了这些营养成分。</p><div class="tags">'+[...nutrients].map(n=>'<span>'+n+'</span>').join('')+'</div>':
      '<p>餐盘还是空的，先选一种食物喂给咕噜吧！</p>':
      '<p>点食物听讲解。每种食物都能在变身图鉴里找到它的两个伙伴。</p>'
    openBook(onlyTasted?'本餐记录 · '+tasted.size+' 种':'营养手册',intro+`
      <div class="food-guide">${entries.map(f=>`
        <button class="food-entry" data-food="${f.id}">
          <div>${foodIcon(f.id)}<span>${f.name}<small>${f.nutrients.join(' · ')}</small></span>${icon('sound')}</div>
          <p>${f.fact}</p>
        </button>`).join('')}</div>${sources}`)
    for (const b of dialog.querySelectorAll('[data-food]')) b.onclick=()=>{
      dialog.querySelector('.current')?.classList.remove('current')
      b.classList.add('current')
      muted=false
      drawSound()
      speak(b.dataset.food)
    }
  }
  $('albumBtn').onclick=album
  $('showRecipe').onclick=album
  $('logBtn').onclick=()=>guide(true)
  $('guideBtn').onclick=()=>guide(false)
  $('closePanel').onclick=()=>{ silence(); dialog.close() }
  dialog.addEventListener('cancel',silence)
  dialog.addEventListener('click',event=>{
    if(event.target!==dialog) return
    const rect=dialog.getBoundingClientRect()
    if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom) {
      silence()
      dialog.close()
    }
  })
  $('logo').innerHTML=foodIcon('carrot')
  drawSound()
  reset()
})()
