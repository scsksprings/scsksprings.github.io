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
  const hats={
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
    doctor:glasses('#2c3441',7)+path('M91 131L104 119M214 121L226 136','none','white',5),
    scout:path('M219 163L238 207L254 203L234 160Z','#ae7451')+circle(201,143,36,'#fffae122','#885532',8)+circle(201,143,32,'#ffffff1a',gold),
    diver:path('M71 103Q146 91 245 101Q265 162 234 177C209 192 179 178 159 169Q122 190 85 175Q54 161 71 103Z','#6bd7ff38',ink,13)+
      path('M71 103Q146 91 245 101Q265 162 234 177C209 192 179 178 159 169Q122 190 85 175Q54 161 71 103Z','none','#ffbd35',6)+path('M91 128L107 109M185 115L164 139','none','white',6),
    space:circle(49,141,24,'#e6f1ff')+circle(49,141,14,navy)+circle(269,141,24,'#e6f1ff')+circle(269,141,14,navy),
    artist:circle(81,167,8,'#6350e1','none')+circle(90,183,5,'#f69922','none')+circle(230,176,7,'#2fbadf','none'),
    runner:path('M74 167L92 165M226 165L244 168','none','white',5),
    fairy:star(233,166,.55)+star(84,165,.43)
  }
  const coats={base:'#fa9d42',doctor:'#fcfcfb',fairy:'#7cc44f',runner:'#e9543f',diver:'#19aeb4',artist:'#a789e8',chef:'#fff6e8',space:'#e6f4ff',scout:'#dfa35d'}
  const accessories={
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
  function head(role){
    const eyes=[117,201].map((x,i)=>`<g class="blink">${circle(x,142,i?31:33,'#fffff6')}${circle(x+3,145,15,'#263841','none')}${circle(x-2,139,5.5,'white','none')}${circle(x+10,150,2.7,'white','none')}</g>`).join('')
    return `<g class="head">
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
      ${hats[role]}${extras[role]||''}
    </g>`
  }
  function scene(role){
    return `<svg aria-hidden="true" viewBox="0 0 320 340" stroke-linecap="round" stroke-linejoin="round">
      <ellipse cx="160" cy="287" rx="142" ry="21" fill="#b8553840"/>
      ${path('M63 268Q63 216 109 197H210Q251 201 257 270Q160 282 63 268Z',coats[role])}
      ${path('M94 264L118 221M223 223L235 268')}
      ${accessories[role]||path('M117 214V257H202V214M119 247H202','none','#388089',17)+circle(118,249,6,gold)+circle(202,249,6,gold)}
      ${head(role)}
      <g class="spoon">
        ${path('M63 263L29 196','none',ink,15)}${path('M63 263L29 196','none','#d6f2ff',7)}
        ${path('M42 207C7 227 -13 168 14 161C33 154 51 183 42 207Z','#b6dce8')}${path('M11 181Q10 170 21 170','none','white',5)}
      </g>
      ${[0,1].map(i=>`<g transform="${i?'translate(320 0) scale(-1 1)':''}">${path('M40 268Q26 246 49 237Q71 226 84 252L85 270Q81 286 69 279Q60 287 51 277Q40 282 40 268Z','#98e4b4')}${path('M51 276V263M69 279L66 265','none','#316450',3)}</g>`).join('')}
      <ellipse cx="161" cy="311" rx="122" ry="18" fill="#a7412f33"/>
      <ellipse cx="160" cy="296" rx="118" ry="27" fill="#aedddf" stroke="${ink}" stroke-width="4"/>
      <ellipse cx="160" cy="291" rx="118" ry="26" fill="#fffef2" stroke="${ink}" stroke-width="4"/>
      <ellipse cx="160" cy="292" rx="88" ry="16" fill="#eaf7eb" stroke="#82c7c5" stroke-width="4"/>
    </svg>`
  }
  function portrait(role){
    return `<svg viewBox="10 0 295 230" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${head(role)}</svg>`
  }
  return {scene,portrait}
})()
