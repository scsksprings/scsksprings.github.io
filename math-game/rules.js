(function () {
  'use strict';

  const maxBite = 5;

  function check(value, low, high, name) {
    if (!Number.isInteger(value) || value < low || value > high) {
      throw new RangeError(name + ' must be an integer from ' + low + ' to ' + high);
    }
  }

  // Leave at least one zombie and at most a full bite for the second turn.
  function firstRange(total) {
    check(total, 2, 2 * maxBite, 'total');
    return [Math.max(1, total - maxBite), Math.min(maxBite, total - 1)];
  }

  function judge(total, first, n) {
    let [low, high] = firstRange(total);
    check(n, 1, maxBite, 'n');
    if (first !== null) {
      check(first, low, high, 'first');
      low = high = total - first;
    }
    if (n < low) return { kind: 'more', delta: low - n };
    if (n > high) return { kind: 'less', delta: n - high };
    return { kind: first === null ? 'first' : 'win', delta: 0 };
  }

  function pairs(total) {
    const [low, high] = firstRange(total);
    const solutions = [];
    for (let n = low; n <= high; n++) solutions.push([n, total - n]);
    return solutions;
  }

  const api = Object.freeze({ judge, pairs });
  if (typeof window !== 'undefined') window.GardenRules = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
