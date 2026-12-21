// The walking lanes and the planting spots share the same coordinate system.
const garden = (() => {
  const yard = document.getElementById('yard')
  const grid = document.getElementById('vegetableGrid')
  const actor = document.getElementById('zombie')
  const paths = document.getElementById('paths')
  const prize = document.getElementById('prize')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const narrow = matchMedia('(max-width: 640px)')
  const plots = {
    wide: {lanes:[.108,.39,.672], rows:[.555,.915], step:.146, offset:.089},
    tall: {lanes:[.108,.52], rows:[.39,.656,.922], step:.207, offset:.069}
  }
  let last = -1, frame, restTimer, active, layout=plots.wide, resized
  const percent = n => (100*n)+'%'
  const spot = i => {
    const {lanes,rows,step,offset}=layout
    if (i<0) return {x:lanes[0],lane:lanes[0],y:(rows.at(-1)+rows.at(-2))/2}
    const lane=lanes[i%lanes.length], y=rows[Math.floor(i/lanes.length)]
    const reach=Math.min(step,(actor.clientHeight*.34+grid.children[i].clientWidth*.29)/yard.clientWidth)
    return {lane,y,x:lane+step-reach,plant:lane+step,soil:y-offset}
  }
  function place({x,y}) {
    actor.style.left=percent(x)
    actor.style.top=percent(y)
  }
  function bed(kind) {
    return `<svg class="soil" viewBox="0 0 160 76" aria-hidden="true" stroke-linejoin="round" stroke-width="3">
      <ellipse cx="80" cy="57" rx="77" ry="17" fill="#548a2e" opacity=".42"/>
      ${kind==='basket'?`<g stroke="#975323">
        <path d="M21 34Q80 13 139 34L123 63Q80 71 37 63Z" fill="#e8a049"/>
        <path d="M27 43Q78 57 133 43M34 53Q80 66 126 53M49 44L56 62M108 44L102 64M79 48V63" stroke="#b3672c" fill="none"/>
        <path d="M17 30Q78 43 142 30L140 41Q80 54 18 41Z" fill="#ffd679"/>
      </g>`:kind==='crate'?`<path d="M29 22H131L127 62H33Z" fill="#edaf60" stroke="#855026"/>
        <path d="M30 35H130M31 49H128M42 23V61M116 24V61" stroke="#b57236"/>`:`
      <path d="M4 52C4 28 49 23 85 26Q148 23 156 49Q160 69 83 69Q8 68 4 52" fill="#985336" stroke="#774226"/>
      <path d="M7 49Q14 30 54 28Q119 20 150 44Q146 59 82 58Q14 58 7 49" fill="#c47a43"/>
      <ellipse cx="80" cy="41" rx="52" ry="12" fill="#814229"/>
      <path d="M18 44l10-4m9 10l5 1m78-16l8 2m8 10l4 1" stroke="#f1a663" stroke-width="5" stroke-linecap="round"/>
      <g class="leaves" stroke="#396732">
        <path d="M57 43Q20 51 9 13Q46 12 57 43M103 44Q111 14 151 18Q142 50 103 44" fill="#88cd3e"/>
        <path d="M57 39Q30 27 41 4Q68 14 57 39M108 40Q128 30 122 2Q96 7 108 40" fill="#52aa42"/>
        <path d="M21 24L51 42M113 41L139 27"/>
      </g>
      <g class="shoot" stroke="#356b36">
        <path d="M80 43V23Q77 5 52 7Q54 28 80 26Q84 2 109 2Q109 26 80 26" fill="#beef58"/>
      </g>`}
    </svg>`
  }
  function drawLanes() {
    const {lanes,rows}=layout
    const width=yard.clientWidth, height=yard.clientHeight
    const size=Math.min(1.04,height/495,width/550)
    const flowers=rows.flatMap((y,i)=>[.02,.968].map((x,j)=>
      `<g transform="translate(${1000*x} ${500*y-49}) scale(${1000*size/width} ${500*size/height})">
        <path d="M-4 8Q-5-7-22-8Q-22 9-5 16Q15 16 19-4Q4-6-4 8" fill="#55ae34"/>
        <path d="M-4 14L-2 0M4 10L9-14" stroke="#5a9f37" stroke-width="3"/>
        <use href="#daisy" x="-3" y="0" fill="#fffbee"/>
        <use href="#daisy" x="14" y="-17" transform="scale(.76)" fill="${(i+j)%2?'#ff957b':'#ffed73'}"/>
      </g>`)).join('')
    const road=rows.map((y,i)=>`M${i===rows.length-1?-30:lanes[0]*1000} ${y*500} H1040`).join('')+
      lanes.map(x=>`M${x*1000} ${rows[0]*500}V${rows.at(-1)*500}`).join('')
    paths.innerHTML=`<svg viewBox="0 0 1000 500" preserveAspectRatio="none">
      <defs>
        <g id="daisy">
          <path d="M0-6C-6-16-15-4-6 0C-17 6-4 15 0 6C6 17 15 4 6 0C17-6 4-15 0-6"/>
          <circle r="4.5" fill="#ffac29"/>
        </g>
        <pattern id="grass" width="158" height="92" patternUnits="userSpaceOnUse">
          <path d="M0 0H79V46H0ZM79 46H158V92H79Z" fill="#f4ff85" opacity=".13"/>
          <path d="M15 26l-4-6 7 3 3-9 1 10 6-3-3 6M86 76l-4-5 5 2 5-6-1 10M130 32l-5-3 6 1 3-5 1 6" fill="#63af40" opacity=".6"/>
          <path d="M45 69l-5-7 8 4 4-8 1 9 5-2-4 6M104 13h5M68 38h3" fill="#e2f784" stroke="#e2f784" stroke-width="2"/>
        </pattern>
        <pattern id="gravel" width="94" height="62" patternUnits="userSpaceOnUse">
          <rect width="94" height="62" fill="#f5d48b"/>
          <path d="M12 42h6M44 9h3M28 18h1M80 55h4M64 30h2" stroke="#e9b467" stroke-width="4"/>
          <path d="M32 32h13M68 4h7M4 22h9M57 52h3" stroke="#ffe7a5" stroke-width="5"/>
        </pattern>
      </defs>
      <rect y="112" width="1000" height="400" fill="url(#grass)"/>
      <g fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="${road}" stroke="#6fba45" stroke-width="46"/>
        <path d="${road}" stroke="#e5ae62" stroke-width="39"/>
        <path d="${road}" stroke="url(#gravel)" stroke-width="34"/>
        <path d="" id="route" stroke="#fffbe6" stroke-width="6" stroke-dasharray="1 14"/>
      </g>
      ${flowers}
    </svg>`
  }
  function arrange() {
    resized=false
    if(!yard.clientWidth||!yard.clientHeight) return
    layout=narrow.matches?plots.tall:plots.wide
    drawLanes()
    Array.from(grid.children).forEach((b,i)=>{
      const s=spot(i)
      b.style.left=percent(s.plant)
      b.style.top=percent(s.soil)
      b.style.setProperty('--delay',(-.53*i)+'s')
    })
    place(spot(last))
  }

  // Walk out of the previous bed, follow a cross path, then turn toward the plant.
  function route(to) {
    const a=spot(last), b=spot(to)
    const points=[a]
    if(a.y!==b.y) {
      if(last<0) points.push({x:a.lane,y:b.y})
      else points.push({x:b.lane,y:a.y},{x:b.lane,y:b.y})
    }
    points.push(b)
    const line=document.getElementById('route')
    line.setAttribute('d','M'+points.map(p=>p.x*1000+' '+p.y*500).join('L'))
    let distance=0
    const legs=[]
    for(let i=1;i<points.length;i++) {
      const from=points[i-1], end=points[i]
      const length=Math.hypot((from.x-end.x)*yard.clientWidth,(from.y-end.y)*yard.clientHeight)
      if(length<1) continue
      legs.push({from,end,start:distance,length})
      distance+=length
    }
    const cycles=Math.max(1,Math.min(8,Math.round(distance/(actor.clientHeight*.6))))
    return {
      duration:Math.min(2700,510+distance*470/actor.clientHeight),
      move(progress) {
        const d=distance*progress
        const leg=legs.find(s=>s.start+s.length>=d)||legs.at(-1)
        if (!leg) return
        const {from,end,start,length}=leg
        const t=(d-start)/length
        place({x:from.x+(end.x-from.x)*t,y:from.y+(end.y-from.y)*t})
        actor.style.setProperty('--dir',end.x<from.x?-1:1)
        const angle=progress*cycles*2*Math.PI
        const sway=Math.sin(angle)
        actor.style.setProperty('--swing',sway*31+'deg')
        actor.style.setProperty('--lift',Math.max(0,-Math.cos(angle))*38+'deg')
        actor.style.setProperty('--back',Math.max(0,Math.cos(angle))*38+'deg')
        actor.style.setProperty('--bob',-Math.abs(sway)*3+'%')
      }
    }
  }

  // Move the picked crop to the mouth in yard coordinates, including the lean.
  function bite(button,p) {
    const food=button.querySelector('.plant')
    const pick=Math.min(1,p/.64)
    const chew=Math.max(0,p-.64)/.36
    const lean=Math.sin(Math.min(1,p/.88)*Math.PI)
    actor.style.setProperty('--lean',lean*19+'deg')
    actor.style.setProperty('--reach',lean*83+'deg')
    actor.style.setProperty('--open',1+Math.sin(pick*Math.PI)*1.7-Math.sin(chew*2*Math.PI)*.64)
    const mouth=actor.querySelector('.z-mouth').getBoundingClientRect()
    const crop=button.getBoundingClientRect()
    const dx=mouth.left+mouth.width/2-crop.left-crop.width/2
    const dy=mouth.top+mouth.height/2-crop.top-crop.height/2
    const scale=Math.max(0,1-pick*.66-Math.max(0,p-.64)*1.8)
    food.style.transform=`translate(${dx*pick}px,${dy*pick-Math.sin(pick*Math.PI)*crop.height*.27}px) rotate(${pick*-23}deg) scale(${scale})`
  }
  function clearPose() {
    for(const key of ['dir','swing','lift','back','bob','lean','reach','open']) actor.style.removeProperty('--'+key)
    active?.querySelector('.plant').style.removeProperty('transform')
    document.getElementById('route')?.setAttribute('d','')
  }
  function stop(home=false) {
    cancelAnimationFrame(frame)
    clearTimeout(restTimer)
    clearPose()
    active?.classList.remove('picked')
    active=null
    if(home) last=-1
    actor.dataset.phase='idle'
    prize.textContent=''
    document.getElementById('sparkles').replaceChildren()
    if(resized) arrange()
    else place(spot(last))
  }
  function animate(duration, step, finished) {
    const started=performance.now()
    function tick(now) {
      const p=Math.min(1,Math.max(0,now-started)/duration)
      step(p)
      if(p<1) frame=requestAnimationFrame(tick)
      else finished()
    }
    frame=requestAnimationFrame(tick)
  }
  function walk(button,onEat) {
    active=button
    const index=Array.from(grid.children).indexOf(button)
    const track=route(index)
    actor.dataset.phase='walking'
    button.classList.add('picked')
    animate(reduced.matches?70:track.duration,p=>{
      if(!reduced.matches) track.move(p)
    },()=>{
      clearPose()
      place(spot(index))
      actor.dataset.phase='eating'
      animate(reduced.matches?85:760,p=>{
        if(!reduced.matches) bite(button,p)
      },()=>{
        last=index
        clearPose()
        button.classList.remove('picked')
        active=null
        if(resized) arrange()
        onEat()
      })
    })
  }
  function celebrate(text,part,done) {
    actor.dataset.phase='changing'
    actor.dataset.part=part
    actor.style.setProperty('--pivot',spot(last).x<.2?'18%':'50%')
    const win=part==='all'
    prize.textContent=text
    prize.classList.toggle('winner',win)
    const colors=['#ffce26','#ff7552','#7864d5','#fffbea','#18c7bb']
    if(!reduced.matches) {
      const burst=document.getElementById('sparkles')
      burst.style.top=({face:38,coat:66,hat:17,all:48})[part]+'%'
      burst.replaceChildren(...Array.from({length:win?30:13},(_,i)=>{
        const spark=document.createElement('i')
        const distance=actor.clientWidth*(win?1:.55)*(.76+i%4/8)
        spark.style.setProperty('--x',Math.cos(i*2.4)*distance+'px')
        spark.style.setProperty('--y',Math.sin(i*2.4)*distance*.88+'px')
        spark.style.setProperty('--color',colors[i%colors.length])
        return spark
      }))
    }
    restTimer=setTimeout(()=>{
      stop()
      done()
    },reduced.matches?450:win?1750:1050)
  }
  arrange()
  new ResizeObserver(()=>{
    // Keep the destination and the bite callback when a phone rotates mid-walk.
    if(active) resized=true
    else arrange()
  }).observe(yard)
  return {bed,arrange,walk,celebrate,stop}
})()
