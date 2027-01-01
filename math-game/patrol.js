// 反攻的闯关进度与菜园独立。存下每回合出战的角色，读取时可重算植物体力。
(() => {
  'use strict';
  const L=window.Learning, team=window.Squad.enemies;
  const regions=['栗子城堡','风车山谷','星铃秘境'];
  const lessons=['10 以内加减','20 以内加减','两步运算'];
  const guards=['cuke','pea','nut','ice','lotus','radish','cactus','bamboo','bell'];
  const vitality=[5,6,10,6,7,11,6,7,12];
  const sets=[[7,9],[8,10],[11,9,10],[13,14],[15,16],[17,15,16],[19,25],[20,26],[31,32,35]];
  const names=['果冻','巨人','星星','潜水','矿工','太空','雷云','火焰'];
  const namesOfMove=['蹦跳','重拳','星弹','水泡','地钻','飞冲','闪电','火球'];
  const colors=['#62e9be','#ffbf56','#ffda41','#54ddff','#9bed59','#d3aaff','#aec7ff','#ff6835'];
  const defense=['坚果盾','旋风','星光罩'];
  function stage(n){
    const zone=Math.floor((n-1)/3);
    return {zone,n,id:guards[n-1],max:vitality[n-1],boss:n%3===0};
  }
  // 预报这一步的防御和伤害，选择合适的队员。即使不换人，每次答对也能前进。
  function forecast(n,turn,hp,id){
    const {zone,max,boss}=stage(n);
    const protectedTurn=(boss?turn%2===0:turn===1);
    const index=team.indexOf(id);
    const special=[turn===0,zone===0&&protectedTurn,hp<=max/2,
      zone===1&&!protectedTurn,protectedTurn,zone===1&&protectedTurn,zone===2&&protectedTurn,!protectedTurn&&turn%2===1][index];
    const ignores=['miner','giant','astro','storm'].includes(id)&&special;
    let amount=special&&id!=='miner'?3:2;
    if(protectedTurn&&!ignores)amount--;
    return {amount,wall:protectedTurn?defense[zone]:'',skill:namesOfMove[index],name:names[index],color:colors[index]};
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