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
  // A replay regrows one recipe, while the meal log still counts unique foods.
  const picked = new Set()
  const pageOf = id => Math.floor(recipes.indexOf(recipeByFood.get(id))/2)
  const collected = recipe => recipe.items.filter(id=>picked.has(id))
  const parts = ['face','coat','hat']
  const rewards = {
    doctor:['亮眼睛和圆眼镜','白大褂','博士帽'],
    scout:['放大镜','侦探风衣','探照灯帽'],
    space:['星际耳机','太空服','太空头盔'],
    diver:['潜水镜','潜水服和脚蹼','呼吸管'],
    fairy:['精灵耳朵','小翅膀','鲜花冠'],
    artist:['彩色脸蛋','彩虹画衣','画家帽'],
    runner:['闪亮的眼睛','飞毛腿和金牌','闪电发带'],
    chef:['卷卷胡子','厨师服','星星厨师帽'],
    bee:['蜂蜜眼镜','条纹衣和蜂翅','小触角'],
    bunny:['兔子鼻和胡须','月亮斗篷','长兔耳'],
    dragon:['小龙牙','火焰龙翼','金龙角'],
    shark:['小鱼鳃','蓝色鱼鳍','鲨鱼头套'],
    panda:['熊猫眼','毛绒熊猫服','熊猫耳朵'],
    tiger:['老虎胡须','条纹长尾巴','虎头帽'],
    robot:['电子眼罩','机械手臂','信号天线'],
    knight:['银色护面','星星盾牌','红羽头盔']
  }
  const voice = $('voice')
  const grid = $('vegetableGrid')
  const dialog = $('panel')
  let page = -1, target = recipes[0], preview = false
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
    const kind=foodById.get(target.items[0]).bed
    const noun=kind==='basket'?'水果':kind==='crate'?'食物':'园里的菜'
    say('点点'+noun+'，<b>我去尝尝！</b>', 'find-'+target.id, play)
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
      button.innerHTML=garden.bed(foodById.get(id).bed)+'<span class="plant">'+foodIcon(id)+'</span>'+
        '<span class="name">'+icon('check')+foodById.get(id).name+'</span>'
      button.onclick=()=>pick(id)
      return button
    }))
    $('page').innerHTML=gardens[page]+' <small>'+(page+1)+'/'+gardens.length+'</small>'
    $('page').setAttribute('aria-label',gardens[page]+'，选择院子')
    $('yard').dataset.garden=page
    garden.stop(true)
    garden.arrange()
  }
  function markGrid() {
    for(const button of grid.children) {
      const id=button.dataset.id
      const done=picked.has(id)
      button.classList.toggle('tasted',done)
      button.classList.toggle('queued',!auto&&queue.includes(id))
      button.setAttribute('aria-label',foodById.get(id).name+(done?'，尝过了，听介绍':'，走过去吃'))
    }
    $('count').textContent=tasted.size+'/'+foods.length
    $('logBtn').setAttribute('aria-label','本餐尝过 '+tasted.size+' 种，查看营养记录')
    $('albumCount').textContent=unlocked.size+'/'+recipes.length
  }
  // Never inherit pieces from the previous character or the saved album.
  function dress(tryOn=false) {
    preview=tryOn
    const pieces=target.items.map(id=>(tryOn||picked.has(id))?target.id:'base')
    $('body').innerHTML=zombieArt.scene(pieces)
  }
  function startRecipe(recipe) {
    target=recipe
    const n=pageOf(recipe.items[0])
    if(n!==page) drawGrid(n)
    if(collected(recipe).length===3) recipe.items.forEach(id=>picked.delete(id))
    dress()
    drawRecipe()
  }
  const plantFor=id=>grid.querySelector('[data-id="'+id+'"]')
  function hint(id) {
    if(auto) cancel()
    if(busy) return
    if(picked.has(id)) { say(foodById.get(id).fact,id); return }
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
    $('recipeLabel').innerHTML=preview?'试穿中':complete?'变身成功！':'<span>变身食谱 · </span>'+got.length+'/3'
    $('recipeName').textContent=target.name
    $('recipePortrait').innerHTML=zombieArt.portrait(target.id)
    $('ingredients').replaceChildren(...target.items.map(id=>{
      const food=foodById.get(id)
      const b=el('button','ingredient'+(picked.has(id)?' tasted':''))
      b.innerHTML=picture(id)+'<span>'+food.name+'</span>'
      b.setAttribute('aria-label',food.name+(picked.has(id)?'，已尝过，听介绍':'，在园里找一找'))
      b.onclick=()=>hint(id)
      return b
    }))
    markGrid()
  }
  function chooseRecipe(recipe) {
    cancel()
    startRecipe(recipe)
    showGoal()
  }

  // Tastes are committed only at the end of the bite. A recipe can be
  // interrupted by another one without losing any of its collected pieces.
  function eat(id) {
    const slot=target.items.indexOf(id)
    picked.add(id)
    tasted.add(id)
    const complete=collected(target).length===3
    if(complete && !unlocked.has(target.id)) {
      unlocked.add(target.id)
      try { localStorage.setItem(storageKey,JSON.stringify([...unlocked])) } catch {}
    }
    dress()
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
    if(picked.has(id)) {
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
        say('所有变身<b>全找到了！</b>','full')
      }
      return
    }
    busy=true
    clearHint()
    clearTimeout(factTimer)
    silence()
    const id=queue.shift()
    const recipe=recipeByFood.get(id)
    if(target!==recipe||preview) startRecipe(recipe)
    showGoal(false)
    markGrid()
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
    picked.clear()
    clearTimeout(noteTimer)
    $('notice').textContent=''
    drawGrid(0)
    startRecipe(recipes[0])
    showGoal(false)
  }
  $('feedAllBtn').onclick=()=>{
    if(auto) { cancel(); return }
    if(picked.size===foods.length) reset()
    cancel()
    const order=[target,...recipes.filter(r=>r!==target)]
    queue.push(...order.flatMap(r=>r.items).filter(id=>!picked.has(id)))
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
    $(name+'Page').onclick=()=>chooseRecipe(recipes[2*((page+step+gardens.length)%gardens.length)])
    $(name+'Recipe').onclick=()=>chooseRecipe(recipes[(recipes.indexOf(target)+step+recipes.length)%recipes.length])
  }
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) cancel() })
  window.addEventListener('pageshow',event=>{
    if(event.persisted) {
      dialog.close()
      reset()
    }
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
    <a href="https://www.fda.gov/food/nutrition-food-labeling-and-critical-foods/raw-fruits-poster-text-version-accessible-version" target="_blank" rel="noopener">FDA · 常见水果成分</a>
    <a href="https://ods.od.nih.gov/factsheets/VitaminC-Consumer/" target="_blank" rel="noopener">NIH · 水果中的维生素 C</a>
    <a href="https://ods.od.nih.gov/factsheets/Potassium-Consumer/" target="_blank" rel="noopener">NIH · 钾与肌肉</a>
    <a href="https://medlineplus.gov/ency/article/002467.htm" target="_blank" rel="noopener">MedlinePlus · 蛋白质的来源</a>
  </details>`
  function openBook(title,html) {
    cancel()
    $('dialogTitle').textContent=title
    $('dialogContent').innerHTML=html
    dialog.showModal()
    dialog.scrollTop=0
  }
  function gardenMap() {
    openBook('想去哪座院子？',`<div class="garden-map">${gardens.map((name,i)=>{
      const pair=recipes.slice(i*2,i*2+2)
      return `<button data-yard="${i}" aria-label="${name}，${pair.map(r=>r.name).join('和')}" class="${i===page?'current':''}">
        <span>${pair.map(r=>zombieArt.portrait(r.id)).join('')}</span>
        ${name}<small>解锁 ${pair.filter(r=>unlocked.has(r.id)).length}/2</small>
      </button>`
    }).join('')}</div>`)
    for(const b of dialog.querySelectorAll('[data-yard]')) b.onclick=()=>{
      dialog.close()
      const first=Number(b.dataset.yard)*2
      const pair=recipes.slice(first,first+2)
      chooseRecipe(pair.find(r=>collected(r).length<3)||pair[0])
    }
  }
  function album() {
    openBook('变身图鉴 · '+unlocked.size+'/'+recipes.length,`
      <p>点角色去找三样食物，每吃一样就变一点！集齐后可以再玩一次，也可以单独试穿。</p>
      <div class="album">${recipes.map((r,i)=>{
        const got=collected(r).length
        return `<div class="outfit ${target===r?'current':''}">
          <button data-recipe="${i}">
            <span class="avatar">${zombieArt.portrait(r.id)}</span>
            <span>${r.name}<small>${got===3?'再玩一次':(got?'继续收集':'去收集')+' · '+got+'/3'}</small></span>
            <span class="combo">${r.items.map(id=>`<span class="${picked.has(id)?'seen':''}">${foodById.get(id).name}</span>`).join('')}</span>
          </button>
          ${unlocked.has(r.id)?`<button class="try-on" data-preview="${i}" aria-label="试穿${r.name}">试穿</button>`:''}
          <p>${r.fact}</p>
        </div>`
      }).join('')}</div>
      <p class="footnote">换角色时只保留该角色的收集进度。重开一餐，咕噜就会变回原样。已解锁的装扮保存在当前浏览器。</p>${sources}`)
    for(const btn of dialog.querySelectorAll('[data-recipe]')) btn.onclick=()=>{
      dialog.close()
      chooseRecipe(recipes[btn.dataset.recipe])
    }
    for(const btn of dialog.querySelectorAll('[data-preview]')) btn.onclick=()=>{
      dialog.close()
      target=recipes[btn.dataset.preview]
      const n=pageOf(target.items[0])
      if(n!==page) drawGrid(n)
      dress(true)
      drawRecipe()
      announce(target)
      busy=true
      garden.celebrate(target.name,'all',finish)
    }
  }
  function guide(onlyTasted) {
    const byGarden=[...recipes.slice(page*2),...recipes.slice(0,page*2)]
    const ids=onlyTasted?[...tasted].reverse():byGarden.flatMap(r=>r.items)
    const entries=ids.map(id=>foodById.get(id))
    const nutrients=new Set(entries.flatMap(f=>f.nutrients))
    const intro=onlyTasted?entries.length?
      '<p>这一餐里发现了这些营养成分。</p><div class="tags">'+[...nutrients].map(n=>'<span>'+n+'</span>').join('')+'</div>':
      '<p>还没尝过食物，先去菜园点一株吧！</p>':
      '<p>点食物听讲解。最前面六种来自'+gardens[page]+'。</p>'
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
  $('page').onclick=gardenMap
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
