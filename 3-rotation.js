/* نور الإيمان — محرك الاختيار اليومي للأذكار
   نفس الخوارزمية بالحرف في نسخة الجافا (Rotation.java) عشان الموقع والتطبيق يختاروا نفس الذكر */
(function (root) {
  'use strict';

  function mulberry32(state) {
    return function () {
      state = (state + 0x6D2B79F5) | 0;
      var t = state;
      t = Math.imul(t ^ (t >>> 15), 1 | t);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function daySeed(dateKey) {
    // 'YYYY-MM-DD' -> 20261210
    return parseInt(String(dateKey).replace(/-/g, ''), 10) || 0;
  }

  function shuffled(items, seed) {
    var a = items.slice();
    var rnd = mulberry32((seed ^ 0x9E3779B9) | 0);
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function dailyPool(pool, dateKey, k) {
    return shuffled(pool, daySeed(dateKey)).slice(0, Math.min(k, pool.length));
  }

  // items: القائمة الكاملة للقسم. slotIndex: رقم الفتحة في اليوم (٠، ١، ٢ ...)
  function pick(section, dateKey, slotIndex, count) {
    var items = section.items || [];
    if (!items.length) return [];
    var list = section.tier === 'pool'
      ? dailyPool(items, dateKey, section.perDay || 6)
      : items;
    var out = [];
    for (var i = 0; i < count; i++) {
      out.push(list[((slotIndex * count) + i) % list.length]);
    }
    return out;
  }

  root.NoorRotation = {
    mulberry32: mulberry32,
    daySeed: daySeed,
    dailyPool: dailyPool,
    pick: pick
  };
})(typeof window !== 'undefined' ? window : this);
