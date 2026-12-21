// Each food shares the same 100 x 100 drawing space in the garden, recipe and guide.
const foodIcon = (() => {
  const ink='#523b2c', leaf='#78c74c', deep='#33814b', lime='#bde461'
  const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
  const p=(d,fill='none',stroke=ink,w=3)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
  const e=(x,y,rx,ry,fill,stroke='none',w=3)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
  const g=(a,t)=>`<g transform="${t}">${a}</g>`
  const shine=d=>p(d,'none','#fff9da',4)
  const spot=(x,y,c)=>e(x,y,2.4,2,c)
  const smile=(x,y,s=1,c='#432b24')=>g(
    e(-15,5,5,3,'#f78a76')+e(15,5,5,3,'#f78a76')+
    [-10,10].map(a=>e(a,0,2.8,4,c)+e(a-.7,-1.3,.95,.95,'white')).join('')+
    p('M-4 4Q0 10 4 4','none',c,2.5),`translate(${x} ${y}) scale(${s})`)
  const florets=white=>{
    const stem=white?'#92cc51':'#96d14a', dark=white?'#e8bf77':'#258450'
    return p('M25 48L31 70Q38 76 37 88Q51 96 65 87L64 72L83 46Z',stem)
      +p('M30 60L44 73M71 59L58 71M52 85V67','none','#65993b',4)
      +p('M16 48C8 33 20 20 31 23C39 5 65 6 72 25Q91 24 85 45C102 63 79 78 66 67Q46 79 33 66C12 75 1 57 16 48Z',dark)
      +p('M17 50C14 34 24 26 34 29C43 11 62 14 70 31Q88 30 81 48Q92 62 71 61L59 57Q39 70 31 56Q18 66 17 50',white?'#fff3ca':'#5cc65a','none')
      +p('M33 29L35 34M71 31L69 36M17 48L23 47M81 47L76 47','none',dark)
      +p('M39 27Q48 17 57 22M23 38L27 35','none',white?'white':'#b4ed76',5)
      +smile(50,47,1.07)
  }
  const cabbage=purple=>{
    const a=purple?'#a669d6':'#8bd44e', b=purple?'#dab2f4':'#d0ed74',c=purple?'#723d9b':'#4d9849'
    return e(50,51,40,37,b,ink)+p('M11 47Q24 6 60 19Q34 25 30 56Z',a)
      +p('M25 51C11 38 5 55 15 70Q30 94 57 87Q90 82 91 53Q80 41 71 55Q65 74 51 76Q32 71 25 51Z',a)
      +p('M17 62L37 77M23 74L28 71M83 60Q76 73 63 78M79 72L74 71M48 30Q59 22 72 30','none',c)
      +shine('M21 39L27 33')+smile(52,48,1.04)
  }
  const greens=(dark)=>{
    const a=dark?'#339d60':'#81cc4a',b=dark?'#73d055':'#c3e95f'
    const one=p(dark?'M48 83Q11 66 24 36Q21 23 37 19Q45 -1 60 13Q75 10 75 31Q90 55 48 83Z':'M49 85L32 67Q18 65 24 50Q11 33 25 28Q17 12 38 14Q50 -2 61 14Q83 10 77 32Q91 43 75 55Q79 67 63 71Z',a)
      +p('M49 85L50 28M37 44L50 53L65 40','none',b,4)
    return g(one,'rotate(-38 48 82) translate(12 12) scale(.85)')+g(one,'rotate(38 50 82) translate(4 12) scale(.85)')+
      g(one,'translate(10 1) scale(.8 .92)')+
      p('M30 59Q50 68 70 59L59 91H41Z',dark?'#c2eb74':'#e5f49d')+
      p('M26 58Q12 42 28 35Q27 23 44 27Q53 13 66 28Q79 26 77 43Q89 58 64 69Q48 77 26 58Z',b)
      +shine('M35 37L42 34')+smile(52,48,.92)
  }
  function tuber(purple){
    const color=purple?'#8861bf':'#e5943a'
    return p('M8 70Q21 11 48 18Q78 25 88 13Q89 50 70 65Q59 90 28 87Z',purple?'#83569d':'#c9594e')
      +p('M24 43L35 39M50 26L56 27M70 42L79 35','none','#672f42',3)
      +e(46,64,35,25,purple?'#9761bc':'#df7651',ink)+e(45,61,30,22,purple?'#cf9cf4':'#ffbf56',ink,2.4)
      +p('M24 66Q19 49 40 45','none',color,4)+smile(48,59,.9)
  }
  const vine=p('M49 28L44 12L54 8L60 30Z',deep)
  const pictures={
    broccoli:florets(false),cauliflower:florets(true),
    carrot:g(p('M41 35Q15 18 31 12Q38 10 43 19Q42 2 52 5Q60 4 57 19Q74 2 74 19L58 36Z',leaf)
      +p('M23 41Q25 25 52 27Q81 27 78 46Q68 84 51 95Q37 98 23 41Z','#ff9734')
      +p('M68 36Q70 61 44 91Q52 99 67 69Q78 44 68 36','#f06d23','none')
      +p('M25 47H36M58 69H67M38 76H44','none','#b35420')
      +shine('M34 39L42 35')+smile(51,52,.92),'rotate(24 50 50)'),
    tomato:e(50,57,41,35,'#eb5143',ink)+e(49,49,36,26,'#ff6a4d')+
      p('M49 29L45 12L55 10L55 28Q73 15 79 26L63 31L69 41L49 35L33 42L38 31L22 25Q33 18 49 29Z',leaf)
      +shine('M20 51Q21 44 26 41')+smile(50,58,1.12),
    potato:p('M12 49Q18 16 53 16C69 16 83 24 87 46Q102 74 75 83Q53 95 28 82Q3 81 12 49Z','#d69247')
      +p('M14 60Q11 22 47 19C74 13 93 47 78 63Q71 78 39 76Q18 75 14 60','#ffce77','none')
      +[[26,47],[65,32],[72,40],[69,69],[37,73],[41,34],[22,64]].map(([x,y])=>spot(x,y,'#c9843a')).join('')
      +shine('M25 37Q28 31 36 28')+smile(49,51,1.07),
    cucumber:g(p('M24 29C24 1 58 0 64 24Q65 56 78 70C91 88 58 100 42 81Q22 58 24 29Z','#36984b')
      +p('M32 28C36 12 50 12 54 24Q55 62 72 76Q66 87 51 78Q32 49 32 28','#8dd459','none')+
      [[35,21],[53,30],[33,38],[46,65],[54,75],[68,72]].map(([x,y])=>spot(x,y,'#217943')).join('')
      +smile(46,46,.79),'rotate(56 50 50)'),
    pumpkin:vine+e(50,55,43,32,'#e97521',ink)+e(50,55,34,35,'#f99423',ink)+e(50,56,21,35,'#ffb83a','#b75721',2.5)+shine('M42 34L47 29')+smile(50,55,1.16),
    pepper:p('M45 32Q50 21 39 11Q44 5 52 9Q63 17 57 35Z',leaf)+p('M15 45Q17 21 40 26Q55 16 66 27C98 20 89 62 78 80Q72 92 59 86Q48 97 39 86Q19 91 15 45Z','#d93932')+
      p('M23 40Q33 24 42 32Q53 22 62 32Q87 28 82 48Q79 67 67 68L38 72Q24 66 23 40','#ff6243','none')+
      p('M41 28L39 37M63 28L64 37M39 86L37 74M60 85L63 74','none','#9c3528')+shine('M25 45L28 38')+smile(52,53),
    wintermelon:e(53,47,30,42,'#5ead86',ink)+p('M45 13Q30 38 42 72M62 13Q78 43 64 76','none','#a5d990',4)
      +p('M9 57Q44 30 92 55Q87 90 54 92Q14 90 9 57Z','#3d966c')+
      p('M10 56Q45 29 91 54Q80 80 54 82Q23 82 10 56Z','#f3ffda')+
      p('M38 47L41 51M54 45V49M66 48L64 53','none','#daba73')+smile(50,61,.85),
    spinach:greens(true), lettuce:greens(false),cabbage:cabbage(false),purpleCabbage:cabbage(true),
    pea:g(p('M9 60Q11 16 52 24Q91 27 94 62Q46 92 9 60Z',deep)
      +[25,50,75].map(x=>e(x,x===50?40:48,14,14,lime,ink)).join('')+
      p('M5 46Q47 65 94 43Q90 85 52 86Q21 87 5 46Z',leaf)+shine('M24 63L28 66')+smile(53,66,.78),'rotate(-19 50 50)'),
    loofah:g(p('M38 21Q32 1 40 5L50 18Q65 18 66 34Q70 48 78 69Q82 93 57 94Q33 93 33 66L29 36Q27 24 38 21Z','#91cf54')+
      p('M38 27Q30 65 48 86M48 25Q44 55 57 90M55 25Q60 63 69 84','none','#50983b')+smile(50,53,.8),'rotate(43 50 50)'),
    eggplant:g(p('M27 26Q41 10 59 24Q67 53 86 59C103 92 50 100 31 78Q15 62 27 26Z','#793fac')
      +e(51,54,25,26,'#ac70d6')+p('M19 29Q18 17 39 15L36 6L46 3L50 13Q66 12 72 34L52 29L45 41L35 29L21 40Z',leaf)
      +shine('M31 43Q27 47 31 56')+smile(56,60,.98),'rotate(13 50 50)'),
    corn:g(p('M27 68Q20 7 50 7Q79 7 73 68Q67 92 50 89Q31 87 27 68Z','#ffcc38')
      +rep(5,i=>p(`M29 ${22+i*10}q20 -5 42 0`,'none','#dd8a20',1.8))
      +p('M41 10L40 69M58 10L60 64','none','#dd8a20',2)+p('M47 91Q18 82 14 45Q41 55 52 77Q61 53 86 43Q83 89 47 91Z',leaf)
      +p('M27 63L48 86L71 65','none',deep,3)+shine('M35 18L39 15')+smile(51,39,.9),'rotate(21 50 50)'),
    milk:p('M24 32L36 14H73L84 34V83L67 92H24Z','#99d7ed')
      +p('M24 32H67V92H24Z','#fffdf3')+p('M24 32L35 14H73L66 32Z','#77c2f3')+p('M35 14V7H73V14Z','#4c9ad1')+p('M67 32L73 14L84 34Z','#daeffa')
      +p('M24 67Q38 60 48 72Q58 79 67 69V92H24Z','#65bcec')+e(46,81,5,5,'#fffaf0')+smile(45,49,.85),
    purpleYam:tuber(true),sweetPotato:tuber(false),
    asparagus:g(rep(3,i=>g(p('M44 91L42 36Q32 28 50 5Q68 30 57 36L56 91Z',i===1?lime:leaf)
      +p('M42 25L50 33L58 25M43 45L51 53L57 44','none',deep,2.5),`translate(${(i-1)*16} ${i===1?0:6}) rotate(${(i-1)*9} 50 80)`))
      +p('M22 53H76V78H22Z','#ffe181')+smile(50,63,.76),'rotate(6 50 50) scale(1 .96)'),
    edamame:g(p('M12 44Q9 19 28 20Q41 18 50 30Q75 20 82 46Q98 59 86 76Q70 96 50 72Q26 74 24 56Q11 55 12 44Z',leaf)
      +e(32,39,14,14,lime)+e(58,49,14,14,lime)+e(72,67,11,11,lime)
      +p('M15 44Q29 55 54 61Q77 66 84 77','none',deep,3)+smile(51,44,.85),'rotate(-16 50 50)'),
    lotus:g(p('M18 44L33 14Q65 3 89 28L85 63Q72 96 37 87Z','#cc8550')
      +e(47,57,38,35,'#ffe2ac',ink)+rep(8,i=>g(e(47,32,5,6,'#b66c45'),`rotate(${i*45} 47 57)`))+smile(47,55,.84),'rotate(10 50 50)'),
    sesame:e(49,48,39,21,'#f8f3d9',ink)+rep(24,i=>g(e(0,0,5,8,i%2?'#373141':'#5b526b',ink,2),`translate(${21+(i%6)*11} ${44-Math.sin(i%6*.62)*14+Math.floor(i/6)*5}) rotate(${i*73})`))
      +p('M9 47Q50 62 91 47Q86 88 50 88Q14 88 9 47Z','#ffbf67')+p('M15 56Q50 68 84 56','none','#ffeabd',3)+smile(50,69,.85)
  }
  return id=>`<svg class="veg-svg" aria-hidden="true" viewBox="0 0 100 100" stroke-linecap="round" stroke-linejoin="round">${pictures[id]}</svg>`
})()
