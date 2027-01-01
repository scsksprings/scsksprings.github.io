(function () {
  'use strict';
  const H = typeof module !== 'undefined' && module.exports
    ? require('./harvest.js') : window.Harvest;
  const plants = H.roster.filter(r => r.type === 'plant');
  const lastLevel = 36;
  const costs = [20, 40];
  const bonuses = [0, 2, 5];
  const within = (n, min, max) => Number.isSafeInteger(n) && n >= min && n <= max;

  function clean(raw) {
    const { seeds, plant, zombie, raidCleared } = H.clean(raw);
    const coins = within(raw?.coins, 0, Number.MAX_SAFE_INTEGER) ? raw.coins : 0;
    const ranks = {};
    for (const item of plants) {
      const rank = raw?.ranks?.[item.id];
      ranks[item.id] = H.owned(item,raw) && within(rank, 1, bonuses.length) ? rank : 1;
    }
    const cleared = within(raw?.cleared, 0, lastLevel) ? raw.cleared : 0;
    const frontier = Math.min(lastLevel, cleared + 1);
    const current = within(raw?.current, 1, frontier) ? raw.current : frontier;
    const cp = raw?.checkpoint;
    const checkpoint = cp && typeof cp === 'object' && !Array.isArray(cp) ? cp : null;
    return { seeds, plant, zombie, raidCleared, coins, ranks, current, cleared, checkpoint };
  }

  function migrate(v11) {
    const { seeds, plant, zombie, level } = H.clean(v11, 6);
    // 旧版从 0 编号，过完第六关回到 0。种子数帮助区分通关与新开局。
    const cleared = v11?.level === 0 && seeds >= 12 ? 6 : level;
    return clean({ seeds, plant, zombie, cleared });
  }

  function rankOf(data, hero) {
    const item = plants.find(p => p.id === hero);
    if (!H.owned(item,data)) return 0;
    return data.ranks[hero];
  }
  function price(data, hero) {
    return costs[rankOf(clean(data), hero) - 1] ?? null;
  }
  function bonus(data, hero) {
    return bonuses[rankOf(clean(data), hero) - 1] ?? 0;
  }
  function upgrade(data, hero) {
    const state = clean(data);
    const cost = price(state, hero);
    if (cost === null || state.coins < cost) return null;
    state.coins -= cost;
    state.ranks[hero]++;
    return state;
  }

  function reward(data, level, hero) {
    const state = clean(data);
    // 0 是亲子挑战或自由练习，不替换地图上正在玩的那道题。
    if (!within(level, 0, Math.min(lastLevel, state.cleared + 1))) {
      return { state, unlocked: null, gain: 0 };
    }
    const gain = Math.min(10 + bonus(state, hero ?? state.plant), Number.MAX_SAFE_INTEGER - state.coins);
    state.coins += gain;
    state.seeds = Math.min(Number.MAX_SAFE_INTEGER - 1, state.seeds + 2);
    const unlocked = H.roster.find(r => r.cost === state.seeds && !H.owned(r,data)) || null;
    if (unlocked) state[unlocked.type] = unlocked.id;
    if (level > 0) {
      state.cleared = Math.max(state.cleared, level);
      state.current = Math.min(lastLevel, state.cleared + 1);
      state.checkpoint = null;
    }
    return { state, unlocked, gain };
  }

  const api = Object.freeze({ clean, migrate, price, bonus, upgrade, reward });
  if (typeof window !== 'undefined') window.Progress = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
