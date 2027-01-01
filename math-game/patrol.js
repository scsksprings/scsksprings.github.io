// 反攻的闯关进度与菜园独立。存下每回合出战的角色，读取时可重算植物体力。
(() => {
  'use strict';
  const L=window.Learning, team=window.Squad.enemies;
  const regions=['栗子城堡','风车山谷','星铃秘境'];
  const lessons=['10 以内加减','20 以内加减','两步运算'];
  const guards=['cuke','pea','nut','ice','lotus','radish','cactus','bamboo','bell'];
  const vitality=[5,6,10,6,7,11,6,7,12];
  const sets=[[7,9],[8,10],[11,9,10],[13,14],[15,16],[17,15,16],[19,25],[20,26],[31,32,35]];
  // 按角色编号查招式。阵容排序不改变特长，旧战斗记录也能按原伤害回放。
  const moves={
    jelly:{name:'果冻',skill:'果冻弹跳',tip:'第一回合更强',sound:'bounce',color:'#26ebba',
      boost:s=>s.turn===0},
    giant:{name:'巨人',skill:'寒冰重拳',tip:'击碎坚果盾',sound:'smash',color:'#70d8ff',
      boost:s=>s.wall==='坚果盾',pierce:true},
    star:{name:'星星',skill:'流星雨',tip:'对手体力少时更强',sound:'stardust',color:'#ffcd3b',
      boost:s=>s.hp<=s.max/2},
    diver:{name:'潜水',skill:'潜水泡泡',tip:'山谷无风时更强',sound:'splash',color:'#39dfff',
      boost:s=>s.zone===1&&!s.wall},
    miner:{name:'矿工',skill:'地底突袭',tip:'绕过所有护盾',sound:'dig',color:'#ffb447',
      boost:s=>!!s.wall,pierce:true},
    astro:{name:'太空',skill:'火箭飞撞',tip:'冲破旋风',sound:'takeoff',color:'#c3a0ff',
      boost:s=>s.wall==='旋风',pierce:true},
    storm:{name:'雷云',skill:'雷霆闪电',tip:'劈开星光罩',sound:'thunder',color:'#a6a0ff',
      boost:s=>s.wall==='星光罩',pierce:true},
    flame:{name:'火焰',skill:'烈焰喷射',tip:'双数回合无盾更强',sound:'blaze',color:'#ff7021',
      boost:s=>!s.wall&&s.turn%2===1}
  };
  const names=team.map(key=>moves[key].name);
  const defense=['坚果盾','旋风','星光罩'];
  function stage(n){
    const zone=Math.floor((n-1)/3);
    return {zone,n,id:guards[n-1],max:vitality[n-1],boss:n%3===0};
  }
  // 预报这一步的防御和伤害，选择合适的队员。即使不换人，每次答对也能前进。
  function forecast(n,turn,hp,id){
    const {zone,max,boss}=stage(n);
    const protectedTurn=(boss?turn%2===0:turn===1);
    const wall=protectedTurn?defense[zone]:'';
    const {name,skill,tip,boost,pierce,sound,color}=moves[id];
    const special=boost({turn,hp,max,zone,wall});
    const ignores=!!pierce&&special;
    let amount=special&&id!=='miner'?3:2;
    if(protectedTurn&&!ignores)amount--;
    return {id,amount,wall,special,ignores,skill,name,tip,sound,color};
  }
  function health(n,log){
    let hp=stage(n).max;
    for(let t=0;t<log.length;t++){
      if(hp<=0||!team.includes(log[t]))return -1;
      hp=Math.max(0,hp-forecast(n,t,hp,log[t]).amount);
    }
    return hp;
  }
  function lesson(n,log){
    const cycle=sets[n-1];
    return cycle[log.length%cycle.length];
  }
  function create(n,log=[],prev){
    const level=lesson(n,log);
    let q=L.make(level);
    for(let i=0;prev&&q.a===prev.a&&q.b===prev.b&&q.op===prev.op&&i<8;i++)q=L.make(level);
    return {log,q,second:false};
  }
  function recover(raw,done){
    const result={active:raw?.active===true,selected:team.includes(raw?.selected)?raw.selected:'giant',rooms:{},here:0};
    for(let n=1;n<=Math.min(9,done+1);n++){
      const s=raw?.rooms?.[n];
      if(!s||!Array.isArray(s.log)||s.log.length>=stage(n).max||health(n,s.log)<=0)continue;
      if(!L.valid(lesson(n,s.log),s.q))continue;
      result.rooms[n]={log:[...s.log],q:s.q,second:!!s.q.op2&&s.second===true};
      if(result.active&&raw.here===n)result.here=n;
    }
    return result;
  }
  function choose(room,n,hero,value){
    if(!room||!team.includes(hero))return null;
    const part=window.Steps.part(room.q,room.second);
    if(value!==part.answer)return null;
    if(room.q.op2&&!room.second)return {middle:true,next:{...room,second:true}};
    const log=room.log.concat(hero),hp=health(n,log);
    if(hp<0)return null;
    const dealt=health(n,room.log)-hp;
    return {hp,dealt,win:!hp,next:hp?create(n,log,room.q):null};
  }
  window.Patrol=Object.freeze({stage,create,health,forecast,choose,recover,regions,lessons,names});
})();
