(function () {
  'use strict';

  // 混合战场允许试用全部伙伴。主线的解锁、等级、奖励仍由外层管理。
  const plants=Object.freeze(['cuke','pea','ice','berry','lotus','cactus','dragon','bamboo','nut','radish','bell']);
  const mechs=Object.freeze(['dudu','missile']);
  const fighters=Object.freeze([...mechs,...plants]);
  const M=typeof window!=='undefined'?window.Mechs:require('./mechs.js');
  const enemies=Object.freeze(['jelly','giant','star','diver','miner','astro','storm','flame']);
  const stages=[6,12,18,24,30,36];
  const max=Object.freeze({jelly:2,giant:3,star:1,diver:2,miner:2,astro:2,storm:2,flame:2,boss:5});
  const moves=Object.freeze({
    cuke:'猛咬',pea:'双弹',ice:'冰封',berry:'泡泡网',
    lotus:'莲光',cactus:'飞刺',dragon:'火球',bamboo:'闪电链',nut:'盾击',radish:'旋风',bell:'追星'
  });
  const skills=Object.freeze({
    cuke:'一口多打 2 点',pea:'再打另一只 2 点',ice:'冻住敌人，挡住反击',berry:'再打另一只 1 点，免休息',
    lotus:'打穿护盾，阻止新盾',cactus:'再打三只，各 1 点',dragon:'多打 1 点，余力弹向下一只',
    bamboo:'追击两只体力最少的僵尸',
    nut:'多打 1 点，举盾免休息',radish:'旋风再打队伍两端各 1 点',bell:'追击体力最高的另一只，打 2 点'
  });
  // 每株植物保留原有特长，四、五级分别增加攻击范围或追击次数。
  const advanced={
    cuke:  [['烈焰围攻','烈焰波及附近三只，各 1 点'],['全屏吞噬','无视盾牌，其他小怪全掉 1 点']],
    pea:   [['连环弹','再打两只，各 2 点'],['暴雨弹','再打三只，各 2 点']],
    ice:   [['冰晶封印','冻住反击，再打另一只 1 点'],['极地冰封','冻住反击，再打两只各 1 点']],
    berry: [['泡泡连环','再套两只，各 1 点，免休息'],['泡泡风暴','再套三只，各 1 点，免休息']],
    lotus: [['莲光破盾','穿盾防新盾，再打两只各 1 点'],['莲光绽放','穿盾防新盾，再打三只各 1 点']],
    cactus:[['飞刺阵','再打四只，各 1 点'],['飞刺雨','再打五只，各 1 点']],
    dragon:[['火球连弹','余力弹向后两只'],['火焰连弹','余力弹向后三只']],
    bamboo:[['连环雷','追击三只体力最少的小怪'],['雷电阵','追击四只体力最少的小怪']],
    nut:   [['重盾击','再撞另一只 2 点，免休息'],['盾震波','再撞两只各 2 点，免休息']],
    radish:[['双旋风','再打队伍两端，各 2 点'],['龙卷风','再打两端和中间，各 2 点']],
    bell:  [['双星闪','追击体力最高的两只，各 2 点'],['流星阵','追击体力最高的三只，各 2 点']]
  };
  // 主攻与植物一样是等级加一，追击数量和伤害同时用于战斗与技能说明。
  const volley=(id,rank)=>id==='dudu' ? {count:rank+1,damage:rank===3?2:1} : {count:rank,damage:2};
  const moveFor=(id,rank=1)=>mechs.includes(id)?M.skill(id,rank):advanced[id]?.[rank-4]?.[0]??moves[id];
  function skillFor(id,rank=1){
    if(!mechs.includes(id))return advanced[id]?.[rank-4]?.[1]??skills[id];
    const {count,damage}=volley(id,rank);
    const detail=id==='dudu'?'扫射附近':'穿盾追击最强的';
    return '主攻 '+(rank+1)+' 点，'+detail+' '+count+' 只，各 '+damage+' 点';
  }
  const powers=Object.freeze({
    jelly:'黏黏糖让队员休息一次',giant:'石墙保护体力最强的伙伴',star:'星光让队员休息一次',
    diver:'用水泡保护自己',miner:'给体力最少的伙伴戴铁盔',astro:'用太空舱保护自己',
    storm:'闪电让队员休息一次',flame:'喷火让队员休息一次',boss:'一次最多掉 4 点，烟雾让队员休息一次'
  });
  const plantNames={cuke:'大嘴瓜',pea:'豌豆射手',ice:'寒冰菇',berry:'草莓泡泡',lotus:'莲花仙子',
    cactus:'仙人球',dragon:'火龙果',bamboo:'雷电竹',nut:'高坚果',radish:'旋风萝卜',bell:'星铃花'};
  const enemyNames={jelly:'果冻',giant:'巨人',star:'星星',diver:'潜水员',miner:'矿工',
    astro:'太空僵尸',storm:'雷云',flame:'火焰'};
  const blockMoves={jelly:'黏黏糖',star:'星光',storm:'闪电',flame:'喷火',boss:'烟雾弹'};
  const order=['storm','flame','giant','star','diver','miner','astro','jelly'];
  const roundOK=n=>Number.isSafeInteger(n)&&n>=0;
  const stageOf=n=>stages[n%stages.length];

  function start(round=0){
    if(!roundOK(round))throw new RangeError('战场轮次从 0 开始');
    return {round,stage:stageOf(round),turn:0,hp:{...max},blocked:null,guard:null};
  }
  function targets(s){
    const live=enemies.filter(id=>s.hp[id]>0);
    return live.length || !s.hp.boss ? live : ['boss'];
  }
  const heroes=s=>fighters.filter(id=>id!==s.blocked);

  function valid(s){
    if(!s || typeof s!=='object' || Array.isArray(s) || !roundOK(s.round) ||
        s.stage!==stageOf(s.round) || !roundOK(s.turn))return false;
    const {hp,turn,blocked,guard}=s;
    if(!hp || typeof hp!=='object' || Array.isArray(hp) || Object.keys(hp).length!==enemies.length+1)return false;
    let lost=0;
    for(const [id,limit] of Object.entries(max)){
      if(!Object.hasOwn(hp,id) || !Number.isInteger(hp[id]) || hp[id]<0 || hp[id]>limit)return false;
      lost+=limit-hp[id];
    }
    // 先过八只小队，再战博士。每次攻击至少扣一点，博士至少需要两回合。
    const inWave=enemies.some(id=>hp[id]>0);
    const bossTurns=Math.ceil((max.boss-hp.boss)/4);
    const waveLoss=lost-(max.boss-hp.boss);
    // 五级雷电竹或三级嘟嘟机甲单次上限为主目标 3 点，另四只各 2 点。
    if((inWave && bossTurns) || turn>lost || turn<Math.ceil(waveLoss/11)+bossTurns)return false;
    if(blocked===null && guard===null)return true;
    if((blocked!==null && !fighters.includes(blocked)) || (guard!==null && !enemies.includes(guard)))return false;
    // 护盾的对象和反击者由出手顺序与剩余体力决定。免休息的植物不能被存为休息中。
    const effect=retaliate(s,blocked || 'cuke');
    return effect?.kind==='block' ? blocked===effect.target && guard===null :
      effect?.kind==='guard' && guard===effect.target && blocked===null;
  }

  // 小队中仍在场的僵尸轮流行动。每次只留一个效果，下次攻击后自动解除。
  function retaliate(state,hero){
    const {hp,round,turn}=state;
    const live=enemies.filter(id=>hp[id]>0);
    if(!turn || hero==='ice' || !hp.boss || (!live.length && hp.boss===max.boss))return null;
    let id='boss';
    if(live.length){
      const index=((round%order.length)+turn-1)%order.length;
      id=order.slice(index).concat(order.slice(0,index)).find(key=>hp[key]>0);
    }
    if(blockMoves[id]){
      if(hero==='berry'||hero==='nut')return null;
      return {id,kind:'block',target:hero};
    }
    if(hero==='lotus')return null;
    const friends=live.filter(key=>key!==id);
    let ally=id;
    if(friends.length && (id==='giant' || id==='miner')){
      friends.sort((a,b)=>hp[a]-hp[b]);
      ally=id==='giant'?friends[friends.length-1]:friends[0];
    }
    return {id,kind:'guard',target:ally};
  }

  // 两步都答对后才调用。选择无效时返回 null，原存档始终不变。
  function hit(s,hero,target,rank=1){
    if(!valid(s) || !heroes(s).includes(hero) || !targets(s).includes(target) ||
        !Number.isInteger(rank)||rank<1||rank>(mechs.includes(hero)?3:5))return null;
    const hp={...s.hp};
    const state={...s,hp,turn:s.turn+1,blocked:null,guard:null};
    const hits=[];
    function strike(id,points){
      const shield=s.guard===id && hero!=='lotus' && hero!=='missile' && !(hero==='cuke'&&rank===5) ? 1:0;
      const force=Math.max(0,points-shield);
      const damage=Math.min(hp[id],force,id==='boss'?4:Infinity);
      hp[id]-=damage;
      if(damage)hits.push({id,damage});
      return force-damage;
    }
    // 余力和连击只在原小队内传递，不会在博士登场时抢先扣血。
    const others=targets(s).filter(id=>id!==target);
    const base=rank+1;
    const extra=hero==='cuke'?2:(hero==='dragon'||hero==='nut')?1:0;
    const leftover=strike(target,base+extra);
    if(others.length){
      const weak=others.slice().sort((a,b)=>hp[a]-hp[b]);
      const tier=Math.max(0,rank-3);
      const splash=(list,count,points)=>list.slice(0,count).forEach(id=>strike(id,points));
      const distance=id=>Math.abs(enemies.indexOf(id)-enemies.indexOf(target));
      const nearest=()=>others.slice().sort((a,b)=>distance(a)-distance(b));
      switch(hero){
        case 'dudu':
        case 'missile': {
          const {count,damage}=volley(hero,rank);
          splash(hero==='dudu'?nearest():weak.reverse(),count,damage);
          break;
        }
        case 'cuke':
          if(rank===5)splash(others,others.length,1);
          if(rank===4)splash(nearest(),3,1);
          break;
        case 'radish': {
          const ends=[others[0],others[others.length-1]];
          if(rank===5)ends.push(others[Math.floor(others.length/2)]);
          for(const id of new Set(ends))strike(id,tier?2:1);
          break;
        }
        case 'bell': splash(weak.reverse(),1+tier,2);break;
        case 'pea': splash(others,1+tier,2);break;
        case 'ice': splash(weak,tier,1);break;
        case 'berry': splash(weak,1+tier,1);break;
        case 'lotus': if(tier)splash(others,tier+1,1);break;
        case 'nut': splash(others,tier,2);break;
        case 'cactus': splash(others,3+tier,1);break;
        case 'dragon': {
          let fire=leftover;
          for(const id of others.slice(0,1+tier)){
            if(!fire)break;
            fire=strike(id,fire);
          }
          break;
        }
        case 'bamboo': splash(weak,2+tier,rank>=3?2:1);break;
      }
    }
    const counter=retaliate(state,hero);
    if(counter)state[counter.kind==='guard'?'guard':'blocked']=counter.target;
    const win=hp.boss===0;
    let text=moveFor(hero,rank)+'击中 '+hits.length+' 只！';
    if(win)text='咕噜博士逃跑啦！';
    else if(target!=='boss' && targets(state)[0]==='boss')text='小队清空，博士来啦！';
    else if(counter?.kind==='block')text=blockMoves[counter.id]+'！'+(plantNames[hero]??M.name(hero,rank))+'歇一次';
    else if(counter)text=enemyNames[counter.target]+'有护盾，少掉 1 点';
    else if(hero==='nut')text='盾击成功，免休息！';
    else if(hero==='ice')text='冻住啦！没有反击';
    else if(hero==='lotus')text='莲光挡住了护盾！';
    else if(hero==='berry')text='泡泡挡住了反击！';
    return {state,hits,counter,text,win};
  }

  const api=Object.freeze({plants,mechs,fighters,enemies,max,moves,skills,moveFor,skillFor,powers,start,valid,heroes,targets,hit});
  if(typeof window!=='undefined')window.Squad=api;
  if(typeof module!=='undefined' && module.exports)module.exports=api;
})();
