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
    101: q => q.op === '+',
    102: q => q.op === '−'
  };

  const inRange = (n, low, high) => Number.isInteger(n) && n >= low && n <= high;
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

  // 先在 10 以内练两步，再以 10 为桥，最后练跨十和交换运算顺序。
  const chainRules = new Map([
    [19, ['++', q => q.answer <= 10]],
    [20, ['++', q => q.mid === 10]],
    [21, ['++', q => q.a >= 10]],
    [22, ['++', q => q.mid < 10 && q.answer > 10]],
    [23, ['++', q => q.a < 10 && q.mid > 10]],
    [24, ['++', q => q.a <= 10 && q.answer >= 12]],
    [25, ['−−', q => q.a <= 10]],
    [26, ['−−', q => q.mid === 10]],
    [27, ['−−', q => q.answer >= 10]],
    [28, ['−−', q => q.mid > 10 && q.answer < 10]],
    [29, ['−−', q => q.a > 10 && q.mid < 10]],
    [30, ['−−', q => q.a >= 12 && q.answer < 10]],
    [31, ['+−', q => q.mid <= 10]],
    [32, ['−+', q => q.a <= 10 && q.answer <= 10]],
    [33, ['+−', q => q.a >= 10 && q.answer >= 10]],
    [34, ['−+', q => q.mid >= 10]],
    [35, ['+− −+', q => q.op === '+' ? q.a < 10 && q.mid > 10 : q.a > 10 && q.mid < 10]],
    [36, ['+− −+', q => q.op === '+' ? q.mid > 10 && q.answer < 10 : q.mid < 10 && q.answer > 10]],
    [103, ['++', () => true]],
    [104, ['−−', () => true]],
    [105, ['+− −+', () => true]]
  ]);
  const step = (a, op, b) => op === '+' ? a+b : a-b;
  const maxFor = level => level < 13 || [19,25,31,32].includes(level) ? 10 : 20;

  // 只在进入关卡时建立题库。每一步加减一位正数，允许结果是 0。
  function chainBank(level) {
    if (!chainRules.has(level)) throw new RangeError('此关没有两步算式');
    if (!pools.has(level)) {
      const [patterns, accept] = chainRules.get(level);
      const bank = [];
      for (const [op, op2] of patterns.split(' ')) {
        for (let a=1; a<=20; a++) {
          for (let b=1; b<=9; b++) {
            const mid = step(a, op, b);
            if (!inRange(mid, 0, 20)) continue;
            for (let c=1; c<=9; c++) {
              if (op !== op2 && b === c) continue;
              const answer = step(mid, op2, c);
              if (!inRange(answer, 0, 20)) continue;
              const q = {a, op, b, mid, op2, c, answer};
              if (accept(q)) bank.push(Object.freeze(q));
            }
          }
        }
      }
      pools.set(level, Object.freeze(bank));
    }
    return pools.get(level);
  }

  function pick(list, random) {
    const index = Math.floor(random() * list.length) || 0;
    return list[Math.max(0, Math.min(list.length-1, index))];
  }

  function withChoices(level, q, random = Math.random) {
    const choicesFor = answer => {
      const nearby = offsets => offsets.map(d => answer + d).filter(n => inRange(n, 0, maxFor(level)));
      // 一个选项相差 1，另一个考查数数或十位。随机放置正确答案。
      const choices = [pick(nearby([-1, 1]), random), pick(nearby([-2, 2, -3, 3, -10, 10]), random)];
      choices.splice(pick([0,1,2], random), 0, answer);
      return choices;
    };
    const result = {...q, choices:choicesFor(q.answer)};
    if (chainRules.has(level)) result.midChoices = choicesFor(q.mid);
    return result;
  }

  function make(level, random = Math.random) {
    const bank = chainRules.has(level) ? chainBank(level) : pools.get(level);
    if (!bank) throw new RangeError('未知的加减法关卡');
    return withChoices(level, pick(bank, random), random);
  }

  function valid(level, q) {
    if (!q || typeof q !== 'object' || Array.isArray(q)) return false;
    const ok = (choices, answer) => Array.isArray(choices) && choices.length === 3 &&
      new Set(choices).size === 3 && choices.includes(answer) &&
      [...choices].every(n => inRange(n, 0, maxFor(level)));
    if (!ok(q.choices, q.answer)) return false;
    const chain = chainRules.has(level);
    if (chain) {
      if (!ok(q.midChoices, q.mid)) return false;
    } else if ('op2' in q || 'c' in q || 'mid' in q || 'midChoices' in q) return false;
    const bank = chain ? chainBank(level) : pools.get(level);
    return !!bank && bank.some(x => x.a === q.a && x.b === q.b && x.op === q.op &&
      x.answer === q.answer && (!chain || x.mid === q.mid && x.c === q.c && x.op2 === q.op2));
  }

  const api = Object.freeze({make, valid, chainBank, withChoices});
  if (typeof window !== 'undefined') window.Learning = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
