(function () {
  'use strict';

  const roster = Object.freeze([
    { id: 'cuke', type: 'plant', name: '大嘴瓜', cost: 0, art: 'ready', detail: '啊呜两口，吃得刚刚好！' },
    { id: 'pea', type: 'plant', name: '豌豆射手', cost: 2, art: 'pea-ready', detail: '噗噗！发射小豌豆！' },
    { id: 'ice', type: 'plant', name: '寒冰菇', cost: 6, art: 'ice-ready', detail: '点雪花，让僵尸停下来慢慢数！' },
    { id: 'berry', type: 'plant', name: '草莓泡泡', cost: 8, art: 'berry-ready', detail: '吹个粉泡泡，包住小僵尸！' },
    { id: 'lotus', type: 'plant', name: '莲花仙子', cost: 14, art: 'lotus-ready', detail: '莲光能击破护盾！' },
    { id: 'cactus', type: 'plant', name: '仙人球', cost: 20, art: 'cactus-ready', detail: '飞刺能同时攻击一群僵尸！' },
    { id: 'dragon', type: 'plant', name: '火龙果', cost: 32, art: 'dragon-ready', detail: '火球会弹向下一只僵尸！' },
    { id: 'bamboo', type: 'plant', name: '雷电竹', cost: 48, art: 'bamboo-ready', detail: '闪电能追击两只小僵尸！' },
    { id:'nut', type:'plant', name:'高坚果', cost:10, gate:3, art:'nut-1.png', detail:'坚果盾能挡住眩晕，用盾反击！' },
    { id:'radish', type:'plant', name:'旋风萝卜', cost:18, gate:6, art:'radish-1.png', detail:'卷起旋风，打到队伍两端！' },
    { id:'bell', type:'plant', name:'星铃花', cost:26, gate:9, art:'bell-1.png', detail:'星光优先追击体力最高的僵尸。' },
    { id: 'jelly', type: 'zombie', name: '果冻小队', cost: 0, art: 'blue', detail: '蹦蹦跳跳，排好队等你数！' },
    { id: 'giant', type: 'zombie', name: '巨人僵尸', cost: 4, art: 'giant', detail: '换上一只大个子，也只算一只！' },
    { id: 'star', type: 'zombie', name: '星星僵尸', cost: 12, art: 'star', detail: '换上一只闪亮小星星，也算一只！' },
    { id: 'diver', type: 'zombie', name: '潜水僵尸', cost: 16, art: 'diver', detail: '戴上潜水镜，水里也能看清啦！' },
    { id: 'miner', type: 'zombie', name: '矿工僵尸', cost: 24, art: 'miner', detail: '戴矿工帽的小挖掘家！' },
    { id: 'astro', type: 'zombie', name: '太空僵尸', cost: 30, art: 'astro', detail: '背着小火箭，飞上星空！' },
    { id: 'storm', type: 'zombie', name: '雷云僵尸', cost: 36, art: 'storm', detail: '举起双手，雷声隆隆！' },
    { id: 'flame', type: 'zombie', name: '火焰僵尸', cost: 42, art: 'flame', detail: '小心它手里的火苗！' }
  ].map(Object.freeze));

  function seedCount(n) {
    return Number.isSafeInteger(n) && n >= 0 && n % 2 === 0 ? n : 0;
  }

  const cleared=n=>Number.isInteger(n)&&n>=0&&n<=9?n:0;
  const owned=(item,data)=>!!item && (item.cost<=seedCount(data?.seeds)||
    (!!item.gate && cleared(data?.raidCleared)>=item.gate));
  function clean(data, levelCount=6) {
    const seeds = seedCount(data?.seeds);
    const level = data?.level;
    function choice(type, fallback) {
      return roster.some(r => r.type === type && r.id === data?.[type] && owned(r,data))
        ? data[type] : fallback;
    }
    return {
      seeds,raidCleared:cleared(data?.raidCleared),
      plant: choice('plant', 'cuke'),
      zombie: choice('zombie', 'jelly'),
      level: Number.isInteger(level) && level >= 0 && level < levelCount ? level : 0
    };
  }

  function question(seeds, random = Math.random) {
    const round = seedCount(seeds) / 2;
    // 每三轮都有一次找多、找少和一样多。每组换个顺序，左右位置另抽。
    const kind = (round + Math.floor(round / 3)) % 3;
    if (kind === 2) {
      const count = round === 2 ? 3 : 1 + Math.floor(random() * 5);
      return { left: count, right: count, ask: random() < 0.5 ? 'more' : 'less' };
    }
    // 先用差距明显的两组热身。之后从五个数中不放回抽取两个数。
    let a = round + 1, b = round + 3;
    if (round >= 3) {
      a = 1 + Math.floor(random() * 5);
      b = 1 + Math.floor(random() * 4);
      if (b >= a) b++;
    }
    const [left, right] = random() < 0.5 ? [a, b] : [b, a];
    return { left, right, ask: kind === 0 ? 'more' : 'less' };
  }

  function answer({ left, right, ask }) {
    if (left === right) return 'equal';
    const pickLeft = ask === 'more' ? left > right : left < right;
    return pickLeft ? 'left' : 'right';
  }

  function reward(data, levelCount=6) {
    const state = clean(data,levelCount);
    state.seeds += 2;
    const unlocked = roster.find(r => r.cost === state.seeds && !owned(r,data)) || null;
    if (unlocked) state[unlocked.type] = unlocked.id;
    return { state, unlocked };
  }

  const api = Object.freeze({ roster, owned, clean, question, answer, reward });
  if (typeof window !== 'undefined') window.Harvest = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
