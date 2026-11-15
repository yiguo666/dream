/* =====================================================================
   花田页 · 独有逻辑（从 charge.html 内联脚本原样抽出）
   ---------------------------------------------------------------------
   ★ 只有这一页有「滚动名单 + 搜索 + 档位图例」，跟其它页不重复，
     所以不塞进 site.js，也不重写 —— 只把写死的界面文案改读 content.js。
   ★ 数据唯一出处仍是 CMS 导出的 data/patrons.json 与 data/groups.json。
     档位价格 / 配色属于页面样式，放在 content.js 的 charge.tiers。
   ★ 不引 assets/*.js：那套字段名（people / n / t）跟 CMS 契约
     （patrons / name / tier）是两套，这里只做一次映射。
   ===================================================================== */
(function () {
  'use strict';

  var S = (typeof PVZ_SITE !== 'undefined') ? PVZ_SITE : null;
  if (!S) return;
  var T = S.charge;
  var hint = document.getElementById('hint');
  var TIERS = T.tiers;

  function boot(D, GRP) {
    var UPDATED = new Date(D.updated);
    var DAY = 86400000;
    function daysBetween(a, b) { return Math.floor((b - a) / DAY); }
    function rgba(hex, a) {
      var h = hex.replace('#', '');
      if (h.length === 3) h = h.split('').map(function (x) { return x + x; }).join('');
      var r = parseInt(h.substr(0, 2), 16),
          g = parseInt(h.substr(2, 2), 16),
          b = parseInt(h.substr(4, 2), 16);
      return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
    }

    var tierMap = {};
    D.tiers.forEach(function (t) { tierMap[t.key] = t; });

    /* 花田收录规则（少主定）：月卡仅非活动优惠期才有待遇，活动月卡也不记录；
       季卡/年卡正常。p.promo 表示该次充能发生在活动优惠期。
       活动赠送的临时体验券不写进 patrons.json，到不了这一步。 */
    var TIER_ORDER = { month: 2, season: 3, year: 4 };
    function onWall(p) {
      var t = tierMap[p.t];
      if (!t) return false;
      if (!TIER_ORDER[p.t]) return false;
      if (p.promo) return false;
      return true;
    }

    /* 按名字聚合成「一株花」：数据里每期一条记录，花田里一株花就是一个人。
       先逐条过 onWall 再聚合 —— 不该上墙的那一次不能把人整株拉上去。 */
    var byName = {}, eligible = [];
    D.people.forEach(function (p) {
      p.period = p.period | 0;
      p.isNew = daysBetween(new Date(p.first), UPDATED) <= 30;
      if (!onWall(p)) return;

      var k = (p.n || '').toLowerCase();
      var g = byName[k];
      if (!g) {
        g = byName[k] = { n: p.n, first: p.first, times: 0, periods: [], last: null, isNew: false };
        eligible.push(g);
      }
      g.times++;
      if (g.periods.indexOf(p.period) < 0) g.periods.push(p.period);
      if (p.first && (!g.first || p.first < g.first)) g.first = p.first;
      if (p.isNew) g.isNew = true;
      /* 最近一期决定显示哪一档：升级成年卡之后就该显示年卡 */
      if (!g.last || p.period > g.last.period ||
          (p.period === g.last.period && String(p.first) > String(g.last.first))) g.last = p;
    });
    eligible.forEach(function (g) {
      g.t = g.last ? g.last.t : 'month';
      g.period = g.periods.reduce(function (a, b) { return Math.max(a, b); }, 0);
      g.periodLabel = g.period > 0 ? (T.periodPrefix + g.period + T.periodSuffix) : '';
    });

    var maxPeriod = D.people.reduce(function (a, p) { return Math.max(a, p.period | 0); }, 0);
    document.getElementById('meta').textContent =
      (maxPeriod > 0 ? T.metaPrefix + maxPeriod + T.metaMid : '') +
      T.metaUpdated + (D.updated || '') + T.metaTail;
    document.getElementById('wallKicker').textContent = T.kickerPrefix + (D.updated || '');

    /* 群号只有一个来源：data/groups.json。没有这份文件时页面不硬编号码。 */
    (function () {
      var nums = (GRP && GRP.groups ? GRP.groups : [])
        .map(function (x) { return (x.number || '').trim(); })
        .filter(Boolean);
      var foot = document.getElementById('footHint');
      if (nums.length) {
        foot.innerHTML = T.groupLabel + '<b>' + nums.join(' / ') + '</b>　' + T.groupTip;
        foot.style.cursor = 'pointer';
        foot.title = '点击复制群号';
        foot.addEventListener('click', function () {
          var txt = nums.join(' ');
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(txt).then(function () {
              foot.innerHTML = T.groupCopied + ' <b>' + txt + '</b>　' + T.groupTip2;
            }, function () { foot.innerHTML = T.groupFallback + '<b>' + txt + '</b>'; });
          } else foot.innerHTML = T.groupFallback + '<b>' + txt + '</b>';
        });
      } else foot.textContent = T.noGroup;
    })();

    var SPROUT_SVG =
      '<svg viewBox="0 0 48 48" width="62%" height="62%" aria-hidden="true">' +
        '<path d="M24 44 V22" stroke="#5a8c3a" stroke-width="2.2" stroke-linecap="round" fill="none"/>' +
        '<path d="M24 26 C16 24, 10 18, 12 10 C20 12, 24 18, 24 26 Z" fill="#7CB342"/>' +
        '<path d="M24 22 C32 20, 38 14, 36 6 C28 10, 24 16, 24 22 Z" fill="#9CCC65"/>' +
      '</svg>';

    var track = document.getElementById('track');
    var stage = document.getElementById('stage');
    var wallSection = document.getElementById('wall');

    function makeRow(p) {
      var t = tierMap[p.t] || { color: '#CDD8FF', name: '' };
      var el = document.createElement('div');
      el.className = 'row';
      el.style.setProperty('--c', t.color);
      el.style.setProperty('--g', rgba(t.color, 0.35));
      el.dataset.name = p.n;
      el.innerHTML =
        '<span class="content">' +
          '<span class="ring">' + SPROUT_SVG + '</span>' +
          '<span class="nm">' + p.n + '</span>' +
          (p.periodLabel ? '<span class="period">' + p.periodLabel + '</span>' : '') +
          '<span class="tier">' + T.giftPrefix + t.name + '</span>' +
          (p.times > 1 ? '<span class="times">' + T.timesPrefix + p.times + T.timesSuffix + '</span>' : '') +
          (p.isNew ? '<span class="badge" title="' + T.newSprout + '">🌱</span>' : '') +
        '</span>';
      return el;
    }

    var ROW_H = 64;
    var H = stage.clientHeight;
    var copyH = Math.max(1, eligible.length * ROW_H);

    /* 名单够长才循环滚动。只列两三位时不复制、也不滚 ——
       否则同一批名字在屏幕里叠三四遍，看着像页面出错了。 */
    var scrollable = copyH > H;
    var copies = scrollable ? Math.max(2, Math.ceil((H * 2) / copyH) + 1) : 1;

    var frag = document.createDocumentFragment();
    for (var c = 0; c < copies; c++) {
      eligible.forEach(function (p) { frag.appendChild(makeRow(p)); });
    }
    track.appendChild(frag);

    if (!scrollable) {
      document.getElementById('stageHint').textContent = T.shortList;
      track.classList.add('static');
      track.style.top = Math.max(0, (H - copyH) / 2) + 'px';
    }

    var rows = Array.prototype.slice.call(track.children);
    var offset = 0, speed = 44;
    var hoverPaused = false, searchMode = false, focusedIndex = -1;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var last = performance.now();

    stage.addEventListener('mouseenter', function () { hoverPaused = true; });
    stage.addEventListener('mouseleave', function () { hoverPaused = false; });

    function frame(now) {
      var dt = Math.min(50, now - last);
      last = now;
      if (scrollable && !hoverPaused && !reduce && !searchMode) {
        offset += speed * dt / 1000;
        if (offset >= copyH) offset -= copyH;
      }
      track.style.transform = 'translateY(' + (-offset).toFixed(2) + 'px)';

      if (scrollable && !searchMode) {
        var center = H / 2, best = -1, bestAd = Infinity;
        for (var i = 0; i < rows.length; i++) {
          var rc = i * ROW_H + ROW_H / 2 - offset;
          if (rc < -ROW_H || rc > H + ROW_H) continue;
          var ad = Math.abs(rc - center);
          if (ad < bestAd) { bestAd = ad; best = i; }
        }
        if (best !== focusedIndex) {
          if (focusedIndex >= 0) rows[focusedIndex].classList.remove('focus');
          if (best >= 0) rows[best].classList.add('focus');
          focusedIndex = best;
        }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    window.addEventListener('resize', function () { H = stage.clientHeight; });

    /* 一个搜索框，管这一个名单 */
    var q = document.getElementById('q');
    function exitSearch() {
      searchMode = false;
      rows.forEach(function (el) { el.classList.remove('hit', 'dim'); });
      focusedIndex = -1;
    }
    function applyFilter() {
      var v = q.value.trim();
      if (!v) { exitSearch(); hint.textContent = ''; return; }
      searchMode = true;
      rows.forEach(function (el) { el.classList.remove('focus'); });
      focusedIndex = -1;
      var firstHit = -1, seen = {}, unique = 0;
      rows.forEach(function (el, i) {
        var hit = el.dataset.name.indexOf(v) >= 0;
        el.classList.toggle('hit', hit);
        el.classList.toggle('dim', !hit);
        if (hit) {
          if (firstHit < 0) firstHit = i;
          if (!seen[el.dataset.name]) { seen[el.dataset.name] = 1; unique++; }
        }
      });
      hint.textContent = unique ? (T.found + unique + T.foundUnit) : T.notFound;
      if (firstHit >= 0) {
        offset = firstHit * ROW_H + ROW_H / 2 - H / 2;
        offset = ((offset % copyH) + copyH) % copyH;
        track.style.transform = 'translateY(' + (-offset).toFixed(2) + 'px)';
      }
    }
    function runSearch() {
      if (!q.value.trim()) { q.focus(); return; }
      applyFilter();
      if (typeof wallSection.scrollIntoView !== 'function') return;
      var r = wallSection.getBoundingClientRect();
      if (r.top > window.innerHeight - 90 || r.bottom < 120) {
        wallSection.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      }
    }
    q.addEventListener('input', function () { if (!q.value.trim()) applyFilter(); });
    q.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); runSearch(); }
    });
    document.getElementById('searchBtn').addEventListener('click', runSearch);

    /* 图例 */
    var ll = document.getElementById('legendLine');
    D.tiers.forEach(function (t) {
      if (!eligible.some(function (p) { return p.t === t.key; })) return;
      var it = document.createElement('span'); it.className = 'it';
      var sw = document.createElement('span'); sw.className = 'sw'; sw.style.background = t.color;
      var tx = document.createElement('span');
      tx.textContent = T.giftPrefix + t.name + ' ' + t.price;
      it.appendChild(sw); it.appendChild(tx);
      ll.appendChild(it);
    });
  }

  Promise.all([
    fetch('data/patrons.json?t=' + Date.now(), { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('patrons ' + r.status);
      return r.json();
    }),
    fetch('data/groups.json?t=' + Date.now(), { cache: 'no-cache' }).then(function (r) {
      return r.ok ? r.json() : null;
    }).catch(function () { return null; })
  ]).then(function (res) {
    var raw = res[0] || {};
    boot({
      updated: raw.updated || '',
      tiers: TIERS,
      people: (raw.patrons || []).map(function (p) {
        return { n: p.name, t: p.tier, first: p.first, period: parseInt(p.period, 10) || 0 };
      })
    }, res[1]);
  }).catch(function () {
    hint.textContent = T.noData;
  });
})();
