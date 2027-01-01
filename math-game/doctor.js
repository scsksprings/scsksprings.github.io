// 座驾图先解码再换上。同一座驾只加载一份，切换目标后旧请求不会盖住新角色。
(() => {
  'use strict';
  const cache=new Map(), mounts=new WeakMap();
  const reserve='data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 220">
  <g stroke="#392452" stroke-width="6" stroke-linejoin="round">
    <path fill="#ffd039" d="M38 154l-22 44 54-17m112-27 22 44-54-17"/>
    <ellipse cx="110" cy="120" rx="90" ry="87" fill="#b7edff" fill-opacity=".8"/>
    <path d="M50 151Q57 96 110 98T170 151" fill="#fff"/>
    <path fill="#71cabc" d="M49 69Q58 21 109 24Q178 22 175 81L159 117Q123 142 79 126Q42 112 49 69Z"/>
    <path d="M65 37Q18 8 66 12L88 17Q105-6 112 16L151 10 139 33Q101 25 65 37" fill="#e3dcff"/>
    <g fill="#fff"><circle cx="76" cy="75" r="25"/><circle cx="133" cy="71" r="26"/></g>
    <circle cx="69" cy="76" r="8"/><circle cx="123" cy="73" r="8"/>
    <path d="M85 105Q116 131 138 100Q113 108 85 105" fill="#ff7892" stroke-width="4"/>
    <path d="M14 137Q39 161 205 137Q186 215 109 207Q38 208 14 137Z" fill="#9254cb"/>
    <rect x="8" y="130" width="204" height="27" rx="13" fill="#ffb532"/>
    <g fill="#83eafe"><circle cx="68" cy="177" r="10"/><circle cx="110" cy="184" r="11"/><circle cx="152" cy="177" r="10"/></g>
  </g></svg>`);
  function load(art,again=false){
    let existing=cache.get(art);
    if(existing)return existing;
    const task=new Promise(done=>{
      const src='./art/'+art+'.webp'+(again?'?retry=16':'');
      const loader=new Image();
      let finished=false;
      function finish(ok){
        if(finished)return;
        finished=true;clearTimeout(timer);
        loader.onload=loader.onerror=null;
        if(ok){done(src);return;}
        cache.delete(art);
        if(!again)done(load(art,true));else done(null);
      }
      const timer=setTimeout(()=>finish(false),8000);
      loader.onload=async()=>{
        try{await loader.decode?.();}catch{}
        finish(loader.naturalWidth>0);
      };
      loader.onerror=()=>finish(false);
      loader.src=src;
    });
    cache.set(art,task);
    return task;
  }
  function mount(img,ride){
    let old=mounts.get(img);
    if(old?.art===ride.art && (old.waiting||old.ready))return;
    const mark={art:ride.art,waiting:true,ready:false};
    mounts.set(img,mark);
    img.dataset.ride=ride.art;
    if(!old || old.art!==ride.art)img.src=reserve;
    img.onerror=()=>{
      if(mounts.get(img)!==mark||img.getAttribute('src')===reserve)return;
      mark.ready=false;cache.delete(ride.art);img.src=reserve;
    };
    load(ride.art).then(src=>{
      if(mounts.get(img)!==mark)return;
      mark.waiting=false;
      if(src){mark.ready=true;img.src=src;}
    });
  }
  function plain(img,src){
    mounts.delete(img);
    delete img.dataset.ride;
    img.onerror=null;
    if(img.getAttribute('src')!==src)img.src=src;
  }
  function refresh(){
    for(const img of document.querySelectorAll('img[data-ride]')){
      const mark=mounts.get(img);
      if(!mark||mark.waiting)continue;
      if(!img.naturalWidth&&img.complete){mark.ready=false;cache.delete(mark.art);img.src=reserve;}
      if(!mark.ready)mount(img,mark);
    }
  }
  for(const key of ['pageshow','online'])window.addEventListener(key,refresh);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
  window.Doctor=Object.freeze({mount,plain});
})();