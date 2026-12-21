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
  const fruitLeaf=p('M49 26Q49 3 77 8Q70 29 49 26Z',leaf)+p('M51 28Q50 15 42 9','none',ink,4)
  const seeds=(n,x,y,rx,ry,c)=>rep(n,i=>e(x+rx*Math.cos(i*6.283/n),y+ry*Math.sin(i*6.283/n),1.8,2.6,c))
  const bowl=(color,edge)=>p('M11 52Q49 67 89 52Q83 88 51 90Q20 88 11 52Z',color)+
    p('M19 61Q48 72 81 61','none',edge,4)+smile(50,74,.85)
  const grains=(c)=>p('M14 54Q5 42 20 36Q19 21 36 26Q47 11 58 23Q74 14 79 34Q94 38 86 55Q53 64 14 54Z',c)+
    rep(11,i=>g(e(0,0,4,2,'#fffef0','#ccab74',1.4),`translate(${25+(i*21)%50} ${31+(i*17)%23}) rotate(${i*38})`))
  const radishLeaves=p('M48 37Q16 21 27 13Q33 8 42 20Q39 3 50 4Q61 3 58 20Q75 2 76 18L59 37Z',leaf)+p('M51 12V34M33 18L48 31M67 17L53 34','none',deep,2.4)
  const pictures={
    strawberry:p('M11 38C13 13 86 11 89 38Q91 69 51 94Q17 82 11 38Z','#f94f54')+
      p('M22 19L40 19L50 5L59 18L78 16L68 28L76 37L57 32L50 42L42 31L21 36L31 25Z',leaf)+
      [[22,42],[31,68],[46,78],[59,71],[73,64],[79,45],[40,39],[66,42]].map(([x,y])=>e(x,y,2,3,'#ffde76')).join('')+
      shine('M21 54L23 59')+smile(51,53,1.12),
    orange:e(50,56,39,37,'#ff9327',ink)+e(48,51,34,30,'#ffb532')+fruitLeaf+
      p('M29 72l2 1m38 0h2m5-6h1','none','#d96d24')+shine('M24 45Q26 36 35 34')+smile(51,55,1.1),
    kiwi:e(56,49,38,40,'#bd8041',ink)+e(46,56,37,36,'#8d593d',ink)+
      e(46,55,34,33,'#abdd4b','#feebae',3)+e(46,55,16,16,'#edffb1')+seeds(16,46,55,27,26,ink)+smile(46,53,.94),
    apple:p('M51 27C5 5-1 61 27 87Q37 94 50 88Q67 97 78 82C104 45 84 8 51 27Z','#f44c42')+
      p('M16 48Q25 15 49 30Q75 15 84 47Q62 31 48 44Q31 36 16 48','#ff7661','none')+fruitLeaf+shine('M23 46Q26 36 35 35')+smile(50,56,1.13),
    pear:p('M50 19Q36 19 32 43C-1 79 21 92 51 92C82 93 100 73 69 43Q64 19 50 19Z','#d6e458')+
      fruitLeaf+shine('M29 61L34 55M42 36L43 33')+spot(64,75,'#b49835')+spot(71,69,'#b49835')+smile(50,61,1.06),
    peach:p('M52 39Q20 35 15 12Q46 10 52 39Q54 8 85 9Q77 40 52 39Z',leaf)+
      p('M50 92C28 80 2 61 13 38Q23 16 50 26Q81 13 89 44Q95 71 50 92Z','#ff909a')+
      p('M49 26Q66 35 66 46','none','#de4b70',3)+shine('M23 44Q26 33 35 33')+smile(49,55,1.08),
    banana:p('M10 26L20 23Q32 57 63 43Q76 35 70 14L80 8Q105 50 74 78Q31 109 10 26Z','#f6b630')+
      p('M10 26L21 25Q27 53 59 47Q76 39 76 27Q89 68 53 76Q23 79 10 26Z','#ffed71')+
      p('M8 21L20 18L23 27L11 31ZM70 16L66 9L79 4L83 11Z','#8c9f40')+g(smile(52,59,.96),'rotate(-15 52 59)'),
    mango:p('M52 19Q84 16 88 49C96 87 56 97 21 83Q4 74 18 59Q28 54 26 39Q28 20 52 19Z','#ffb530')+
      p('M29 39Q30 19 53 21Q73 18 83 41Q61 54 29 39','#ff7951','none')+fruitLeaf+shine('M34 38L38 32')+smile(53,59,1.06),
    pineapple:p('M41 41L19 14L40 23L50 3L60 22L81 12L61 42Z',leaf)+
      p('M22 67Q13 29 49 30Q83 27 80 67Q80 95 50 93Q22 94 22 67Z','#ffcd38')+
      p('M25 49L48 32M43 43L58 33M57 44L67 37M25 69L48 88M39 71L60 89M52 70L72 83M66 69L76 75M34 83L50 71M46 87L63 72M59 89L77 70M30 39L40 47M48 33L68 47','none','#d68b23',2.5)+smile(50,55,1.1),
    watermelon:p('M7 54L50 10L93 54Q50 122 7 54Z','#61c756')+
      p('M11 50L50 9L89 50Q50 106 11 50Z','#ff5c64')+p('M12 53Q50 100 88 53','none','#fff2b7',5)+
      e(50,25,2,4,ink)+e(28,46,2,4,ink)+e(72,46,2,4,ink)+smile(50,48,1.05),
    melon:e(50,55,39,37,'#e6bb6a',ink)+p('M15 39Q25 54 47 39T83 39M13 54Q36 68 65 56T86 63M19 71Q42 79 80 75M35 23Q7 51 37 88M48 19Q29 56 51 91M68 24Q83 58 61 88M54 20L64 41L57 62L72 82','none','#ffecab',3)+vine+
      e(51,55,23,15,'#eecb76')+smile(51,52,1.15),
    grape:[[31,34],[52,32],[72,35],[26,52],[72,54],[40,66],[60,67],[49,80]].map(([x,y],i)=>e(x,y,14,14,i%2?'#9768d5':'#7851bb',ink)+e(x-4,y-6,4,3,'#dac0fc')).join('')+
      e(49,49,20,20,'#b883e5',ink)+fruitLeaf+smile(49,47,.9),
    bokChoy:p('M49 72C5 75 1 26 24 25Q22 6 45 12Q69 0 75 24C99 29 92 74 49 72Z','#49b654')+
      p('M26 37L47 59L51 25M74 36L52 62','none','#bfe676',5)+
      p('M28 47Q50 75 73 46Q75 57 80 70C81 98 19 98 20 70Q26 60 28 47Z','#f3ffd9')+smile(50,70,1),
    celery:rep(3,i=>g(p('M42 38L45 91H58L61 37Z','#bcdf56')+p('M48 43Q17 23 38 19Q47 4 56 17Q80 15 57 43Z','#5db347')+p('M51 28V79','none','#78ad38'),`rotate(${(i-1)*21} 50 85)`))+
      p('M30 57Q50 60 70 57L65 80H35Z','#ffe184')+smile(50,65,.88),
    scallion:rep(3,i=>g(p('M41 16Q46 7 52 15L56 82Q52 96 43 87Z',deep)+p('M42 52H54L56 82Q53 96 43 87Z','#f2ffc9'),`rotate(${(i-1)*23} 50 85)`))+
      p('M29 55Q50 50 70 55L66 75H33Z','#f9cc5e')+smile(50,62,.86),
    radish:radishLeaves+p('M21 48Q20 28 52 29Q82 30 80 53C77 78 44 86 37 95Q37 89 39 85Q20 68 21 48Z','#fffdeb')+
      p('M24 46Q25 29 55 31Q76 32 78 45','#d7ef83','none')+p('M34 70L40 71M52 74H59','none','#d2bd98')+smile(49,54,1.1),
    onion:p('M46 8H57Q58 24 77 34C108 59 79 90 51 88C11 91-1 51 27 34Q44 23 46 8Z','#d88dcc')+
      p('M45 24Q10 56 44 86M55 23Q87 56 58 87M50 24V39M45 88L39 94M51 88V95M56 88L61 93','none','#9d518a')+shine('M21 51L25 44')+smile(51,55,1.16),
    yam:g(p('M29 22Q52 13 71 22L69 80Q52 95 30 80Z','#c98a52')+e(50,21,21,11,'#fff4d6',ink)+
      p('M29 36L23 40M31 63L23 62M69 45L76 43M69 74L75 78M38 73L44 71M56 38L62 37M64 66L69 65','none','#965533')+smile(50,51,.9),'rotate(26 50 50)'),
    rice:grains('#fffef8')+bowl('#a7e2f5','#fff8da'),
    oats:grains('#f6d393')+bowl('#ef9861','#ffdda0')+p('M65 50L84 16Q97 7 91 24L73 52Z','#d49a5d'),
    bread:p('M18 51Q3 44 8 28Q15 7 52 12Q94 9 94 38Q92 47 85 50V82L73 91H24Q16 91 18 77Z','#b86834')+
      p('M15 51Q-4 22 42 16Q91 11 81 45L74 51V88H15Z','#efa54d')+
      p('M22 47Q2 26 42 23Q77 20 73 42L66 47V80H22Z','#fff0c4','none')+smile(44,54,1.3),
    egg:p('M51 8C20 8-8 91 51 91C109 91 78 8 51 8Z','#fff9e5')+e(51,58,25,24,'#ffbb2e','#ee9025')+shine('M34 52Q36 44 43 43')+smile(51,57,1),
    tofu:p('M10 35L39 16L91 24V70L65 89L10 80Z','#efcf91')+p('M11 35L39 16L91 24L64 44Z','#fff5d4')+
      p('M10 35L64 44V89L10 80Z','#fffde7')+p('M39 26L45 31M56 27L61 24M47 34L54 33','none',deep,4)+smile(37,59,1.08),
    yogurt:p('M16 32H84L74 85Q50 94 26 85Z','#fcfaff')+p('M22 48H79L75 78Q50 85 25 78Z','#f9a1bd')+
      e(50,31,39,11,'#b1d7ff',ink)+p('M20 30Q18 21 35 19Q43 19 52 8Q60 15 59 20Q82 18 79 31Q53 42 20 30Z','#fffef0')+smile(50,60,1.14),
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
