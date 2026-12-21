(() => {
  'use strict'
  const root = document.getElementById('sprout-game')
  const get = selector => root.querySelector(selector)
  const tabs = Array.from(root.querySelectorAll('[data-mode]'))
  const bubble = get('.sg-bubble')
  const prompt = get('.sg-prompt strong')
  const clue = get('.sg-clue')
  const tip = get('.sg-tip')
  const bed = get('.sg-bed')
  const action = get('.sg-action')
  const player = get('audio')
  const suns = get('.sg-suns')
  const art = gardenArt
  get('.sg-land').innerHTML = art.meadow
  get('.sg-friend').innerHTML = art.friend
  const words = { apple:'苹果', banana:'香蕉', grapes:'葡萄' }
  const fruits = Object.keys(words)
  const numbers = [1,2,3,4,5]
  const plants = [0,1,2,3,4]
  const rounds = 3
  function shuffle(list) {
    const a = list.slice()
    for (let i=a.length-1;i>0;i--) {
      const j = Math.floor(Math.random()*(i+1))
      const temp = a[i]
      a[i] = a[j]
      a[j] = temp
    }
    return a
  }
  function fresh(mode, first=false) {
    const goals = mode === 'math' ? (first ? [3,2,4] : shuffle(numbers).slice(0,rounds)) : shuffle(fruits)
    return { goals, level:0, watered:[], order:shuffle(fruits), won:false, hint:false }
  }

  // Each subject keeps a separate, short session. Only the current choices are needed.
  let state = { mode:'math', math:fresh('math',true), english:fresh('english') }
  const isMath = () => state.mode === 'math'
  const current = () => state[state.mode]
  const target = () => current().goals[current().level]
  const englishLabel = word => word + ' · ' + words[word]
  function save() {
    if (window.openai?.setWidgetState) {
      window.openai.setWidgetState({
        modelContent:{ subject:state.mode, activity:isMath()?'给花浇水':'听音选水果' },
        privateContent:state
      }).catch(()=>{})
    }
  }
  const validList = (a, pool) => Array.isArray(a) && a.every(v=>pool.includes(v)) && a.length === new Set(a).size
  function restore(snapshot) {
    const s = snapshot?.privateContent
    if (!s || !['math','english'].includes(s.mode)) return false
    for (const key of ['math','english']) {
      const g = s[key]
      if (!g || !validList(g.goals,key==='math'?numbers:fruits) || g.goals.length!==rounds ||
          !Number.isInteger(g.level) || g.level<0 || g.level>=rounds ||
          !validList(g.order,fruits) || g.order.length!==fruits.length ||
          !validList(g.watered,plants) || typeof g.won!=='boolean' || typeof g.hint!=='boolean' ||
          (key==='math' && g.won && g.watered.length!==g.goals[g.level])) return false
    }
    if (JSON.stringify(s)===JSON.stringify(state)) return false
    state = JSON.parse(JSON.stringify(s))
    return true
  }

  // A single player lets another tap interrupt a previous instruction.
  let playId = 0
  function stop() {
    playId++
    player.pause()
    player.onended = null
    bubble.classList.remove('sg-playing')
  }
  function play(name, then) {
    stop()
    const id = playId
    player.src = 'sounds/' + name + '.mp3' + (isMath() ? '?v=zh2' : '')
    player.onended = () => {
      if (id !== playId) return
      bubble.classList.remove('sg-playing')
      if (then) then()
    }
    bubble.classList.add('sg-playing')
    player.play().catch(() => {
      if (id !== playId) return
      bubble.classList.remove('sg-playing')
      if (!isMath() && !current().won) {
        clue.textContent = englishLabel(target())
        tip.textContent = '暂时没声音，请家长读一读'
      }
    })
  }
  function speak() {
    if (isMath()) play((current().won ? 'done' : 'task') + target())
    else play(current().won ? target() : 'find-'+target())
  }
  function renderPrompt() {
    const game = current()
    const goal = target()
    if (isMath()) {
      prompt.innerHTML = game.won ? '好香呀！' : '给 <b>'+goal+'</b> 朵花浇水'
      clue.innerHTML = game.won ? '刚好 '+goal+' 朵' : art.drop.repeat(goal)
    } else {
      prompt.textContent = game.won ? goal : '咕噜想吃什么？'
      clue.textContent = game.won ? words[goal] : game.hint ? englishLabel(goal) : '听一听，选水果'
    }
    bubble.setAttribute('aria-label', '点击重听，'+prompt.textContent+'。'+clue.textContent)
  }
  function drawChoices() {
    const list = isMath()? plants : current().order
    bed.setAttribute('aria-label',isMath()?'点花苞浇水，再点一次收回水滴':'听英语，选出咕噜想吃的水果')
    bed.replaceChildren(...list.map(item => {
      const b = document.createElement('button')
      b.className = isMath()?'sg-flower':'sg-fruit'
      b.innerHTML = isMath()?art.flower(item):art.fruit(item)
      b.dataset.item = item
      b.addEventListener('click',()=>choose(item,b))
      return b
    }))
  }
  function render(message) {
    const game = current()
    const n = game.watered.length
    const finished = game.won && game.level === rounds-1
    root.dataset.subject = state.mode
    root.classList.toggle('sg-won',game.won)
    tabs.forEach(tab=>tab.setAttribute('aria-pressed',String(tab.dataset.mode===state.mode)))
    renderPrompt()
    for (const b of bed.children) {
      b.disabled = game.won
      b.classList.remove('sg-miss')
      if (isMath()) {
        const index = Number(b.dataset.item)
        const watered = game.watered.includes(index)
        b.setAttribute('aria-pressed',String(watered))
        b.setAttribute('aria-label','第'+(index+1)+'朵，'+(watered?'已开花':'待浇水'))
      } else {
        const name = b.dataset.item
        b.classList.toggle('sg-picked',game.won && name===target())
        b.classList.toggle('sg-dim',game.won && name!==target())
        b.setAttribute('aria-label', words[name])
      }
    }
    const earned = game.level+Number(game.won)
    suns.setAttribute('aria-label','已收集 '+earned+' 颗小太阳，共 '+rounds+' 颗')
    suns.innerHTML = art.sun.repeat(rounds)
    Array.from(suns.children).forEach((s,i)=>s.classList.toggle('sg-empty',i>=earned))
    action.classList.toggle('sg-help',!game.won && !isMath())
    action.classList.toggle('sg-rest',finished)
    if (game.won) {
      action.innerHTML = finished ? art.icon('replay')+'再玩一轮' : '下一题'+art.icon('next')
      tip.textContent = finished ? '集齐啦，休息一下吧！' : isMath() ? '咕噜闻到花香啦！' : '咕噜收到'+words[target()]+'啦！'
    } else if (isMath()) {
      action.innerHTML = art.icon('check')+'浇好了'
      tip.textContent = message || (n ? '开了 '+n+' 朵，再点可收回' : '点一点花苞，给它浇水')
    } else {
      action.innerHTML = game.hint ? art.icon('replay')+'再听听' : art.icon('help')+'小提示'
      tip.textContent = message || (game.hint ? '找一找'+words[target()] : '把水果送给咕噜吧')
    }
  }
  function success() {
    current().won = true
    render()
    speak()
    save()
  }
  function choose(item, button) {
    const game = current()
    if (game.won) return
    if (isMath()) {
      const index = game.watered.indexOf(item)
      if (index>=0) game.watered.splice(index,1)
      else game.watered.push(item)
      render()
      if (game.watered.length) play('count'+game.watered.length)
      else stop()
      save()
    } else if (item===target()) {
      success()
    } else {
      render(englishLabel(item)+'，再听听')
      button.classList.add('sg-miss')
      play(item,speak)
    }
  }
  action.addEventListener('click',()=>{
    const game = current()
    if (game.won) {
      if (game.level===rounds-1) state[state.mode] = fresh(state.mode)
      else {
        game.level++
        game.won = false
        game.watered = []
        game.hint = false
        game.order = shuffle(fruits)
      }
      drawChoices()
      render()
      speak()
      save()
    } else if (!isMath()) {
      game.hint = true
      render()
      speak()
      save()
    } else {
      const difference = target()-game.watered.length
      if (!difference) return success()
      const amount = Math.abs(difference)
      render(difference>0?'还差 '+amount+' 朵，接着浇吧':'多了 '+amount+' 朵，点花收回')
      play((difference>0?'more':'less') + amount)
    }
  })
  bubble.addEventListener('click',speak)
  tabs.forEach(tab=>tab.addEventListener('click',()=>{
    if (state.mode!==tab.dataset.mode) {
      state.mode = tab.dataset.mode
      drawChoices()
      render()
      save()
    }
    speak()
  }))
  restore(window.openai?.widgetState)
  drawChoices()
  render()
  window.addEventListener('openai:set_globals', event=>{
    if (restore(event.detail?.globals?.widgetState)) {
      stop()
      drawChoices()
      render()
    }
  })
})()
