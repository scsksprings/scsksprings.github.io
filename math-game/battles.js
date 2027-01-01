(function () {
  'use strict';

  const learning = typeof module !== 'undefined' && module.exports
    ? require('./learning.js') : window.Learning;
  const bosses = new Map([
    [6,  Object.freeze({name:'南瓜战车', art:'boss-pumpkin', hp:8})],
    [12, Object.freeze({name:'橙子飞艇', art:'boss-orange', hp:11})],
    [18, Object.freeze({name:'冰晶雪橇', art:'boss-ice', hp:14})],
    [24, Object.freeze({name:'荷叶潜艇', art:'boss-pond', hp:9})],
    [30, Object.freeze({name:'流沙钻车', art:'boss-dune', hp:10})],
    [36, Object.freeze({name:'星月飞碟', art:'boss-stars', hp:12})]
  ]);
  const spec = stage => bosses.get(stage) || null;
  // 最小的座驾也有 8 点体力，满级单次打 6 点，仍然需要至少两道题。
  const damage = rank => Number.isInteger(rank) && rank >= 1 && rank <= 5 ? rank + 1 : 0;
  const limit = stage => stage >= 18 ? 20 : 10;

  // 连加不重复使用同一组数，连减不交换后两个数重出。混合关轮流先加、先减。
  function chainKey(q) {
    if (q.op !== q.op2) return ''+q.a+q.op+q.b+q.op2+q.c;
    if (q.op === '+') return [q.a,q.b,q.c].sort((a,b)=>a-b).join('+');
    return [q.a,Math.min(q.b,q.c),Math.max(q.b,q.c)].join('−');
  }
  const chains = new Map();
  function chainPool(stage, turn) {
    if (!chains.has(stage)) {
      const items = learning.chainBank(stage).map(q => ({key:chainKey(q), q}));
      chains.set(stage, stage === 36 ?
        ['+', '−'].map(op => items.filter(item => item.q.op === op)) : [items,items]);
    }
    return chains.get(stage)[turn % 2];
  }

  // 用同一组数拼出的 2+3、3+2、5−2 和 5−3，在一场战斗里只出一道。
  function pool(stage, turn, used) {
    if (stage > 18) return chainPool(stage, turn).filter(item => !used.has(item.key));
    const plus = turn % 2 === 0;
    const options = [];
    const min = stage === 6 ? 5 : stage === 12 ? 7 : 15;
    for (let total = min; total <= limit(stage); total++) {
      if (stage === 12 && turn === 0 && total !== 10) continue;
      for (let b = 1; b < total; b++) {
        const part = total - b;
        // 田园沿用两次各捉 1 到 5 只。雪山前两题一定有进位和退位。
        if (stage === 6 && (b > 5 || part > 5)) continue;
        if (stage === 18 && turn < 2 && (b >= 10 || part >= 10)) continue;
        const key = total + '/' + Math.min(part, b);
        if (used.has(key)) continue;
        const q = plus ? {a:part, b, op:'+', answer:total} : {a:total, b, op:'−', answer:part};
        options.push({key, q});
      }
    }
    return options;
  }

  function question(stage, history, random) {
    // 从有限题库里不放回抽取，固定随机源也能结束。
    const pick = list => list[Math.max(0, Math.min(list.length - 1, Math.floor(random() * list.length) || 0))];
    const used = new Set(history.map(entry => entry[0]));
    const {q} = pick(pool(stage, history.length, used));
    if (stage > 18) return learning.withChoices(stage, q, random);
    const near = offsets => offsets.map(n => n + q.answer).filter(n => n >= 0 && n <= limit(stage));
    const choices = [pick(near([-1, 1])), pick(near([-2, 2, -3, 3, -10, 10]))];
    choices.splice(pick([0, 1, 2]), 0, q.answer);
    return {...q, choices};
  }

  function start(stage, random = Math.random) {
    const boss = spec(stage);
    if (!boss) throw new RangeError('每个场景的最后一关是首领关');
    return {stage, hp:boss.hp, solved:0, q:question(stage, [], random), history:[]};
  }

  function valid(stage, state) {
    const boss = spec(stage);
    if (!boss || state?.stage !== stage || Array.isArray(state)) return false;
    const {hp, solved, q, history} = state;
    if (!Array.isArray(history) || solved !== history.length || solved > Math.ceil(boss.hp / 2)) return false;
    if (stage > 18) {
      if (!learning.valid(stage,q)) return false;
    } else {
      if (!q || typeof q !== 'object' || Array.isArray(q) || !Array.isArray(q.choices) || q.choices.length !== 3) return false;
      if ('op2' in q || 'mid' in q || 'midChoices' in q || 'c' in q) return false;
      const choices = new Set(q.choices);
      if (choices.size !== 3 || !choices.has(q.answer)) return false;
      for (const n of choices) if (!Number.isInteger(n) || n < 0 || n > limit(stage)) return false;
    }

    // 只保存已用的分合组合与每次攻击的等级。换植物后，既有伤害不变。
    let remaining = boss.hp;
    const used = new Set();
    for (let i = 0; i < solved; i++) {
      const entry = history[i];
      if (!remaining || !Array.isArray(entry) || entry.length !== 2 || !damage(entry[1])) return false;
      if (!pool(stage, i, used).some(item => item.key === entry[0])) return false;
      remaining = Math.max(0, remaining - damage(entry[1]));
      used.add(entry[0]);
    }
    if (hp !== remaining) return false;
    // 结算时保留最后一道算式，便于展示。
    const turn = remaining ? solved : solved - 1;
    if (!remaining) used.delete(history[turn][0]);
    return pool(stage, turn, used).some(item =>
      (remaining || item.key === history[turn][0]) &&
      (stage <= 18 || item.q.c === q.c && item.q.op2 === q.op2 && item.q.mid === q.mid) &&
      item.q.a === q.a && item.q.b === q.b && item.q.op === q.op && item.q.answer === q.answer);
  }

  function hit(state, choice, rank, random = Math.random) {
    if (!valid(state?.stage, state) || !state.hp || !damage(rank) || choice !== state.q.answer) return state;
    const {stage, q} = state;
    const total = q.op === '+' ? q.answer : q.a;
    const key = stage > 18 ? chainKey(q) : total + '/' + Math.min(q.b, total - q.b);
    const history = [...state.history, [key, rank]];
    const hp = Math.max(0, state.hp - damage(rank));
    return {stage, hp, solved:history.length, q:hp ? question(stage, history, random) : q, history};
  }

  const api = Object.freeze({spec, damage, start, valid, hit});
  if (typeof window !== 'undefined') window.Battles = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
