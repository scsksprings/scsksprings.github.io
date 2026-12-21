/* Picture-book scenery and characters. All coordinates are local to each illustration. */
const gardenArt = (() => {
  const svg = (area, art, fit = 'xMidYMid meet') =>
    `<svg viewBox="${area}" preserveAspectRatio="${fit}" aria-hidden="true" focusable="false">${art}</svg>`
  const repeat = (n, draw) => Array.from({length:n}, (_,i) => draw(i)).join('')
  const sparkle = (x,y,k=1) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10" fill="#fffbd3"/>`
  const drop = svg('0 0 22 26',`<path d="M11 1Q1 13 1 16a10 9 0 0 0 20 0Q21 12 11 1" fill="#42bbfa" stroke="#247fc3" stroke-width="1.5"/><path d="M6 17Q6 13 9 11" stroke="#dfffff" stroke-width="2.5" stroke-linecap="round"/>`)
  const sun = svg('-23 -23 46 46',`
    <g fill="#ffa51b">${repeat(10,i=>`<path d="M-5 -13L-1 -21Q0 -23 1 -21L6 -13Z" transform="rotate(${36*i})"/>`)}</g>
    <circle r="15.5" fill="#ffe055" stroke="#e6851f" stroke-width="1.6"/>
    <path fill="none" stroke="#fff7aa" stroke-width="3" stroke-linecap="round" d="M-11 -4Q-9 -10 -4 -11"/>
    <path fill="none" stroke="#874818" stroke-width="2.4" stroke-linecap="round" d="M-6 -2v3M6 -2v3M-3 4Q0 8 3 4"/>`)
  const meadow = svg('0 0 800 392',`
    <defs>
      <linearGradient id="sg-hill" x2="0" y2="1"><stop stop-color="#c8ed72"/><stop offset="1" stop-color="#87cc57"/></linearGradient>
      <g id="sg-cloud" fill="#fffef4">
        <path d="M1 35Q1 20 21 21Q23 -4 50 2Q65 4 70 22Q87 18 92 32Q111 30 110 42Q110 48 96 48H16Q-6 48 1 35"/>
      </g>
      <g id="sg-post">
        <path d="M0 0L13 -9L26 0V60H0Z" fill="#eab376" stroke="#c78c52" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M0 1L12 -7L23 1V59H0Z" fill="#ffdf9e"/>
        <path d="M3 5V49M7 2L13 -2" stroke="#fff1c5" stroke-width="3" stroke-linecap="round"/>
        <circle cx="12" cy="19" r="2.5" fill="#c9894f"/>
      </g>
      <g id="sg-topiary">
        <path d="M1 30Q-15 4 -3 -4Q1 -20 24 -19Q19 -42 47 -45Q52 -69 80 -67Q99 -65 104 -44Q125 -47 135 -24Q160 -31 161 -9Q186 -18 189 14L189 34Z" fill="#409963"/>
        <path d="M-1 8Q-7 -12 29 -13Q23 -41 51 -39Q53 -62 81 -60Q100 -56 101 -37Q128 -39 132 -17Q151 -28 157 -6Q171 -9 179 6Z" fill="#78c74e"/>
        <path d="M58 -38Q65 -53 82 -50M37 -23L45 -27" stroke="#a6df60" stroke-width="8" stroke-linecap="round"/>
        <g fill="#ffc075"><circle cx="99" cy="-16" r="5"/><circle cx="112" cy="-12" r="5"/><circle cx="68" cy="-22" r="4"/></g>
      </g>
    </defs>
    <use href="#sg-cloud" x="-28" y="68" opacity=".95"/>
    <use href="#sg-cloud" transform="translate(399 -5) scale(.82)" opacity=".74"/>
    <use href="#sg-cloud" transform="translate(695 43) scale(1.1)" opacity=".93"/>
    <path d="M0 140Q88 33 234 133Q286 66 454 134Q553 28 658 111Q775 55 800 134V216H0" fill="#8ad4ba"/>
    <path d="M0 94Q126 93 275 151Q500 81 647 143Q740 89 800 97V215H0" fill="#65c79a"/>
    ${repeat(6,i=>`<use href="#sg-topiary" transform="translate(${i*157-70} ${175 + 6*(i%3)})"/>`)}
    <path d="M0 166H800V181H0Z" fill="#db9857" stroke="#bd864f" stroke-width="2.5"/>
    ${repeat(23,i=>`<use href="#sg-post" transform="translate(${i*37-18} ${151+[2,0,-1,3][i%4]}) rotate(${[2,0,-3,1][i%4]})"/>`)}
    <use href="#sg-topiary" transform="translate(-119 198) scale(1.24)"/>
    <use href="#sg-topiary" transform="translate(930 195) scale(-1.12 1.15)"/>
    <path d="M0 203Q125 179 295 201Q492 184 645 203Q732 183 800 199V392H0Z" fill="url(#sg-hill)"/>
    <path d="M0 210Q298 180 449 211T800 204V220Q599 248 399 222T0 235" fill="#ecfb8d" opacity=".47"/>
    <path d="M0 310Q230 338 403 314T800 306V321Q660 307 500 329T0 336" fill="#d1ef72" opacity=".53"/>
    ${repeat(48,i=>{
      const x = (i*157+17)%796, y = 212+(i*73+i*i*7)%180
      return `<g transform="translate(${x} ${y}) scale(${.52+(i%3)*.22})">
        ${i%2?'<path d="M0 4Q-5 -9 -10 -10Q-2 -10 1 -4Q4 -15 9 -14Q5 -9 5 -5L14 -8L8 3Z" fill="#5fb94e"/>':'<ellipse rx="9" ry="3" fill="#e1fa84"/>'}
      </g>`
    })}
    <g stroke="#347e43" stroke-width="3" stroke-linejoin="round">
      <path d="M-10 314Q21 328 19 367Q20 338 54 326Q54 356 37 375Q55 362 88 375L75 396H-10Z" fill="#5bbf52"/>
      <path d="M817 333Q794 334 784 359Q771 335 755 342Q755 364 771 374Q739 362 716 390L715 402H813Z" fill="#53b254"/>
    </g>
  `, 'none')

  const friend = svg('0 0 200 202',`
    <ellipse cx="100" cy="190" rx="75" ry="9" fill="#578838" opacity=".38"/>
    <g stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
      <path d="M51 181L64 135H134Q144 151 153 181Q99 197 51 181Z" fill="#7161b4" stroke="#3b395e"/>
      <path d="M120 147Q165 139 183 155L172 166L172 178Q143 159 123 163Z" fill="#ff9140" stroke="#874131"/>
      <path d="M56 132Q98 150 143 131L148 151Q123 168 55 152Z" fill="#ffaf42" stroke="#803f29"/>
      <path d="M70 145L79 157M98 149L102 159M124 148L123 158" stroke="#ec752e"/>
      <g class="sg-head">
        <g stroke="#235753">
          <path d="M34 92C13 74 7 112 33 117M162 83C184 60 193 104 166 109" fill="#72c8a9"/>
          <path d="M32 79Q40 32 104 37Q172 34 168 96Q170 123 148 137Q125 153 79 148Q27 148 28 110Z" fill="#87d8b2"/>
          <path d="M35 97Q36 60 66 64L153 57Q165 64 162 100L155 123Q136 142 90 141Q42 143 35 120Z" fill="#a8e9be" stroke="none"/>
          <path d="M138 77L155 94M143 77L138 83M151 85L146 91" fill="none" stroke-width="2.6"/>
        </g>
        <g fill="#f99178" opacity=".78"><ellipse cx="53" cy="119" rx="11" ry="6"/><ellipse cx="137" cy="115" rx="11" ry="6"/></g>
        <g class="sg-wait" stroke="#253f3d">
          <ellipse cx="65" cy="97" rx="18" ry="20" fill="#fffef1" stroke-width="3"/>
          <ellipse cx="123" cy="96" rx="17" ry="18" fill="#fffef1" stroke-width="3"/>
          <path d="M60 95v7M117 95v7" stroke-width="11"/>
          <path d="M53 73Q63 68 73 71M113 70L124 72" fill="none" stroke-width="3.5"/>
          <path d="M77 121Q88 132 110 118" fill="none"/>
          <path d="M88 126V132Q93 134 96 132V126Z" fill="#fffdf2" stroke-width="2"/>
        </g>
        <g class="sg-joy">
          <path d="M49 102Q60 86 76 101M109 100Q122 84 135 98" fill="none" stroke="#263e3d" stroke-width="6"/>
          <path d="M76 114Q91 119 110 111Q104 133 92 133Q80 133 76 114Z" fill="#793b46" stroke="#253f3d"/>
          <path d="M84 126Q91 118 102 125Q92 136 84 126" fill="#ff8782"/>
          <path d="M77 115L78 122L86 123L86 116" fill="#fffdf2"/>
          <path transform="translate(11 -23)" d="M171 59C141 40 163 25 172 37C188 18 206 43 171 59Z" fill="#ff6684" stroke="#bd3d63" stroke-width="3"/>
          ${sparkle(25,62,1.1)}
        </g>
        <g transform="rotate(-8 94 60)">
          <path d="M31 56Q33 13 90 12Q148 9 161 54Z" fill="#8672ce" stroke="#423866"/>
          <path d="M64 50Q61 22 86 15M127 49Q123 23 107 16" fill="none" stroke="#56449b"/>
          <path d="M97 13Q94 0 81 3Q79 18 97 16Q114 21 117 6Q102 4 97 13Z" fill="#a6d754" stroke="#347653" stroke-width="3.2"/>
          <path d="M26 56Q27 47 35 47Q101 31 162 48Q173 51 168 68Q164 74 156 71Q96 57 36 70Q24 74 26 56Z" fill="#ad92ed" stroke="#423866"/>
          <path d="M35 54Q90 40 153 53" fill="none" stroke="#d4baff"/>
          <rect x="111" y="47" width="27" height="21" rx="5" fill="#ffcd66" stroke="#68404c" stroke-width="2.8"/>
          <path d="M119 57H130M124 52V63" stroke="#a56136" stroke-width="3"/>
        </g>
      </g>
      <path d="M22 179Q39 165 65 171Q103 164 144 170Q158 166 178 175V193H22Z" stroke="#b37341" fill="#f7c97f"/>
      <path d="M31 181H166" stroke="#ffe2a5"/>
      <path d="M39 184Q29 161 50 160Q72 154 70 175Q69 186 61 182Q54 188 49 183Q43 187 39 184ZM138 181Q123 166 145 158Q165 153 169 172Q169 183 159 179Q153 187 147 181Q143 184 138 181Z" stroke="#235753" stroke-width="3.4" fill="#a8e9be"/>
      <path d="M48 181V174M60 181L59 173M147 181L145 174M158 178L156 171" stroke="#367960" stroke-width="2.5"/>
    </g>`)

  const hues = [
    ['#ff7796','#d64268','#913752','#ffd1de'],
    ['#ffc241','#ea812b','#9d502b','#fff2a8'],
    ['#bb90f6','#8856de','#5f3d97','#f4d5fa'],
    ['#ff8963','#e54943','#9f383b','#ffdb9b'],
    ['#64d4fc','#399ade','#24669b','#d2faff']
  ]
  function flower(i) {
    const [light,shade,edge,shine] = hues[i]
    return svg('0 0 144 174',`
      <ellipse cx="72" cy="156" rx="63" ry="12" fill="#589b3f" opacity=".68"/>
      <path d="M14 151Q18 140 33 141Q41 124 65 130Q84 121 101 136Q125 136 130 151Q119 161 71 161Q24 161 14 151Z"
        fill="#ae643a" stroke="#76452b" stroke-width="3.2"/>
      <path d="M19 149Q32 139 40 146Q48 128 64 136Q85 125 101 140Q116 140 123 150Q77 142 19 149" fill="#e29450"/>
      <path d="M30 151h6M97 150l7 -1M58 156h3" stroke="#713d2c" stroke-width="3" stroke-linecap="round"/>
      <g class="sg-object">
        <g stroke="#20693e" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M67 139Q70 108 63 77H76Q81 104 77 141Z" fill="#53b842"/>
          <path d="M71 138Q30 149 16 99Q65 91 71 138Z" fill="#76ca36"/>
          <path d="M76 135Q70 90 129 93Q119 135 76 135Z" fill="#58bc3d"/>
          <path d="M30 109Q49 109 66 135M78 133Q95 111 116 102" fill="none" stroke="#34983c" stroke-width="4"/>
          <path d="M25 104Q44 101 54 109M89 108Q99 99 116 98" fill="none" stroke="#bfea68" stroke-width="5"/>
        </g>
        <g class="sg-bud" transform="rotate(${[-6,4,-3,6,-4][i]} 71 86)">
          <path d="M41 60Q43 46 58 48Q59 36 72 30Q85 35 89 49Q102 43 105 63Q112 89 80 97Q36 99 41 60Z" fill="${light}" stroke="${edge}" stroke-linejoin="round" stroke-width="3.5"/>
          <path d="M44 68Q64 84 77 78Q98 73 102 59Q108 87 80 95Q46 98 44 68Z" fill="${shade}"/>
          <path d="M58 48Q66 50 75 63Q78 54 89 49" fill="none" stroke="${edge}" stroke-width="3" stroke-linecap="round"/>
          <path d="M48 61Q49 52 56 54M68 43L72 40" stroke="${shine}" stroke-width="6" fill="none" stroke-linecap="round"/>
          <path d="M72 102C50 103 39 87 37 75Q50 73 61 85Q62 77 72 70Q83 79 82 86Q95 74 107 75Q103 101 72 102Z" fill="#89cc43" stroke="#286b3b" stroke-linejoin="round" stroke-width="3.2"/>
          <path d="M49 86Q64 102 90 89Q79 104 60 98Z" fill="#4da638"/>
        </g>
        <g class="sg-bloom">
          ${sparkle(16,31)}${sparkle(122,72,.82)}${sparkle(106,9,.65)}
          <g transform="translate(72 57)">
            ${[edge,light].map((c,j)=>repeat(7,k=>`<ellipse cy="-29" rx="${j?20:23}" ry="${j?23:26}" transform="rotate(${k*360/7})" fill="${c}"/>`)).join('')}
            ${repeat(7,k=>`<ellipse cy="-25" rx="13" ry="14" transform="rotate(${k*360/7})" fill="${shade}"/>`)}
            <path d="M-35 -30Q-31 -37 -23 -37M-8 -44Q-4 -49 2 -47" fill="none" stroke="${shine}" stroke-linecap="round" stroke-width="5"/>
            <circle r="29" fill="#ffcf58" stroke="#944518" stroke-width="3"/>
            <circle cy="-3" r="25" fill="#ffeb83"/>
            <g stroke="#543325" stroke-width="4.4" fill="none" stroke-linecap="round">
              <path d="M-10 -6V-2M10 -6V-2M-6 7Q0 15 6 7"/>
            </g>
            <path d="M-19 5h4M15 5h4" stroke="#f8984c" stroke-width="6" stroke-linecap="round"/>
          </g>
        </g>
      </g>`, 'xMidYMax meet')
  }

  const fruitArt = {
    apple: `<path d="M89 41C21 4 11 95 52 119Q65 128 90 120C149 144 166 40 128 32Q109 25 89 41Z" fill="#f24b4b" stroke="#842835" stroke-width="4"/>
      <path d="M44 78Q76 144 137 69Q122 127 90 115Q48 132 44 78" fill="#ca2541"/>
      <path d="M89 46Q90 21 79 9" fill="none" stroke="#623c23" stroke-width="9" stroke-linecap="round"/>
      <path d="M89 32Q98 1 135 8Q121 31 89 32" fill="#79ce47" stroke="#276338" stroke-width="3.4"/>
      <path d="M52 66Q51 48 67 48" fill="none" stroke="#ffb699" stroke-width="10" stroke-linecap="round"/>`,
    banana: `<path d="M112 23L111 9L128 8L130 23Q154 80 99 113Q62 134 22 104L17 95L26 87Q107 96 112 23Z" fill="#ffdb38" stroke="#825025" stroke-width="4" stroke-linejoin="round"/>
      <path d="M30 101Q105 129 133 58Q128 93 98 108Q64 126 30 101" fill="#f3a52a"/>
      <path d="M112 22L111 9L128 8L130 22M25 86L17 95L24 105L31 96" fill="#865025"/>
      <path d="M47 96Q103 99 117 47" fill="none" stroke="#fff5a0" stroke-width="7" stroke-linecap="round"/>`,
    grapes: `<path d="M90 40Q84 15 108 8" stroke="#623b29" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M96 30Q74 -1 35 20Q41 39 63 39Q84 39 96 30Z" fill="#85d743" stroke="#276338" stroke-width="3.5"/>
      ${[[90,107],[71,84],[107,82],[58,58],[122,56],[91,48],[89,77]].map(([x,y],i)=>`<g transform="translate(${x} ${y})">
        <circle r="20" fill="${['#8753ce','#a966e0','#9254cd'][i%3]}" stroke="#592c88" stroke-width="3.5"/>
        <path d="M-12 -4Q-11 -10 -5 -11" stroke="#e6bcfe" stroke-width="5" fill="none" stroke-linecap="round"/>
      </g>`).join('')}`
  }
  const fruit = name => svg('0 0 180 178',`
    <ellipse cx="90" cy="159" rx="85" ry="13" fill="#629d46" opacity=".7"/>
    <path d="M20 103L32 79H148L160 103" fill="#995828" stroke="#733f23" stroke-width="4"/>
    <g class="sg-object">${fruitArt[name]}</g>
    <g stroke="#804929" stroke-width="3.5" stroke-linejoin="round">
      <path d="M23 104L34 155Q91 162 146 155L157 104Z" fill="#e1994c"/>
      <path d="M56 117L60 157M91 117V158M125 117L120 156" stroke="#ae602b"/>
      <rect x="16" y="101" width="148" height="21" rx="6" fill="#ffcc71"/>
      <path d="M23 107H157" stroke="#ffe4a2" stroke-linecap="round"/>
      <path d="M36 113H38M141 113H143" stroke-linecap="round"/>
    </g>
    <g class="sg-check"><circle cx="92" cy="136" r="21" stroke="#fbffe8" stroke-width="4" fill="#10875c"/>
      <path d="M82 136L89 143L103 128" fill="none" stroke="white" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      ${sparkle(37,38,1.4)}${sparkle(150,76)}
    </g>`, 'xMidYMax meet')

  const icon = name => svg('0 0 24 24',`<path d="${{
    check:'M3 13L9 19L21 5', next:'M3 12H21M13 4L21 12L13 20',
    replay:'M4 5V11H10M4 11A8 8 0 1 1 6 18', help:'M9 17Q9 15 7 13A7 7 0 1 1 17 13Q15 15 15 17ZM10 21H14'
  }[name]}" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`)
  return { meadow, friend, drop, sun, icon, flower, fruit }
})()
