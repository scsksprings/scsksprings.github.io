(() => {
  'use strict';
  // 两架僚机沿用画稿的双翼、水滴和鲸尾。外层 SVG 留给战场控制航线。
  let serial = 0;
  const shell = (cls, id, label, css, parts) => `<svg xmlns="http://www.w3.org/2000/svg" class="${cls}"
    viewBox="0 0 162 120" role="img" aria-label="${label}" focusable="false">
    <defs>
      <radialGradient id="${id}skin" cx=".41" cy=".18" r=".82">
        <stop stop-color="#89ffff"/><stop offset=".33" stop-color="#19ccff"/>
        <stop offset=".71" stop-color="#0780ef"/><stop offset="1" stop-color="#2943b9"/>
      </radialGradient>
      <linearGradient id="${id}metal" x2="0" y2="1">
        <stop stop-color="#a6fcff"/><stop offset=".3" stop-color="#429bf1"/>
        <stop offset=".62" stop-color="#294bb9"/><stop offset="1" stop-color="#10245f"/>
      </linearGradient>
      <linearGradient id="${id}gold" x2=".3" y2="1">
        <stop stop-color="#fffee2"/><stop offset=".44" stop-color="#ffda27"/>
        <stop offset="1" stop-color="#ff841b"/>
      </linearGradient>
    </defs>
    <style>
      @keyframes ${id}blink {0%,88%,94%,100%{transform:scaleY(1)}91%{transform:scaleY(.06)}}
      @media (prefers-reduced-motion:no-preference) {
        .${cls} .${id}eyes{transform-box:fill-box;transform-origin:center;animation:${id}blink ${cls==='wingOne'?'3.3':'4.1'}s infinite}
        ${css}
      }
    </style>
    <g stroke="#10295d" stroke-linejoin="round" stroke-linecap="round" stroke-width="4.2">
      ${parts}
    </g>
  </svg>`;

  function droplet(id) {
    return shell('wingOne',id,'双翼水滴',`
      @keyframes ${id}flutter {from{transform:rotate(-9deg)}to{transform:rotate(8deg)}}
      .wingOne .${id}wing{transform-origin:61px 53px;animation:${id}flutter .32s ease-in-out infinite alternate}
      .wingOne .${id}wing.low{animation-delay:-.27s}
    `,`
      <g class="${id}wing">
        <path fill="url(#${id}metal)" d="M68 47L18 14Q14 37 60 63Z"/>
        <path stroke="#7df8ff" stroke-width="3" d="M25 23L48 40"/>
      </g>
      <g class="${id}wing low">
        <path fill="url(#${id}metal)" d="M69 56L6 49Q12 72 63 71Z"/>
        <path stroke="#7df8ff" stroke-width="3" d="M16 55L39 58"/>
      </g>
      <g transform="rotate(-7 129 60)">
        <path fill="url(#${id}metal)" d="M106 47H148V75H106Z"/>
        <path fill="url(#${id}gold)" d="M126 46Q118 60 126 76H136Q128 60 136 46Z" stroke-width="3"/>
        <ellipse cx="147" cy="61" rx="11" ry="18" fill="url(#${id}skin)"/>
        <ellipse cx="149" cy="61" rx="5" ry="11" fill="#11276a" stroke="none"/>
        <ellipse cx="150" cy="64" rx="3" ry="5" fill="#6dffff" stroke="none"/>
      </g>
      <path fill="url(#${id}skin)" d="M92 110C55 109 39 79 41 53C42 29 59 13 82 13C107 13 122 34 120 59Q119 84 96 95Q86 100 92 110Z"/>
      <path d="M53 39Q59 26 73 24" stroke="#edffff" stroke-width="7" fill="none"/>
      <g stroke="none">
        <circle cx="85" cy="23" r="3.5" fill="white"/>
        <path fill="#78dfff" d="M51 72Q63 98 92 90Q79 97 82 104Q59 97 51 72"/>
        <ellipse cx="64" cy="71" rx="7" ry="4" fill="#ff96ad"/>
        <ellipse cx="109" cy="68" rx="6" ry="3.7" fill="#ff96ad"/>
        <g class="${id}eyes" fill="#111c42">
          <ellipse cx="75" cy="58" rx="7" ry="11"/><ellipse cx="103" cy="56" rx="6.6" ry="10.5"/>
          <circle cx="73" cy="53" r="3.2" fill="white"/><circle cx="101" cy="51" r="3" fill="white"/>
        </g>
      </g>
      <path d="M82 72Q91 83 99 71" fill="none" stroke-width="3.5"/>
      <g transform="rotate(14 49 57)">
        <ellipse cx="49" cy="57" rx="12" ry="15" fill="url(#${id}gold)" stroke-width="3.5"/>
        <ellipse cx="49" cy="57" rx="6" ry="9" fill="url(#${id}metal)" stroke-width="2.5"/>
        <circle cx="48" cy="54" r="2.7" fill="white" stroke="none"/>
      </g>
    `);
  }

  function whale(id) {
    return shell('wingTwo',id,'泡泡鲸',`
      @keyframes ${id}swim {from{transform:rotate(-11deg)}to{transform:rotate(12deg)}}
      @keyframes ${id}blow {
        0%{opacity:0;transform:translate(0,21px) scale(.28)}
        23%{opacity:1} 75%{opacity:1;transform:translate(2px,-3px) scale(1)}
        100%{opacity:0;transform:translate(6px,-8px) scale(1.1)}
      }
      .wingTwo .${id}tail{transform-origin:54px 77px;animation:${id}swim .7s ease-in-out infinite alternate}
      .wingTwo .${id}fin{transform-origin:85px 83px;animation:${id}swim .67s ease-in-out infinite alternate-reverse}
      .wingTwo .${id}bubble{transform-box:fill-box;transform-origin:center;animation:${id}blow 1.95s ease-out infinite}
      .wingTwo .${id}bubble.small{animation-delay:-.87s}
    `,`
      <g class="${id}tail">
        <path fill="url(#${id}skin)" d="M59 75Q37 72 31 61Q23 44 5 43Q4 68 22 74Q6 76 5 92Q26 96 36 80L57 92Z"/>
        <path fill="none" stroke="#a4ffff" stroke-width="4" d="M11 51L22 64M12 86L22 81"/>
        <path fill="url(#${id}gold)" stroke-width="3" d="M34 63Q43 67 49 67L43 88L34 84Z"/>
      </g>
      <g fill="url(#${id}skin)" stroke-width="3">
        <g class="${id}bubble">
          <circle cx="92" cy="20" r="12"/><circle cx="88" cy="16" r="4" fill="white" stroke="none"/>
        </g>
        <g class="${id}bubble small">
          <circle cx="112" cy="25" r="6.5"/><circle cx="110" cy="23" r="2.3" fill="white" stroke="none"/>
        </g>
      </g>
      <path fill="url(#${id}metal)" d="M55 61Q54 47 41 38Q66 30 78 48Z"/>
      <path fill="url(#${id}gold)" d="M77 48L79 36Q90 32 103 36L105 46Z" stroke-width="3.2"/>
      <path fill="url(#${id}skin)" d="M38 80C44 50 74 36 103 42Q131 46 145 38Q157 33 156 51C154 84 130 108 99 110Q56 113 38 80Z"/>
      <path d="M65 57Q77 47 94 49" fill="none" stroke="#edffff" stroke-width="6"/>
      <circle cx="104" cy="50" r="3" fill="#e5ffff" stroke="none"/>
      <path fill="#c4f8ff" d="M52 94Q65 83 101 86Q139 88 152 66Q140 110 95 110Q69 111 52 94Z" stroke-width="3.5"/>
      <path fill="none" stroke="#57bcd9" stroke-width="3" d="M112 92Q111 98 105 103M125 90L119 99"/>
      <path fill="url(#${id}metal)" class="${id}fin" d="M92 81Q75 73 62 112Q85 118 97 94" stroke-width="3.7"/>
      <circle cx="59" cy="76" r="10" fill="url(#${id}gold)" stroke-width="3.5"/>
      <circle cx="59" cy="76" r="5" fill="url(#${id}metal)" stroke-width="2"/>
      <g stroke="none">
        <ellipse cx="102" cy="78" rx="7" ry="3.7" fill="#ffa0af"/>
        <g class="${id}eyes">
          <ellipse cx="115" cy="67" rx="7" ry="10.5" fill="#111c42"/>
          <circle cx="113" cy="63" r="3.3" fill="white"/>
        </g>
      </g>
      <path d="M125 73Q133 81 142 68" stroke-width="3.5" fill="none"/>
    `);
  }

  function markup() {
    const key = 'duduJet' + (++serial);
    return droplet(key + 'A') + whale(key + 'B');
  }
  window.Escorts = Object.freeze({markup});
})();
