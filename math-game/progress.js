(function () {
  'use strict';
  const H = typeof module !== 'undefined' && module.exports
    ? require('./harvest.js') : window.Harvest;
  const plants = H.roster.filter(r => r.type === 'plant');
  const lastLevel = 54;
  const plotCount = 12;
  const costs = [
    { coins: 20, pods: 0 }, { coins: 40, pods: 0 },
    { coins: 60, pods: 3 }, { coins: 80, pods: 5 }
  ];
  const bonuses = [0, 2, 5, 8, 12];
  const within = (n, min, max) => Number.isSafeInteger(n) && n >= min && n <= max;
  const balance = n => within(n, 0, Number.MAX_SAFE_INTEGER) ? n : 0;

  function garden(saved, plant, owned) {
    // 首次进入把当前植物摆在第一格，以后保留玩家主动空出的地块。
    const layout = Array.isArray(saved) ? saved : [...new Set([plant, ...owned])];
    const placed = new Set();
    return Array.from({ length: plotCount }, (_, i) => {
      const id = layout[i];
      if (!owned.has(id) || placed.has(id)) return null;
      placed.add(id);
      return id;
    });
  }

  function clean(raw) {
    const { seeds, plant, zombie, raidCleared } = H.clean(raw);
    const coins = balance(raw?.coins);
    // 只有首次建基地时赠送 3 颗。花完后存下的 0 也是有效余额。
    const pods = raw?.plots === undefined && raw?.pods === undefined ? 3 : balance(raw?.pods);
    const ranks = {}, owned = new Set();
    for (const item of plants) {
      const rank = raw?.ranks?.[item.id];
      if (H.owned(item, raw)) owned.add(item.id);
      ranks[item.id] = owned.has(item.id) && within(rank, 1, bonuses.length) ? rank : 1;
    }
    const plots = garden(raw?.plots, plant, owned);
    const cleared = within(raw?.cleared, 0, lastLevel) ? raw.cleared : 0;
    const frontier = Math.min(lastLevel, cleared + 1);
    const current = within(raw?.current, 1, frontier) ? raw.current : frontier;
    const cp = raw?.checkpoint;
    const checkpoint = cp && typeof cp === 'object' && !Array.isArray(cp) ? cp : null;
    return { seeds, plant, zombie, raidCleared, coins, pods, ranks, plots, current, cleared, checkpoint };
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
    return costs[rankOf(clean(data), hero) - 1]?.coins ?? null;
  }
  function podCost(data, hero) {
    return costs[rankOf(clean(data), hero) - 1]?.pods ?? null;
  }
  function bonus(data, hero) {
    return bonuses[rankOf(clean(data), hero) - 1] ?? 0;
  }
  function affordable(state, hero) {
    const cost = costs[rankOf(state, hero) - 1];
    return cost && state.coins >= cost.coins && state.pods >= cost.pods ? cost : null;
  }
  function canUpgrade(data, hero) {
    return !!affordable(clean(data), hero);
  }
  function upgrade(data, hero) {
    const state = clean(data);
    const cost = affordable(state, hero);
    if (!cost) return null;
    state.coins -= cost.coins;
    state.pods -= cost.pods;
    state.ranks[hero]++;
    return state;
  }

  function place(data, id, index) {
    if (!within(index, 0, plotCount - 1)) return null;
    const state = clean(data);
    if (id !== null) {
      if (!rankOf(state, id)) return null;
      const from = state.plots.indexOf(id);
      if (from >= 0) state.plots[from] = state.plots[index];
    }
    state.plots[index] = id;
    return state;
  }

  function addPods(data, n) {
    const state = clean(data);
    state.pods += Math.min(balance(n), Number.MAX_SAFE_INTEGER - state.pods);
    return state;
  }

  function reward(data, level, hero) {
    const state = clean(data);
    // 0 是亲子挑战或自由练习，不替换地图上正在玩的那道题。
    if (!within(level, 0, Math.min(lastLevel, state.cleared + 1))) {
      return { state, unlocked: null, gain: 0, pods: 0 };
    }
    const rank = rankOf(state, hero ?? state.plant);
    const gain = Math.min(10 + (bonuses[rank - 1] ?? 0), Number.MAX_SAFE_INTEGER - state.coins);
    const pods = Math.min(level > 0 && level % 6 === 0 ? 3 : 1, Number.MAX_SAFE_INTEGER - state.pods);
    state.coins += gain;
    state.pods += pods;
    state.seeds = Math.min(Number.MAX_SAFE_INTEGER - 1, state.seeds + 2);
    const unlocked = H.roster.find(r => r.cost === state.seeds && !H.owned(r,data)) || null;
    if (unlocked) state[unlocked.type] = unlocked.id;
    if (level > 0) {
      // 最高通关数只决定地图解锁范围。重玩旧关也从刚打完的关卡往下走。
      state.cleared = Math.max(state.cleared, level);
      state.current = Math.min(lastLevel, level + 1);
      state.checkpoint = null;
    }
    return { state, unlocked, gain, pods };
  }

  const api = Object.freeze({ lastLevel, clean, migrate, price, podCost, bonus, canUpgrade, upgrade, place, addPods, reward });
  if (typeof window !== 'undefined') window.Progress = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
