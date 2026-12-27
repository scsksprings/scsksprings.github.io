(function () {
  'use strict';

  // 用同一组规则出题和校验存档。加法的整体是和，减法的整体是被减数。
  const rules = {
    7:  q => q.op === '+',
    8:  q => q.op === '−',
    9:  q => q.op === '+' && q.answer === 10,
    10: q => q.op === '−' && q.a === 10,
    11: () => true,
    12: q => Math.max(q.a, q.answer) >= 7,
    13: q => q.op === '+' && q.a % 10 + q.b % 10 < 10,
    14: q => q.op === '−' && q.b < 10 && q.a % 10 >= q.b,
    15: q => q.op === '+' && q.a < 10 && q.b < 10,
    16: q => q.op === '−' && q.b < 10 && q.a % 10 < q.b,
    17: () => true,
    18: q => Math.max(q.a, q.answer) >= 15,
    19: q => q.op === '+',
    20: q => q.op === '−'
  };
  const inRange = (n, low, high) => Number.isInteger(n) && n >= low && n <= high;

  // 预先列出所有可选的算式，保证随机数反复相同也能立即出题。
  const pools = new Map();
  for (const level of Object.keys(rules).map(Number)) {
    const bank = [];
    for (let total = level < 13 ? 4 : 11; total <= (level < 13 ? 10 : 20); total++) {
      for (let b = 1; b <= total; b++) {
        const a = total - b;
        if (a > 0) bank.push({a, b, op: '+', answer: total});
        bank.push({a: total, b, op: '−', answer: a});
      }
    }
    pools.set(level, bank.filter(rules[level]));
  }

  function make(level, random = Math.random) {
    if (!pools.has(level)) throw new RangeError('加减法关卡应在 7 至 20 之间');
    const pick = items => items[Math.floor(random() * items.length)];
    const q = pick(pools.get(level));
    const max = level < 13 ? 10 : 20;
    const nearby = offsets => offsets.map(d => q.answer + d).filter(n => inRange(n, 0, max));
    // 一个选项相差 1，另一个考查数数或十位。随机放置正确答案。
    const choices = [pick(nearby([-1, 1])), pick(nearby([-2, 2, -3, 3, -10, 10]))];
    choices.splice(Math.floor(random() * 3), 0, q.answer);
    return {...q, choices};
  }

  function valid(level, q) {
    if (!pools.has(level) || !q || !Array.isArray(q.choices) || q.choices.length !== 3) return false;
    const unique = new Set(q.choices);
    if (unique.size !== 3 || !unique.has(q.answer)) return false;
    for (const n of unique) if (!inRange(n, 0, level < 13 ? 10 : 20)) return false;
    return pools.get(level).some(x =>
      x.a === q.a && x.b === q.b && x.op === q.op && x.answer === q.answer);
  }

  const api = Object.freeze({make, valid});
  if (typeof window !== 'undefined') window.Learning = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
