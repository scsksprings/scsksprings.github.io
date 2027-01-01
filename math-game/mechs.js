// 两台机甲共用菜园的钱包，等级单独保存。试招只读外观和技能。
(function(){
  'use strict';
  const specs={
    dudu:{name:'嘟嘟机甲',moves:['种子炮','双管连射','太阳齐射']},
    missile:{name:'导弹机甲',moves:['星火弹','双弹追踪','彩虹弹群']}
  };
  const prices=[null,Object.freeze({coins:25,pods:1}),Object.freeze({coins:50,pods:3})];
  const valid=r=>Number.isInteger(r)&&r>=1&&r<=3;
  const rank=r=>valid(r)?r:1;
  const clean=saved=>({dudu:rank(saved?.dudu),missile:rank(saved?.missile)});
  const name=key=>specs[key].name;
  const art=(key,r)=>'./art/'+key+(rank(r)>1?'-'+r:'')+'.webp';
  const skill=(key,r)=>specs[key].moves[rank(r)-1];
  const price=r=>valid(r)?prices[r]||null:null;
  function upgrade(wallet,ranks,key){
    if(key!=='dudu'&&key!=='missile')return null;
    const charge=price(ranks?.[key]);
    if(!charge||!Number.isSafeInteger(wallet?.coins)||!Number.isSafeInteger(wallet?.pods)
      ||wallet.coins<charge.coins||wallet.pods<charge.pods)return null;
    return {coins:wallet.coins-charge.coins,pods:wallet.pods-charge.pods,
      ranks:{...clean(ranks),[key]:ranks[key]+1}};
  }
  const api=Object.freeze({clean,name,art,skill,price,upgrade});
  if(typeof window!=='undefined')window.Mechs=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})();
