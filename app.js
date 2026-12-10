/* نور الإيمان — لاعب الأذكار (نسخة تجربة) */
(function () {
  'use strict';
  var AUDIO_BASE = './';            // نفس مجلد الصفحة
  var state = { lib: null, tab: 'morning', dateKey: '', queue: [], qi: -1, audio: null };

  function el(id) { return document.getElementById(id); }
  function todayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function slotNow() {
    var d = new Date();
    return Math.floor((d.getHours() * 60 + d.getMinutes()) / 30);
  }

  var TABS = [
    { key: 'morning', label: 'الصباح' },
    { key: 'evening', label: 'المساء' },
    { key: 'prayer', label: 'بعد الصلاة' },
    { key: 'today', label: 'أذكار النهارده' }
  ];

  function itemsFor(tab) {
    if (tab === 'today') {
      var sec = state.lib.sections.pool;
      var k = sec.perDay || 6;
      return NoorRotation.dailyPool(sec.items, state.dateKey, k);
    }
    return state.lib.sections[tab].items;
  }

  function render() {
    var tabs = el('tabs'); tabs.innerHTML = '';
    TABS.forEach(function (t) {
      var b = document.createElement('button');
      b.textContent = t.label;
      if (t.key === state.tab) b.className = 'active';
      b.onclick = function () { state.tab = t.key; render(); };
      tabs.appendChild(b);
    });

    var list = el('list'); list.innerHTML = '';
    var items = itemsFor(state.tab);

    if (state.tab === 'today') {
      var bar = document.createElement('div'); bar.className = 'daybar';
      var pb = document.createElement('button');
      pb.textContent = 'اسمع أذكار النهارده كلها (' + items.length + ')';
      pb.onclick = function () { playQueue(items, 0); };
      bar.appendChild(pb); list.appendChild(bar);
    }

    items.forEach(function (it, i) {
      var d = document.createElement('div');
      d.className = 'item'; d.dataset.file = it.file;
      var p = document.createElement('p'); p.className = 'text'; p.textContent = it.text;
      var meta = document.createElement('div'); meta.className = 'meta';
      if (it.count > 1) {
        var b = document.createElement('span'); b.className = 'badge';
        b.textContent = 'تُقال ' + it.count + ' مرة'; meta.appendChild(b);
      }
      if (it.kind === 'narration') {
        var b2 = document.createElement('span'); b2.className = 'badge';
        b2.textContent = 'من فضائل الذكر'; meta.appendChild(b2);
      }
      var pb2 = document.createElement('button'); pb2.className = 'play';
      pb2.textContent = '▶ اسمع'; pb2.dataset.state = 'idle';
      pb2.onclick = function () { playQueue(items, i); };
      meta.appendChild(pb2);
      d.appendChild(p); d.appendChild(meta);
      if (it.ref) {
        var r = document.createElement('div'); r.className = 'ref'; r.textContent = it.ref;
        d.appendChild(r);
      }
      list.appendChild(d);
    });

    el('note').textContent = state.tab === 'today'
      ? 'دي أذكار النهارده — بتتغير كل يوم لوحدها'
      : '';
  }

  function markPlaying(file, on) {
    var nodes = document.querySelectorAll('.item');
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      var isIt = n.dataset.file === file;
      n.classList.toggle('playing', !!on && isIt);
      var b = n.querySelector('.play');
      if (b) b.dataset.state = (!!on && isIt) ? 'playing' : 'idle';
      if (b) b.textContent = (!!on && isIt) ? '❚❚ شغّال' : '▶ اسمع';
    }
  }

  function playQueue(items, from) {
    state.queue = items.slice(); state.qi = from;
    playNext();
  }

  function playNext() {
    if (state.qi >= state.queue.length) { stop(); return; }
    var it = state.queue[state.qi];
    var a = state.audio || (state.audio = new Audio());
    a.src = AUDIO_BASE + it.file;
    a.onended = function () { state.qi++; playNext(); };
    a.onerror = function () {
      el('note').textContent = 'مش لاقي الملف: ' + it.file;
      state.qi++; playNext();
    };
    markPlaying(it.file, true);
    el('player').classList.add('on');
    el('now').textContent = it.text.slice(0, 60) + (it.text.length > 60 ? '…' : '');
    a.play().catch(function () {
      el('note').textContent = 'المتصفح منع التشغيل التلقائي — اضغط ▶ اسمع';
    });
  }

  function stop() {
    if (state.audio) { state.audio.pause(); state.audio.onended = null; }
    markPlaying('', false);
    el('player').classList.remove('on');
  }
  el('stop').onclick = stop;

  fetch('azkar.json', { cache: 'no-cache' })
    .then(function (r) { return r.json(); })
    .then(function (lib) {
      state.lib = lib;
      state.dateKey = todayKey();
      el('sub').textContent = 'تجربة الصوت والترتيب اليومي · ' + state.dateKey;
      render();
    })
    .catch(function (e) {
      el('note').textContent = 'مش لاقي بيانات الأذكار: ' + e.message;
    });
})();
