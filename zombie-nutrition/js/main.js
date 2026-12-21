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
  const names=['向阳菜园','瓜藤小院','彩虹花圃','丰收农庄']
  const pageOf = id => Math.floor(recipes.indexOf(recipeByFood.get(id))/2)
  const collected = recipe => recipe.items.filter(id=>tasted.has(id))
  const parts = ['face','coat','hat']
  const rewards = {
    doctor:['亮眼睛和圆眼镜','白大褂','博士帽'],
    scout:['放大镜','侦探风衣','探照灯帽'],
    space:['星际耳机','太空服','太空头盔'],
    diver:['潜水镜','潜水服和脚蹼','呼吸管'],
    fairy:['精灵耳朵','小翅膀','鲜花冠'],
    artist:['彩色脸蛋','彩虹画衣','画家帽'],
    runner:['闪亮的眼睛','飞毛腿和金牌','闪电发带'],
    chef:['卷卷胡子','厨师服','星星厨师帽']
  }
  const voice = $('voice')
  const grid = $('vegetableGrid')
  const dialog = $('panel')
  let page = -1, target = recipes[0], wearing, costume
  let muted = false, narration = '', nextTimer, noteTimer, hintTimer, factTimer
  let playback = 0, auto = false, busy = false
  const queue = []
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
    say('点点园里的菜，<b>我去吃！</b>', 'find-'+target.id, play)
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
  function drawGrid(n) {
    page=n
    const [a,b]=recipes.slice(2*n,2*n+2).map(r=>r.items)
    const order=[a[0],b[0],a[1],b[1],a[2],b[2]]
    grid.replaceChildren(...order.map(id=>{
      const button=el('button','veg-card')
      button.dataset.id=id
      button.innerHTML=garden.bed(id)+'<span class="plant">'+foodIcon(id)+'</span>'+
        '<span class="name">'+icon('check')+foodById.get(id).name+'</span>'
      button.onclick=()=>pick(id)
      return button
    }))
    $('page').innerHTML=names[page]+' <small>'+(page+1)+'/'+names.length+'</small>'
    $('yard').dataset.garden=page
    garden.stop(true)
    garden.arrange()
  }
  function markGrid() {
    for(const button of grid.children) {
      const id=button.dataset.id
      const done=tasted.has(id)
      button.classList.toggle('tasted',done)
      button.classList.toggle('queued',!auto&&queue.includes(id))
      button.setAttribute('aria-label',foodById.get(id).name+(done?'，尝过了，听介绍':'，走过去吃'))
    }
    $('count').textContent=tasted.size+'/'+foods.length
    $('logBtn').setAttribute('aria-label','本餐尝过 '+tasted.size+' 种，查看营养记录')
    $('albumCount').textContent=unlocked.size+'/'+recipes.length
  }
  function equip(pieces) {
    costume=pieces
    wearing=pieces.every(p=>p===pieces[0])?pieces[0]:null
    $('body').innerHTML=zombieArt.scene(pieces)
  }
  const plantFor=id=>grid.querySelector('[data-id="'+id+'"]')
  function hint(id) {
    if(auto) cancel()
    if(busy) return
    if(tasted.has(id)) { say(foodById.get(id).fact,id); return }
    clearHint()
    const card=plantFor(id)
    card.classList.add('hint')
    hintTimer=setTimeout(clearHint,2200)
    showGoal()
  }
  function clearHint() {
    clearTimeout(hintTimer)
    grid.querySelector('.hint')?.classList.remove('hint')
  }
  function drawRecipe() {
    const got=collected(target)
    const complete=got.length===3
    document.querySelector('.stage').classList.toggle('ready',complete)
    $('recipeLabel').innerHTML=complete?'变身成功！':'<span>变身食谱 · </span>'+got.length+'/3'
    $('recipeName').textContent=target.name
    $('recipePortrait').innerHTML=zombieArt.portrait(target.id)
    $('ingredients').replaceChildren(...target.items.map(id=>{
      const food=foodById.get(id)
      const b=el('button','ingredient'+(tasted.has(id)?' tasted':''))
      b.innerHTML=picture(id)+'<span>'+food.name+'</span>'
      b.setAttribute('aria-label',food.name+(tasted.has(id)?'，已尝过，听介绍':'，在园里找一找'))
      b.onclick=()=>hint(id)
      return b
    }))
    markGrid()
  }
  function chooseRecipe(recipe,wear=false) {
    cancel()
    target=recipe
    const n=pageOf(recipe.items[0])
    if(n!==page) drawGrid(n)
    if(wear || collected(recipe).length===3) {
      equip(parts.map(()=>recipe.id))
      announce(recipe)
      busy=true
      garden.celebrate(recipe.name,'all',finish)
    } else showGoal()
    drawRecipe()
  }

  // Tastes are committed only at the end of the bite. A recipe can be
  // interrupted by another one without losing any of its collected pieces.
  function eat(id) {
    const slot=target.items.indexOf(id)
    tasted.add(id)
    const complete=collected(target).length===3
    if(complete && !unlocked.has(target.id)) {
      unlocked.add(target.id)
      try { localStorage.setItem(storageKey,JSON.stringify([...unlocked])) } catch {}
    }
    const pieces=costume.slice()
    pieces[slot]=target.id
    if(complete) pieces.fill(target.id)
    equip(pieces)
    drawRecipe()
    if(complete) announce(target)
    else say(foodById.get(id).fact,id)
    garden.celebrate(complete?'变身！'+target.name:'＋ '+rewards[target.id][slot],complete?'all':parts[slot],finish)
  }
  function drawAuto() {
    $('feedAllBtn').classList.toggle('running',auto)
    $('feedAllBtn').innerHTML=auto?icon('stop')+'停止逛园':icon('basket')+'自动逛园'
  }
  function cancel() {
    clearTimeout(nextTimer)
    clearTimeout(factTimer)
    clearHint()
    silence()
    garden.stop()
    busy=auto=false
    queue.length=0
    drawAuto()
    markGrid()
  }
  function pick(id) {
    if(auto) cancel()
    if(tasted.has(id)) {
      if(!busy) say(foodById.get(id).fact,id)
      return
    }
    if(plantFor(id).classList.contains('picked')||queue.includes(id)) return
    queue.push(id)
    markGrid()
    if(!busy) nextBite()
  }
  function nextBite() {
    if(!queue.length) {
      if(auto) {
        auto=false
        drawAuto()
        say('八套变身<b>全找到了！</b>','full')
      }
      return
    }
    busy=true
    clearHint()
    clearTimeout(factTimer)
    silence()
    const id=queue.shift()
    if(pageOf(id)!==page) drawGrid(pageOf(id))
    target=recipeByFood.get(id)
    showGoal(false)
    drawRecipe()
    garden.walk(plantFor(id),()=>eat(id))
  }
  function finish() {
    busy=false
    if(!auto) { nextBite(); return }
    const started=performance.now()
    function advance() {
      const speaking=!voice.paused||narration.startsWith('win-')
      if(!muted && speaking && performance.now()-started<9500) nextTimer=setTimeout(advance,130)
      else nextBite()
    }
    nextTimer=setTimeout(advance,muted?450:800)
  }
  function reset() {
    cancel()
    tasted.clear()
    clearTimeout(noteTimer)
    $('notice').textContent=''
    target=recipes[0]
    drawGrid(0)
    equip(parts.map(()=>'base'))
    drawRecipe()
    showGoal(false)
  }
  $('feedAllBtn').onclick=()=>{
    if(auto) { cancel(); return }
    if(tasted.size===foods.length) reset()
    cancel()
    const order=[target,...recipes.filter(r=>r!==target)]
    queue.push(...order.flatMap(r=>r.items).filter(id=>!tasted.has(id)))
    auto=true
    drawAuto()
    nextBite()
  }
  $('resetBtn').onclick=reset
  $('listen').onclick=()=>{
    if(auto) cancel()
    muted=false
    drawSound()
    speak(narration)
  }
  $('muteBtn').onclick=()=>{
    muted=!muted
    drawSound()
    if(muted) silence()
    else speak(narration)
  }
  for(const [name,step] of [['prev',-1],['next',1]]) {
    $(name+'Page').onclick=()=>chooseRecipe(recipes[2*((page+step+names.length)%names.length)])
    $(name+'Recipe').onclick=()=>chooseRecipe(recipes[(recipes.indexOf(target)+step+recipes.length)%recipes.length])
  }
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) cancel() })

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
    cancel()
    $('dialogTitle').textContent=title
    $('dialogContent').innerHTML=html
    dialog.showModal()
    dialog.scrollTop=0
  }
  function album() {
    openBook('变身图鉴 · '+unlocked.size+'/'+recipes.length,`
      <p>选一套装扮，再去菜园点食物。咕噜每吃一样就变一点，集齐三样就能变身！可以换着吃，顺序不限。</p>
      <div class="album">${recipes.map((r,i)=>`
        <button data-recipe="${i}" class="outfit ${target===r?'current':''}">
          <div><span class="avatar">${zombieArt.portrait(r.id)}</span>
            <span>${r.name}<small>${unlocked.has(r.id)?(wearing===r.id?'已穿上':'已解锁 · 穿上'):'去收集 · '+collected(r).length+'/3'}</small></span>
          </div>
          <div class="combo">${r.items.map(id=>`<span class="${tasted.has(id)?'seen':''}">${foodById.get(id).name}</span>`).join('')}</div>
          <p>${r.fact}</p>
        </button>`).join('')}</div>
      <p class="footnote">图鉴保存在当前浏览器。重开一餐会让菜园重新长满食物，保留已解锁的装扮。</p>${sources}`)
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
      '<p>还没尝过食物，先去菜园点一株吧！</p>':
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
