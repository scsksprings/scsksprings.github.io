// The same character wears the unlocked costumes in the scene and in the album.
const zombieArt = (() => {
  const ink='#303e45'
  const circle=(x,y,r,c,stroke=ink,w=4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`
  const path=(d,c='none',stroke=ink,w=4)=>`<path d="${d}" stroke="${stroke}" fill="${c}" stroke-width="${w}"/>`
  const gold='#ffd052',red='#ff7750',navy='#36508d',pink='#ff9993'
  const star=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${path('M0-17L6-6L18-4L9 5L11 17L0 11L-11 17L-9 5L-18-4L-6-6Z',gold,'#9c5426',3)}</g>`
  const sprout=path('M157 62Q125 72 119 32Q151 30 157 55Q151 19 197 18Q196 54 164 57L165 70Z','#97d844','#306646')+
    path('M133 44L156 59L180 33','none','#529c37',4)
  const glasses=(stroke,w)=>[117,201].map(x=>circle(x,143,39,'#ddffff20',stroke,w)).join('')+path('M156 142Q159 139 162 142M77 135L62 131M240 135L260 130','none',stroke,w)
  const mirror=drawing=>drawing+`<g transform="translate(320 0) scale(-1 1)">${drawing}</g>`
  const ivory='#fff9e8',teal='#30d8e1',steel='#91aace',fur='#ffab39'
  const hood=color=>path('M57 151C30 78 75 32 159 32C241 32 285 74 263 153L244 159Q241 90 159 91Q82 90 76 160Z',color)
  const whiskers=mirror(path('M81 170L33 160M78 179L38 187','none',ink,5))
  const bolt=path('M171 33L135 68H155L147 91L186 54H165Z',gold)
  const moon=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">${path('M5-22A23 23 0 1 0 23 10Q-6 14 5-22Z',gold,'#915028',3)}</g>`
  const hats={
    bee:mirror(path('M125 63Q114 19 75 22','none',ink,10)+circle(73,22,16,gold)+circle(68,17,5,ivory,'none'))+
      path('M57 113Q69 40 155 40Q243 40 261 113Q146 67 57 113Z',gold)+
      path('M101 87L112 47L131 43L124 86M193 87L185 42L204 46L217 94',ink)+star(158,70,1.08),
    bunny:mirror(path('M104 77C43-11 128-27 139 63Z',ivory)+path('M112 62Q80 1 112 22Q123 33 125 65Z',pink,'none'))+
      path('M67 108Q83 48 159 52Q243 48 253 108Q155 74 67 108Z',ivory)+moon(162,71,1.07),
    dragon:mirror(path('M68 112Q24 113 21 61L81 84Z',red)+path('M87 84Q46 67 69 10Q82 43 119 51Z',gold))+
      path('M109 64L126 25L150 46L166 6L190 46L216 30L214 71Z','#f15826')+hood('#f36148')+
      mirror(path('M89 79L118 66L109 88Z',gold))+path('M137 56L158 40L182 55L160 76Z',gold),
    shark:path('M113 46Q146 4 213 6Q185 26 191 54Z','#3286c4')+hood('#54b7e5')+
      mirror(path('M71 119L90 120L91 95L111 109L120 90L142 105L155 84Q83 82 71 119Z',ivory)+circle(104,65,10,ink)+circle(101,62,3,'white','none'))+
      path('M153 71L149 65M167 71L171 65','none',ink,5),
    panda:mirror(circle(70,54,40,ink)+circle(70,54,24,'#614d63','none'))+hood(ivory)+
      path('M133 61Q159 81 184 60Q163 93 133 61Z',ink)+
      path('M228 71Q198 44 234 28L239 55L263 48Q264 74 228 71Z','#74c361'),
    tiger:mirror(circle(75,54,38,fur)+circle(75,53,21,'#ffdfac'))+hood(fur)+
      path('M128 47H190M139 65H181M132 83H189M160 46V82','none',ink,8)+mirror(path('M70 76L114 87L63 98Z',ink)),
    robot:path('M159 18V59','none',ink,10)+circle(159,17,13,red)+
      path('M44 136V73L86 38H233L276 73V138L244 121L228 92H91L73 125Z',steel)+
      path('M94 48H226L213 84H108Z',navy)+path('M127 62V72M160 62V72M193 62V72','none',teal,12)+
      mirror(path('M28 105H68V160H28Z',gold)+circle(47,134,10,teal)),
    knight:path('M134 54Q130-18 229 11L203 37Q173 16 165 56Z','#f74f51')+
      path('M56 125Q49 45 159 37Q275 45 264 125L239 127Q197 78 80 125Z',steel)+
      path('M158 39V78M86 79Q103 59 133 54','none',ivory,8)+
      path('M49 93Q157 61 270 93L263 113Q158 87 57 113Z',navy)+star(160,78,1.44),
    base:sprout+path('M120 81Q139 70 153 78M166 75Q175 65 188 73','none','#509b80'),
    doctor:path('M82 53V95Q154 69 232 96V49Z','#263157')+
      path('M28 43L159 5L290 43L158 83Z',navy)+path('M48 43L160 13L251 40','none','#7089cc',6)+
      path('M155 41L264 60V111','none','#9b5c24',9)+path('M155 41L264 60V111','none',gold,5)+
      path('M264 100Q251 108 251 126Q264 132 278 125Q276 111 264 100Z',gold,'#96532b')+
      circle(264,99,8,gold,'#885132')+circle(157,41,9,gold),
    scout:path('M80 85Q87 15 127 25L168 31L200 24Q230 24 238 90Z','#f5ae51','#71462d')+
      path('M87 66Q154 50 235 70L238 94H81Z','#9b5839','#71462d')+
      path('M40 92Q147 58 279 92Q278 112 229 103Q165 91 90 103Q44 111 40 92Z','#ffd375','#71462d')+
      circle(163,70,24,'#586579')+circle(163,70,16,'#ffef9a')+circle(158,66,7,'white','none'),
    space:path('M44 162C20 28 86 4 158 8C244 6 292 46 276 160L251 155Q240 83 161 84Q82 82 69 157Z','#f5fbff')+
      path('M57 145Q64 36 161 44Q264 40 268 144Q235 83 161 89Q86 83 57 145','#7a9bcb')+
      path('M81 42Q111 22 141 25','none','#a4d7fa',9)+star(161,46,1.18)+
      path('M46 100L23 66','none',ink,7)+circle(23,62,11,red),
    diver:path('M68 113Q74 44 158 43Q249 40 256 119L231 129Q141 106 78 134Z','#26aabc')+
      path('M111 59L99 111H124L141 49M180 49L196 114H216L211 57','#5ee0d7','none')+
      path('M233 187Q275 203 279 164V35','none',ink,22)+path('M233 187Q275 203 279 164V35','none',gold,13)+
      path('M264 30H293V60H264Z',red),
    fairy:path('M58 116Q44 23 165 7Q146 29 151 46Q215 23 254 87Q181 72 149 94Z','#58b45a','#31654e')+
      path('M64 110Q86 56 139 28M132 73L196 62','none','#aff270',7)+
      [72,113,157,202,242].map((x,i)=>circle(x,86+Math.abs(2-i)*7,22,i%2?'#fff2b6':'#fb90ae','#965270',3)+circle(x,86+Math.abs(2-i)*7,9,gold,'none')).join(''),
    artist:path('M151 37Q138 18 154 9L167 10L163 33Z','#8457b8')+
      path('M62 110Q4 63 92 36Q188 1 255 47Q281 68 233 86L143 76Z','#aa6bd7')+
      path('M66 98Q140 49 240 73L244 99Q157 75 72 119Z','#7140a3')+
      path('M72 67Q93 49 124 47','none','#eca9ef',10)+star(87,86,1.12),
    runner:path('M63 108Q49 70 11 87L34 104L11 126Q44 131 66 111Z',red)+
      path('M59 84Q157 49 258 81L260 115Q148 92 59 114Z','#fa664a')+
      path('M63 97Q160 72 253 96','none','#fff5d5',9)+
      path('M174 54L142 90H161L154 116L185 78H169Z',gold)+sprout,
    chef:path('M74 98L68 74C10 61 70 0 116 26C137-3 183-3 202 27C261 4 300 74 240 80L240 108Z','#fffdf4')+
      path('M100 63L105 81M205 63L201 80M159 54V78','none','#c3cad9',7)+
      path('M68 86Q163 61 245 87L244 110Q130 91 71 112Z','#fff5d9')+star(159,88,.8)
  }
  const extras={
    bee:glasses('#a35a21',9)+glasses('#ffe36a',4)+mirror(path('M94 127L107 117','none','white',5)),
    bunny:whiskers+path('M147 160Q161 151 173 160L160 174Z',pink)+path('M151 180H168V193H151ZM160 181V192',ivory,ink,2.6),
    dragon:path('M128 176L137 202L149 180M172 180L183 202L191 176',ivory)+
      mirror(path('M65 158L90 172L67 179L53 171Z',red)+path('M81 183L99 179L92 194Z',gold)),
    shark:mirror(path('M63 152L70 169M75 159L81 174M89 169L94 178','none','#345f8e',5))+
      path('M134 177L144 191L151 180L160 194L169 180L178 191L188 177Z',ivory,ink,2.8),
    panda:mirror(path('M83 112C38 151 75 219 129 179Q79 180 83 112Z',ink))+path('M145 161Q160 155 174 161L160 175Z',ink),
    tiger:whiskers+mirror(path('M66 142L91 163L61 157ZM83 184L108 177L98 194Z','#a95020')),
    robot:path('M58 107H262L255 162L220 176H100L66 163Z','#31769d66',navy,9)+
      path('M69 116H251L244 155L218 167H100L76 156Z','none',teal,6)+path('M99 123L86 143M190 124L179 143','none',ivory,5),
    knight:mirror(path('M44 111L73 100L80 154L107 181L94 205L51 170Z',steel)+circle(62,124,9,gold)+path('M61 152L82 178','none',ivory,6)),
    doctor:glasses('#2c3441',7)+path('M91 131L104 119M214 121L226 136','none','white',5),
    scout:path('M219 163L238 207L254 203L234 160Z','#ae7451')+circle(201,143,36,'#fffae122','#885532',8)+circle(201,143,32,'#ffffff1a',gold),
    diver:path('M71 103Q146 91 245 101Q265 162 234 177C209 192 179 178 159 169Q122 190 85 175Q54 161 71 103Z','#6bd7ff38',ink,13)+
      path('M71 103Q146 91 245 101Q265 162 234 177C209 192 179 178 159 169Q122 190 85 175Q54 161 71 103Z','none','#ffbd35',6)+path('M91 128L107 109M185 115L164 139','none','white',6),
    space:circle(49,141,24,'#e6f1ff')+circle(49,141,14,navy)+circle(269,141,24,'#e6f1ff')+circle(269,141,14,navy),
    artist:circle(81,167,8,'#6350e1','none')+circle(90,183,5,'#f69922','none')+circle(230,176,7,'#2fbadf','none'),
    runner:path('M74 167L92 165M226 165L244 168','none','white',5),
    chef:path('M161 175Q147 158 136 170Q124 182 114 166Q112 194 158 183Q200 195 205 167Q192 182 184 172Q175 161 161 175Z','#684531'),
    fairy:star(233,166,.55)+star(84,165,.43)
  }
  const coats={base:'#fa9d42',doctor:'#fcfcfb',fairy:'#7cc44f',runner:'#e9543f',diver:'#19aeb4',artist:'#a789e8',chef:'#fff6e8',space:'#e6f4ff',scout:'#dfa35d',
    bee:gold,bunny:'#e9dbff',dragon:'#fd673d',shark:'#51aee5',panda:ink,tiger:fur,robot:'#5784c0',knight:steel}
  const accessories={
    bee:path('M95 236H228V256H95ZM89 274H233V290H89Z',ink),
    bunny:path('M107 219L159 266L218 219Z','#995ed3')+moon(159,241,1.2),
    dragon:path('M129 219H192L204 286H117Z',gold)+path('M133 244H192M127 265H197','none','#ce632c',6),
    shark:path('M122 217Q160 252 195 217L214 284H108Z',ivory)+star(160,244,1.15),
    panda:circle(161,268,40,ivory)+path('M127 214Q161 263 193 214Z','#80c434')+circle(160,237,10,gold),
    tiger:path('M96 220L130 245L90 241M227 220L189 245L230 241M105 260L138 272L100 282M221 260L189 275L224 281',ink)+
      '<g transform="translate(0 190)">'+bolt+'</g>',
    robot:path('M122 222H201L193 278H128Z',steel)+circle(162,251,25,navy)+circle(162,251,14,teal),
    knight:path('M110 223L160 263L211 223Z','#f74f51')+star(160,239,1.1),
    doctor:path('M122 211L132 239L146 240L164 277L185 236L196 236L201 209','#cfeaf8')+
      path('M141 223L156 237L148 264L162 277L174 263L164 238L177 223Z',red)+path('M190 243H214V262H190Z','#fff'),
    runner:path('M127 214L160 253L192 214','none','#334885',13)+circle(160,257,20,gold,'#90542e')+star(160,256,.68),
    artist:circle(164,247,16,'#ffce46')+circle(195,257,10,'#ff7382')+circle(138,265,8,'#61cdae'),
    space:path('M98 210Q160 237 221 208L219 233Q160 258 98 232Z',navy)+circle(160,255,12,red),
    diver:path('M145 234H174V268H145Z',navy)+circle(160,250,10,'#65e6d7'),
    chef:path('M118 221L160 229L198 222L182 247L164 240L175 269L149 266L153 240L134 247Z',red),
    fairy:path('M112 220Q133 264 162 229Q192 267 212 215Z','#98df66')+star(162,239),
    scout:path('M103 218L160 267L221 218Z',red)+star(160,241,.85)
  }
  const irises={doctor:'#338bc3',scout:'#d78335',space:'#646fe2',diver:'#1aa6a6',fairy:'#6dae4d',artist:'#b158cb',runner:'#e35737',chef:'#975b48',
    bee:'#e78a29',bunny:'#c473c6',dragon:'#ed552c',shark:'#175dcb',panda:'#875740',tiger:'#df8024',robot:teal,knight:'#934cab'}
  function head(hat,face=hat){
    const eyes=[117,201].map((x,i)=>`<g class="blink">
      ${circle(x,142,i?31:33,'#fffff6')}
      ${face==='base'?circle(x+4,145,15,'#263841','none'):
        circle(x+4,144,22,irises[face])+circle(x+4,142,15,'#1c3344','none')+
        path(`M${x-4} 156q10 7 19-1`,'none','#b3faff',4)}
      ${circle(x-2,138,6,'white','none')}${circle(x+11,149,3,'white','none')}
    </g>`).join('')
    return `<g class="head">
      ${face==='fairy'?path('M75 135L23 114Q31 184 77 173M246 135L297 114Q290 184 244 173','#8fdca5'):''}
      ${[65,254].map(x=>circle(x,153,23,'#73c6a6')+circle(x,154,12,'#4aa38b','none')).join('')}
      ${path('M62 119Q66 57 160 54Q256 52 257 132L255 161C256 236 55 241 62 159Z','#72c9a6')}
      ${path('M69 129Q79 58 160 65Q241 64 249 128Q260 200 172 207Q70 215 69 154Z','#a4e6b8','none')}
      ${path('M70 112L89 98M72 103L79 112M80 96L88 104','none','#427769',3)}
      ${path('M99 101Q110 92 127 99M192 99Q205 92 218 101','none',ink,5)}
      <g fill="#ff977f" opacity=".89"><ellipse cx="92" cy="173" rx="17" ry="9"/><ellipse cx="225" cy="173" rx="17" ry="9"/></g>
      ${eyes}
      ${path('M154 161L152 163M164 161L166 163','none','#50937a',3)}
      <g class="z-mouth">
        ${path('M129 177Q161 184 190 175C184 207 142 211 129 177Z','#642e39')}
        ${path('M144 192Q159 181 178 191Q162 205 144 192Z','#ff8184','none')}
        ${path('M137 179L150 180V189H140Z','#fffce0',ink,2)}
      </g>
      <g class="headdress">${hats[hat]}</g>${extras[face]||""}
    </g>`
  }
  const boots={base:'#835334',doctor:'#33578a',scout:'#86422f',artist:'#9147ad',chef:'#db4d3b',fairy:'#519940',diver:gold,runner:'#ff5235',space:'#5682bd',
    bee:ink,bunny:'#9c65d1',dragon:'#be3e2f',shark:'#2166b7',panda:ink,tiger:'#693d23',robot:navy,knight:navy}
  const back={
    bee:mirror(path('M107 243C40 104-43 223 78 252C17 234 16 310 94 268Z','#ddffff','#34859e',5)+path('M74 230L41 199','none','white',11)),
    bunny:path('M107 215Q112 271 28 314L77 299L70 327L205 287L180 198Z','#a16cd1')+star(76,282,.82),
    dragon:mirror(path('M102 250L19 157L11 274L41 253L65 282L82 260L103 289Z','#e34d37')+path('M17 251L26 193L84 246L66 269L42 242Z',gold)),
    shark:mirror(path('M113 220Q37 191 21 274Q61 248 102 294Z','#408cd4')),
    tiger:path('M108 276C49 321 26 263 33 225','none',ink,38)+path('M108 276C49 321 26 263 33 225','none',fur,29)+path('M15 243L47 239M22 275L51 261M55 302L66 272','none',ink,11),
    robot:mirror(path('M41 206H97V300H41L23 270V228Z',navy)+path('M30 237H45V271H30Z',teal)),
    knight:path('M82 208H232L281 314L162 292L53 318Z','#c93951')
  }

  function leg(role,near){
    // Separate hip and knee pivots keep the planted foot low during a stride.
    return `<g transform="translate(${near?120:196} 286)">
      <g class="leg ${near?'near':'far'}">
        ${path('M-22-5H22L19 45H-19Z',role==='base'?'#328897':navy)}
        <g class="shin" transform="translate(0 35)">
          ${path('M-18-8H18V42H-18Z','#a1e3b3')}
          ${path('M-24 15H19L25 26Q50 26 48 54H-26Z',boots[role])}
          ${path('M-26 49H48V59Q19 64-26 58Z','#fff0b6')}
          ${path('M17 26L14 34M29 29L26 35','none','white',5)}
          ${role==='diver'?path('M18 43L77 34L88 57H27Z',gold):''}
          ${role==='runner'?path('M-18 38Q-52 28-52 9L-15 20Z',gold):''}
        </g>
      </g>
    </g>`
  }
  function arm(role,near){
    return `<g transform="translate(${near?100:221} 229)">
      <g class="arm ${near?'near':'far'}">
        ${path('M-15-4Q-38 12-31 51L8 55L21 8Z',coats[role])}
        <g class="forearm">
          ${path('M-29 37H7L12 74H-26Z',role==='base'?'#8cdeb0':coats[role])}
          ${role==='base'?'':path('M-30 57H13V70H-31Z',boots[role])}
          ${path('M-27 68Q-43 73-37 95Q-34 108-18 104Q-8 113 2 103Q20 104 20 86Q20 65-2 70Z',role==='space'?'#fff':'#a1eab9')}
          ${path('M-18 103V94M2 101V93','none','#477868',3)}
          ${role==='robot'?path('M-37 28H17V89L6 107H-32L-43 96Z',steel)+circle(-13,61,17,teal)+path('M-27 86V104M-9 86V104M6 86V101'):''}
          ${role==='knight'&&near?path('M-77 20L-24 4L25 20Q23 87-24 102Q-73 85-77 20Z',gold)+path('M-64 28L-24 16L13 28Q9 72-24 89Q-58 73-64 28Z',navy)+star(-24,49,1.45):''}
        </g>
      </g>
    </g>`
  }
  function scene([face,role,hat]){
    const wings=role==='fairy'?[0,1].map(i=>`<g transform="${i?'translate(320) scale(-1 1)':''}">${path('M110 241C32 120-24 199 37 251C-2 299 54 316 105 269Z','#f3ffce','#3c8765',6)}${path('M86 245L40 211M86 255L45 271','none','#99d788',7)}</g>`).join(''):''
    return `<svg aria-hidden="true" viewBox="0 0 320 386" stroke-linecap="round" stroke-linejoin="round">
      ${leg(role,false)}${leg(role,true)}
      <g class="torso">
        ${wings}
        ${back[role]||''}
        ${role==='space'?path('M42 198H129V301H42Z','#82acc8')+path('M42 229H86V269H42Z',red):''}
        ${arm(role,false)}
        ${path('M81 286Q82 202 118 190H211Q244 216 235 289Q164 314 81 286Z',coats[role])}
        ${role==='base'?path('M81 299L92 255H115V212H131V246H191V212H208V254L232 256L239 300Q164 318 81 299Z','#36a3ab')+circle(123,256,7,gold)+circle(200,256,7,gold)+path('M143 266H184V283Q162 297 143 283Z','#67c3cf'):
          path('M86 279Q160 294 232 278L235 301Q155 319 85 301Z',role==='doctor'?coats[role]:boots[role])}
        ${accessories[role]||''}
        ${arm(role,true)}
        ${head(hat,face)}
      </g>
    </svg>`
  }
  function portrait(role){
    return `<svg viewBox="10 0 295 230" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${head(role)}</svg>`
  }
  return {scene,portrait}
})()
