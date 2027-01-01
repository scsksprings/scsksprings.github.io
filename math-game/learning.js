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

  // 每关依次列出运算组合、选题条件和第一步的提示。首领战按组合顺序轮换。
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
    // 天空岛：第一步到 10，再找出能合成 10 的一对数，最后凑满两排。
    [37, ['+−', q => q.mid === 10, '想想还差几颗满十']],
    [38, ['−+', q => q.mid === 10, '先减掉个位上的数']],
    [39, ['++', q => q.a < 10 && q.b + q.c === 10, '先加第一把豆子']],
    [40, ['−−', q => q.a > 10 && q.b + q.c === 10, '先拿走第一把豆子']],
    [41, ['++', q => q.a < 10 && q.answer === 20, '两排豆子快满啦']],
    [42, ['+− −+ ++ −−', q => q.op !== q.op2 ? q.mid === 10 : q.answer === (q.op === '+' ? 20 : 10), '找一找整十数']],
    // 珊瑚湾：借 10 算 9，然后看加、减的数量相抵后还差多少。
    [43, ['+−', q => q.a >= 2 && q.a < 10 && q.b === 9, '加十再少一颗']],
    [44, ['−+', q => q.a >= 10 && q.a <= 18 && q.b === 9, '减十再添一颗']],
    [45, ['+− −+', q => q.b === q.c, '记住最开始的数']],
    [46, ['+− −+', q => Math.abs(q.b - q.c) === 1, '先算亮起来的部分']],
    [47, ['+− −+', q => inRange(Math.abs(q.b - q.c), 2, 3) && crossesTen(q.a, q.mid), '先想办法凑到十']],
    [48, ['+− −+', q => q.b >= 3 && q.c >= 3 && Math.abs(q.b - q.c) <= 3, '比一比加和减']],
    // 极光城：先连加、连减，再练两种混合顺序，最后把四种组合放在一起。
    [49, ['++', q => Math.abs(q.mid - 10) === 1 && q.c >= 3, '先算到十附近']],
    [50, ['−−', q => Math.abs(q.mid - 10) === 1 && q.c >= 3, '先减到十附近']],
    [51, ['+−', q => q.a < 10 && q.mid > 10 && q.answer < 10, '先添豆子再拿走']],
    [52, ['−+', q => q.a > 10 && q.mid < 10 && q.answer > 10, '先拿走再添豆子']],
    [53, ['++ −− +− −+', q => q.b >= 3 && q.c >= 3 && q.mid !== 10, '看清两步的符号']],
    [54, ['++ −− +− −+', q => q.op === q.op2
      ? crossesTen(q.a, q.answer) && q.mid !== 10 && Math.max(q.a, q.answer) >= 14
      : crossesTen(q.a, q.mid) && crossesTen(q.mid, q.answer), '一步一步跨过十']],
    [103, ['++', () => true]],
    [104, ['−−', () => true]],
    [105, ['+− −+', () => true]]
  ]);
  // 孩子已经完成左边的算式后，再提示两次变化之间的关系。
  const hints = {
    39:'两次一共加了十',40:'两次一共减了十',
    45:'加减一样多，会回到几？',46:'比开头多一还是少一？',47:'加的多还是减的多？'
  };
  const lesson = (level,second=false) => second ? hints[level] || '' : chainRules.get(level)?.[2] || '';
  const crossesTen = (a, b) => (a < 10 && b > 10) || (a > 10 && b < 10);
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
              // 仅珊瑚湾的抵消练习和对应的首领战包含 +n−n、−n+n。
              if (op !== op2 && b === c && level !== 45 && level !== 48) continue;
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

  const api = Object.freeze({make, valid, chainBank, withChoices, lesson});
  if (typeof window !== 'undefined') window.Learning = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
