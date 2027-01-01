(function () {
  'use strict';

  // 每局先补到 10，再独立填空。中间两步共用一组数，最后换一题练习。
  const equation = (a, b, blank = 'b') => ({
    a, b, total: a + b, blank, answer: blank === 'b' ? b : a + b
  });
  const tens = [], small = [], split = [], last = [];
  for (let a = 1; a <= 12; a++) {
    for (let b = 1; b <= 9; b++) {
      const sum = a + b;
      if (sum === 10 && a >= 5) tens.push(equation(a,b));
      if (sum >= 5 && sum < 10) small.push(equation(a,b));
      if (a >= 6 && a < 10 && b >= 3 && sum > 10) {
        split.push({...equation(a,10-a), from:a, extra:b});
      }
      if (a >= 6 && a !== 10 && b >= 2 && sum > 10 && sum <= 20) last.push(equation(a,b));
    }
  }

  // 同局不重复答案，也不把刚拆过的两数交换顺序再考一次。
  function pool(step, questions) {
    if (step === 3) {
      const {from, extra, b} = questions[2];
      return [{...equation(10,extra-b,'total'), from, extra}];
    }
    const bank = [tens, small, split, null, last][step];
    return bank.filter(q =>
      !questions.slice(0,step).some(prev => prev.answer === q.answer) &&
      (step !== 4 || q.total !== questions[3].total)
    );
  }

  // 从给出的物品中拿一部分时，三个选项都要实际拿得到。
  function options(q) {
    const low = q.blank === 'total' ? 10 : 1;
    const high = q.blank === 'total' ? 20 : q.extra ?? Math.min(9,q.total-1);
    const result = [];
    for (let n = Math.max(low,q.answer-3); n <= Math.min(high,q.answer+3); n++) {
      if (n !== q.answer) result.push(n);
    }
    return result;
  }

  function make(random = Math.random) {
    const index = size => Math.min(size-1, Math.max(0, Math.floor(random()*size) || 0));
    const questions = [];
    for (let step = 0; step < 5; step++) {
      const bank = pool(step,questions);
      const q = bank[index(bank.length)];
      const wrong = options(q);
      const choices = wrong.splice(index(wrong.length),1);
      choices.push(wrong[index(wrong.length)]);
      choices.splice(index(3),0,q.answer);
      questions.push({...q, choices});
    }
    return questions;
  }

  function valid(questions) {
    if (!Array.isArray(questions) || questions.length !== 5) return false;
    for (let step = 0; step < 5; step++) {
      const q = questions[step];
      if (!q || typeof q !== 'object' || Array.isArray(q)) return false;
      const match = pool(step,questions).some(item =>
        Object.keys(q).length === Object.keys(item).length + 1 &&
        Object.keys(item).every(k => Object.hasOwn(q,k) && q[k] === item[k]));
      if (!match || !Object.hasOwn(q,'choices') || !Array.isArray(q.choices) ||
          q.choices.length !== 3 || new Set(q.choices).size !== 3 ||
          !q.choices.includes(q.answer)) return false;
      const wrong = options(q);
      for (const n of q.choices) if (n !== q.answer && !wrong.includes(n)) return false;
    }
    return true;
  }

  const api = Object.freeze({make, valid});
  if (typeof window !== 'undefined') window.FlightMath = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
