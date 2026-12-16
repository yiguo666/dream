/* =====================================================================
   Dream 产品门户 · 行为真身
   ---------------------------------------------------------------------
   ★ 数据出处（一个都不新增、一个都不改）：
       版本 / 体积 / 平台 / 下载地址 / 详情图集 / 更新说明 → softwares.js
       套餐价格 / 权益 / 下单链接 / 下单步骤           → promo.json
       页面文案                                     → portal-content.js
     file:// 下 fetch 本地 json 会被 CORS 拦，promo 有中性兜底。
   ★ 门牌只声明 data-page：home / gamebox / dreamhelper / promo。
   ===================================================================== */
(function () {
  'use strict';

  var S = (typeof PORTAL_SITE !== 'undefined') ? PORTAL_SITE : null;
  var app = document.getElementById('pt-app');
  if (!S || !app) return;

  var page = document.body.getAttribute('data-page') || 'home';
  /* 嵌入模式：内容作为 index 的第 2 页渲染，顶栏与页脚沿用 index 的旧版外壳，
     这里只产出正文，不重复渲染 pz-nav / pz-footer。 */
  var EMBED = document.body.hasAttribute('data-portal-embed');
  var C = S.common;
  var D = C.download;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  /* 卡面摘要：跳过「更新说明：」这类纯标签行，取第一句真正的内容 */
  function leadText(s) {
    var lines = String(s || '').split(/\r?\n/);
    for (var i = 0; i < lines.length; i++) {
      var t = lines[i].trim().replace(/^[\u2713\u25cf\u00b7\-\s]+/, '');
      if (t.length < 4) continue;
      if (/^(更新说明|更新|新增|修复|优化)[:：]?$/.test(t)) continue;
      return t;
    }
    return '';
  }
  /* 长句截断：优先在逗号 / 句号 / 分号处断开，实在没有标点才硬切，
     免得出现「…程序会自…」这种断在词中间的结果 */
  function clipText(s, n) {
    s = String(s || '').trim();
    if (s.length <= n) return s;
    var head = s.slice(0, n);
    var cut = Math.max(head.lastIndexOf('，'), head.lastIndexOf('。'),
                       head.lastIndexOf('；'), head.lastIndexOf('、'));
    if (cut > n * 0.5) head = head.slice(0, cut);
    return head.replace(/[，,。、；;]$/, '') + '…';
  }
  /* 卡片封面：优先用详情里的第一张实拍，没有再退回方 logo。
     文件名里有 ] } $ 这类字符，交给 encodeURI 处理，别让浏览器当成路径分隔。 */
  function coverOf(p) {
    var shots = String(p.detailImages || '').split(',')
      .map(function (s) { return s.trim(); }).filter(Boolean);
    var src = shots[0] || String(p.mainImage || '').trim();
    return src ? encodeURI(src) : '';
  }
  /* 卡片摘要：要的是「简介」，不是「更新日志」。
     description 常是「更新说明 + 1. 2. 3. 条目 + 空行 + 真简介」，
     直接取首行会拿到「1.新增扭蛋机功能…」，所以编号条目和与产品名重复的行都要跳过。 */
  function shortDesc(p) {
    var lines = String(p.description || '').split(/\r?\n/);
    var nm = String(p.name || '').replace(/\s/g, '');
    for (var i = 0; i < lines.length; i++) {
      var t = lines[i].trim().replace(/^[\u2713\u25cf\u00b7\-\s]+/, '');
      if (t.length < 6) continue;
      if (/^(更新说明|更新|新增|修复|优化|版本)[:：]?$/.test(t)) continue;
      if (/^\d+\s*[.、)）]/.test(t)) continue;
      if (nm && t.replace(/\s/g, '') === nm) continue;
      return t;
    }
    return '';
  }
  function productList() {
    return (typeof ALL_SOFTWARES !== 'undefined' && ALL_SOFTWARES && ALL_SOFTWARES.products) || [];
  }
  /* 在册 ≠ 在售：softwares.js 里带 offline:true 的条目是「暂时下架」——
     数据一条不删（CMS 还能照常管、随时改回 false 就上架），只是不再出现在任何列表里。
     ★ 只给列表用；byId / 版本号读取仍走 productList()，
       免得下架产品的旧书签、外链一打开就整页空掉。 */
  function visibleList() {
    return productList().filter(function (p) { return p && !p.offline; });
  }
  function byId(pid) {
    var list = productList();
    for (var i = 0; i < list.length; i++) if (list[i].id === pid) return list[i];
    return null;
  }
  /* 左手边那行「v1.0 · 超多网页小游戏」：
     版本号一律实时读工具矩阵（softwares.js 里同 pid 的 version），
     所以工具矩阵改了版本，首页这里立刻跟着变，不用再来改文案。
     文案里如果自己带了版本前缀（老数据），先剥掉，免得写出「v1.6.7 · v1.0 · ...」。 */
  function liveOf(card) {
    var txt = String((card && card.live) || '').replace(/^\s*v?\d+(?:\.\d+)*\s*[·・]\s*/i, '').trim();
    var p = card && card.pid ? byId(card.pid) : null;
    var v = (p && p.version) ? String(p.version).replace(/^v/i, '').trim() : '';
    if (!v) return txt;
    return 'v' + v + (txt ? ' · ' + txt : '');
  }
  function envOf(p) {
    var s = String((p && p.environment) || '').trim();
    if (!s) return '';
    var parts = s.split('|').map(function (x) { return x.trim(); }).filter(Boolean);
    if (parts.length > 2) {
      var a = /^(Win\s*)(\d+)$/i.exec(parts[0]);
      var b = /^(Win\s*)(\d+)$/i.exec(parts[parts.length - 1]);
      if (a && b && a[1] === b[1]) return a[1] + a[2] + ' – ' + b[2];
    }
    return parts.join(' / ');
  }
  function $(id) { return document.getElementById(id); }

  function fetchJson(url) {
    return fetch(url + '?t=' + Date.now(), { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }

  /* 跨页跳转默认开新标签，主页标签始终留着；但「回首页」类的链接必须就地返回——
     brand logo / 面包屑首页 / hero 的「返回首页」都指向 index.html，开新窗口等于让用户手里
     攥着两个主页，所以 index.html（含 #锚点）一律不加 target。 */
  function pageAttrs(href) {
    href = String(href || '').trim();
    if (!href || /^(#|mailto:|tel:)/i.test(href)) return '';
    if (/^(\.\/|\/)?index\.html(#.*)?$/i.test(href)) return '';
    if (/^(\.\/|\/)?$/.test(href)) return '';
    return ' target="_blank" rel="noopener noreferrer"';
  }

  /* ---------------- 外壳 ----------------
     PVZ 式顶栏：左 logo + 产品名，右侧页内导航；不堆面包屑、不堆碎标签、不带昼夜开关。
     传 links 就走这套精简布局；不传则回退旧面包屑（嵌入首页产品区时用）。 */
  function navHtml(brand, crumb, links) {
    var brandHtml =
      '<a class="pz-nav__brand' + (brand.word ? ' pz-nav__brand--word' : '') + '" href="' + esc(brand.href || 'index.html') + '"' + pageAttrs(brand.href) + '>' +
        '<img class="pz-nav__logo" src="' + esc(brand.icon) + '" alt="">' +
        esc(brand.name) + (brand.small ? '<small>' + esc(brand.small) + '</small>' : '') +
      '</a>';
    if (links && links.length) {
      return '<nav class="pz-nav">' + brandHtml +
        '<div class="pz-nav__links">' + links.map(function (n) {
          return '<a href="#' + esc(n.id) + '">' + esc(n.label) + '</a>';
        }).join('') + '</div></nav>';
    }
    var items = (crumb || []).map(function (c, i, arr) {
      var last = i === arr.length - 1;
      return last
        ? '<span class="pz-crumb__cur">' + esc(c.label) + '</span>'
        : '<a href="' + esc(c.href || 'index.html') + '"' + pageAttrs(c.href) + '>' + esc(c.label) + '</a>';
    }).join('<span class="pz-crumb__sep">/</span>');
    return '<nav class="pz-nav">' +
      '<div class="pz-nav__left">' + brandHtml + '<div class="pz-crumb">' + items + '</div></div></nav>';
  }

  function footerHtml(cfg, friends) {
    var cr = cfg.copyright || C.copyRight;
    var links = (C.footLinks || []).map(function (l) {
      return '<a href="' + esc(l.href) + '">' + esc(l.label) + '</a>';
    }).join('');
    var friendsHtml = (friends || []).filter(function (f) {
      return f.siteName && f.jumpUrl && f.jumpUrl.trim() !== '' && f.jumpUrl !== 'http://';
    }).map(function (f) {
      var href = /^https?:\/\//.test(f.jumpUrl) ? f.jumpUrl : 'https://' + f.jumpUrl;
      return '<a href="' + esc(href) + '" target="_blank" rel="noopener noreferrer">' + esc(f.siteName) + '</a>';
    }).join('');
    return '<footer class="pz-footer">' +
      '<p class="pz-footer__group">' + (cfg.footGroup || '') + '</p>' +
      '<div class="pz-friends"><span class="pz-friends__label">' + C.friendLabel + '</span>' + friendsHtml + '</div>' +
      '<p class="pz-footer__cr">' + cr + '</p>' +
      '<div class="pz-footer__links">' + links + '</div></footer>';
  }

  function totopHtml() {
    return '<button class="pz-totop" id="toTop" type="button" title="' + C.toTop +
      '" aria-label="' + C.toTop + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button>';
  }

  function disclaimerHtml(kind) {
    var legal = C.legal[kind] || C.legal.free;
    return '<div class="pz-modal" id="disclaimerModal"><div class="pz-modal__box">' +
      '<button class="pz-modal__close" id="modalCloseBtn" type="button" aria-label="关闭">✕</button>' +
      '<h2>📄 免责声明</h2>' +
      '<div class="pz-modal__sub">' + legal.intro + '</div>' +
      legal.clauses.map(function (c) { return '<div class="pz-modal__clause">' + c + '</div>'; }).join('') +
      '<div class="pz-modal__contact">' + legal.contact + '</div>' +
      '</div></div>';
  }

  /* ---------------- 首页 ---------------- */
  function homeHtml() {
    var H = S.home;
    var slides = H.products.map(function (p, i) {
      return '<a class="pz-prow pt-slide' + (i === 0 ? ' is-active' : '') + '" data-tone="' + p.theme +
        '" data-pid="' + p.pid + '" href="' + esc(p.href) + '"' + pageAttrs(p.href) + '>' +
        '<span class="pz-prow__thumb"><img src="' + esc(p.icon) + '" alt="' + esc(p.alt) + '" onerror="this.parentNode.style.visibility=\'hidden\'"></span>' +
        '<span class="pz-prow__body">' +
          '<span class="pz-prow__name">' + esc(p.name) + '</span>' +
          '<span class="pz-prow__cat">' + esc(p.cat) + '</span>' +
          '<p class="pz-prow__desc">' + esc(p.desc) + '</p>' +
          '<span class="pz-prow__live"><span class="pz-prow__tag">' + esc(p.tag) + '</span>' +
            '<span class="live-txt">' + esc(liveOf(p)) + '</span></span>' +
        '</span>' +
        '<span class="pz-prow__rail">' +
          '<span class="pz-rail"><i>' + H.railLabels.version + '</i><b data-field="version">—</b></span>' +
          '<span class="pz-rail"><i>' + H.railLabels.size + '</i><b data-field="size">—</b></span>' +
          '<span class="pz-rail"><i>' + H.railLabels.env + '</i><b data-field="env">' + H.railLabels.defaultEnv + '</b></span>' +
          '<span class="pz-btn pz-btn--sm pz-prow__btn">' + H.railLabels.btn + '</span>' +
        '</span></a>';
    }).join('');
    var dots = H.products.map(function (p, i) {
      return '<button class="pt-dot' + (i === 0 ? ' is-active' : '') + '" type="button" data-idx="' + i +
        '" aria-label="切换到第 ' + (i + 1) + ' 款"></button>';
    }).join('');
    var carousel = '<section class="pt-carousel" id="featured">' +
      '<div class="pt-carousel__head">' +
        '<h2 class="pt-carousel__title">主推产品 <span class="pt-carousel__sub">FEATURED</span></h2>' +
        '<span class="pt-carousel__count" id="ptCount">01 / 0' + H.products.length + '</span>' +
      '</div>' +
      '<div class="pt-carousel__stage" id="ptStage">' +
        '<div class="pt-carousel__track" id="ptTrack">' + slides + '</div>' +
        '<button class="pt-arrow pt-arrow--prev" id="ptPrev" type="button" aria-label="上一款">‹</button>' +
        '<button class="pt-arrow pt-arrow--next" id="ptNext" type="button" aria-label="下一款">›</button>' +
        '<div class="pt-dots" id="ptDots">' + dots + '</div>' +
      '</div></section>';

    var OFF = H.offers;
    var promoHtml2 = '<section class="pz-sec pz-sec--offers" id="offers">' +
      '<div class="pz-sec__head"><span class="pz-sec__no">01 /</span>' +
        '<h2 class="pz-sec__title">' + esc(OFF.title) + '</h2>' +
        '<a class="pz-sec__more" href="promo.html" target="_blank" rel="noopener noreferrer">' + esc(OFF.btn) + '</a></div>' +
      '<div class="pz-grid promo-grid" data-filter="heijinka,vip5,editor,keeper" data-limit="4"></div>' +
      '</section>';

    var O = H.others;
    var othersHtml = '<section class="pz-sec" id="others">' +
      '<div class="pz-sec__head"><span class="pz-sec__no">02 /</span>' +
        '<h2 class="pz-sec__title">' + esc(O.title) + ' <small id="otherCount" style="font-size:.7em;color:var(--pz-ink-faint);font-weight:600"></small></h2></div>' +
      '<div class="pz-grid pz-grid--media" id="otherGrid"></div>' +
      (O.btn ? '<p style="text-align:center;margin-top:24px"><a class="pz-btn" href="' + esc(O.href) + '"' + pageAttrs(O.href) + '>' + esc(O.btn) + '</a></p>' : '') +
      '</section>';

    /* 第 2 页在 index 里是「下一屏」，不是子页面：
       不放「返回主页世界」那种回退链接（顶栏点 Dream 或面包屑的首页就回去了），
       少了这一行，翻过去才像是同一个站的下一屏。 */
    return (EMBED ? '' : navHtml(H.brand, H.crumb)) +
      '<header class="pz-hero pz-hero--home">' +
        '<span class="pz-hero__badge">' + H.hero.badge + '</span>' +
        '<h1>' + H.hero.title + '</h1><p class="pz-hero__desc">' + esc(H.hero.desc) + '</p>' +
      '</header>' +
      '<main class="pz-products">' + carousel + '</main>' +
      promoHtml2 + othersHtml +
      (EMBED ? '' : footerHtml(H, typeof ALL_SOFTWARES !== 'undefined' ? ALL_SOFTWARES.friendLinks : []) + totopHtml());
  }

  function fillHome() {
    document.querySelectorAll('.pz-prow[data-pid]').forEach(function (row) {
      var p = byId(row.getAttribute('data-pid'));
      if (!p) return;
      ['version', 'size', 'env'].forEach(function (f) {
        var el = row.querySelector('[data-field="' + f + '"]');
        var v = f === 'version' ? (p.version ? 'v' + p.version : '')
              : f === 'size' ? p.size : envOf(p);
        if (el && v) el.textContent = v;
      });
    });
    var grid = $('otherGrid');
    if (grid) {
      var EXCLUDE = ['P900', 'P733', '180003', '650379', '982702'];
      var list = productList().filter(function (p) {
        return p.category === '🎯 原创工坊' && EXCLUDE.indexOf(p.id) < 0 && !p.offline;
      });
      grid.innerHTML = list.map(function (p) {
        var href = (p.detailPageType === '自定义模板' && p.customPagePath)
          ? encodeURI(p.customPagePath) : 'tail.html?id=' + encodeURIComponent(p.id);
        var cover = coverOf(p);
        return '<a class="pz-card pz-card--media" href="' + href + '"' + pageAttrs(href) + '>' +
          '<span class="pz-card__shot">' +
            (cover ? '<img src="' + esc(cover) + '" alt="' + esc(p.name) + ' 界面截图" loading="lazy">' : '') +
          '</span>' +
          '<span class="pz-card__body">' +
            '<span class="pz-card__head">' +
              '<b class="pz-card__title">' + esc(p.name) + '</b>' +
              (p.version ? '<span class="pz-card__ver">v' + esc(p.version) + '</span>' : '') +
            '</span>' +
            '<span class="pz-card__desc">' + esc(shortDesc(p)) + '</span>' +
            '<span class="pz-card__more">查看详情 <i aria-hidden="true">→</i></span>' +
          '</span></a>';
      }).join('');
      var cnt = $('otherCount');
      if (cnt) cnt.textContent = '· ' + list.length + ' 款';
    }
  }

  /* ---------------- 详情页：章节 ---------------- */
  function secHead(sec, idx) {
    return '<div class="pz-sec__head">' +
      '<span class="pz-sec__no">' + String(idx + 1).padStart(2, '0') + ' /</span>' +
      '<h2 class="pz-sec__title">' + esc(sec.title || '') + '</h2>' + '</div>';
  }
  function featureCards(items) {
    return '<div class="pz-grid">' + items.map(function (it) {
      return '<div class="pz-card">' +
        (it.icon ? '<div class="pz-card__icon">' + it.icon + '</div>' : '') +
        '<h3 class="pz-card__title">' + esc(it.title) + '</h3>' +
        '<p class="pz-card__desc">' + (it.html || esc(it.desc || '')) + '</p></div>';
    }).join('') + '</div>';
  }

  function showFigure(item, cls) {
    return '<figure class="pz-show' + (cls ? ' ' + cls : '') + '">' +
      '<button class="pz-show__frame" type="button" data-full="' + esc(item.img) +
        '" data-alt="' + esc(item.alt || item.title || '') + '">' +
        '<img src="' + esc(item.img) + '" alt="' + esc(item.alt || item.title || '') + '" loading="lazy">' +
        '<span class="pz-show__zoom">点击放大</span></button>' +
      '<figcaption class="pz-show__cap">' +
        (item.tag ? '<span class="pz-show__tag">' + esc(item.tag) + '</span>' : '') +
        '<b class="pz-show__title">' + esc(item.title || '') + '</b>' +
        (item.desc ? '<span class="pz-show__desc">' + esc(item.desc) + '</span>' : '') +
      '</figcaption></figure>';
  }

  function showcaseHtml(sec) {
    var items = sec.items || [];
    var list = items.map(function (it, i) {
      var wide = (i === items.length - 1) && items.length % 2 === 1;
      return showFigure(it, wide ? 'pz-show--wide' : '');
    }).join('');
    return '<div class="pz-showcase">' +
      (sec.lead ? showFigure(sec.lead, 'pz-show--lead') : '') + list + '</div>';
  }

  /* ---------------- 本地游戏库（畅玩游戏盒的 Games 目录） ----------------
     资源大厅那页下架后，这批小游戏改挂到游戏盒详情页。
     卡片照客户端大厅那套来：封面 + 名字 + 版本/体积 + 下载 —— 不分分类、不做筛选，
     只有「哪几款、多大、点进去下」。数据仍然只有 softwares.js 一处。 */
  var LIB_CAT = '🎮 经典游戏';

  function libCard(p) {
    var cover = coverOf(p);
    var href = (p.detailPageType === '自定义模板' && p.customPagePath)
      ? encodeURI(p.customPagePath) : 'tail.html?id=' + encodeURIComponent(p.id);
    var meta = [];
    if (p.version) meta.push('v' + String(p.version).replace(/^v/i, ''));
    if (p.size) meta.push(p.size);
    /* 没有封面时不留白框：用名字首字做一块渐变牌，整排看起来还是齐的 */
    var initial = String(p.name || '?').replace(/\s/g, '').charAt(0);
    return '<a class="pz-game" href="' + href + '"' + pageAttrs(href) + '>' +
      '<span class="pz-game__shot">' +
        '<i class="pz-game__ph" aria-hidden="true">' + esc(initial) + '</i>' +
        (cover ? '<img src="' + esc(cover) + '" alt="' + esc(p.name) + ' 封面" loading="lazy"' +
                 ' onerror="this.style.display=\'none\'">' : '') +
      '</span>' +
      '<span class="pz-game__body">' +
        '<b class="pz-game__name">' + esc(p.name) + '</b>' +
        (meta.length ? '<span class="pz-game__meta">' + esc(meta.join(' · ')) + '</span>' : '') +
      '</span>' +
      '<span class="pz-game__go">下载</span>' +
      '</a>';
  }

  function libraryHtml(sec) {
    var all = visibleList().filter(function (p) { return p.category === LIB_CAT; });
    /* 库里一款都没有时整段不渲染 —— 与其挂一块「敬请期待」的空板，不如不占位置 */
    if (!all.length) return '';
    /* 详情页只摆两排（桌面 4 列 × 2）。多出来的不在这儿铺开，全部走下面的完整库，
       那儿有搜索框，比在这儿往下滚十几屏好找。CSS 里另有断点裁行，保证窄屏也是两排。 */
    var shown = (sec.limit > 0) ? all.slice(0, sec.limit) : all;
    return (sec.lead ? '<p class="pz-lib__lead">' + esc(sec.lead) + '</p>' : '') +
      '<div class="pz-lib">' + shown.map(libCard).join('') + '</div>' +
      /* 报的是库里总款数，不是这两排的款数 —— 不然点进去发现「不止 8 款」会觉得骗人 */
      '<p class="pz-lib__more"><a href="gamelib.html"' + pageAttrs('gamelib.html') + '>' +
        '打开完整游戏库（' + all.length + ' 款） →</a></p>';
  }

  function sectionHtml(sec, idx) {
    var body = '';
    switch (sec.type) {
      case 'release':
        body = '<div class="pz-release" id="releaseCard"></div>';
        break;
      case 'features':
        if (!(sec.items || []).length) return '';
        body = featureCards(sec.items);
        break;
      case 'specs':
        body = '<div class="pz-specs">' + (sec.rows || []).map(function (r) {
          return '<div class="pz-spec"><span class="pz-spec__k">' + esc(r.label) + '</span>' +
            '<span class="pz-spec__v" data-spec="' + esc(r.field || '') + '">' + esc(r.value || '') + '</span></div>';
        }).join('') + '</div>';
        break;
      case 'promo':
        body = '<div class="pz-grid promo-grid" data-filter="' + esc((sec.filter || []).join(',')) +
               '" data-limit="' + (sec.limit || 0) + '" data-variant="' + esc(sec.variant || '') + '"></div>' +
               '<div class="pt-steps" id="ptSteps"></div>';
        break;
      case 'download':
        body = '<div class="pz-download__card">' +
          '<p id="downloadDesc">' + esc(sec.desc || '') + '</p>' +
          '<div class="pz-download__buttons" id="downloadGroup"></div>' +
          '<p class="pz-download__note" id="downloadNote">' + (sec.note || '') + '</p></div>';
        break;
      case 'gallery':
        body = '<div class="pz-gallery" id="galleryGrid"></div>';
        break;
      case 'showcase':
        body = showcaseHtml(sec);
        break;
      case 'library':
        body = libraryHtml(sec);
        if (!body) return '';   /* 空库不渲染，连标题一起收掉 */
        break;
      case 'notice':
        body = '<div class="pz-notice">' + sec.html + '</div>';
        break;
      default:
        return '';
    }
    return '<section class="pz-sec" id="' + esc(sec.id || ('sec' + idx)) + '">' +
      secHead(sec, idx) + body + '</section>';
  }

  function productHtml(cfg) {
    var hero = cfg.hero;
    var highlights = (hero.highlights || []).map(function (h) {
      return '<span class="pz-hl">' + esc(h) + '</span>';
    }).join('');
    var shotHtml = '';
    if (hero.shot) {
      var shotIsReal = /\.(png|jpg|jpeg|webp)$/i.test(hero.shot) && !!hero.hasRealShot;
      shotHtml = '<div class="pz-shot' + (shotIsReal ? ' is-zoomable' : '') + '"' +
        (shotIsReal ? ' data-full="' + esc(hero.shot) + '"' : '') + '>' +
        '<div class="pz-shot__bar"><span class="pz-shot__dots"><i></i><i></i><i></i></span>' +
          '<span class="pz-shot__title">' + esc(cfg.brand.name) + ' · ' + (shotIsReal ? '界面预览' : '产品标识') + '</span></div>' +
        '<div class="pz-shot__screen"><img src="' + esc(hero.shot) + '" alt="' + esc(hero.shotAlt || '') + '"></div>' +
        '<div class="pz-shot__foot">' + esc(hero.shotLabel || '产品标识') + '</div>' +
      '</div>';
    } else {
      shotHtml = '<div class="pz-hero__mark" aria-hidden="true"><span class="pz-hero__disc">' +
        '<img src="' + esc(cfg.brand.icon) + '" alt=""></span></div>';
    }
    /* 顶栏承载页内导航（抄 PVZ），首屏不再堆目录条 */
    var hasGames = productList().some(function (p) { return p.category === LIB_CAT; });
    var navLinks = (cfg.sections || []).filter(function (s) {
      if (s.type === 'library') return hasGames;
      return ['features', 'showcase', 'gallery', 'specs', 'download'].indexOf(s.type) >= 0;
    }).map(function (s) {
      var label = s.navLabel ||
        (s.type === 'features' ? '功能' : s.type === 'library' ? '游戏库' :
         s.type === 'showcase' || s.type === 'gallery' ? '预览' :
         s.type === 'specs' ? '规格' : '下载');
      return { id: s.id || '', label: label };
    });
    return navHtml(cfg.brand, cfg.crumb, navLinks) +
      '<header class="pz-hero pz-hero--product' + (hero.wideShot ? ' pz-hero--wideshot' : '') + '">' +
        '<div><span class="pz-hero__badge">' + (hero.dot ? '<span class="dot"></span>' : '') + hero.badge + '</span>' +
        '<h1>' + hero.title + '</h1><p class="pz-hero__desc">' + esc(hero.desc) + '</p>' +
        (highlights ? '<div class="pz-highlights">' + highlights + '</div>' : '') +
        '<div class="pz-hero__buttons">' + (hero.buttons || []).map(function (b) {
          return '<a class="pz-btn ' + (b.primary ? 'pz-btn--primary' : '') + '" href="' + esc(b.href) + '"' + pageAttrs(b.href) + '>' + b.label + '</a>';
        }).join('') + '</div></div>' +
        shotHtml +
      '</header>' +
      '<div class="pz-stats">' + cfg.stats.map(function (s, i) {
        return '<div class="pz-stats__item"><span class="pz-stats__num" data-stat="' + i + '">' +
          esc(s.value) + '</span><span class="pz-stats__label">' + esc(s.label) + '</span></div>';
      }).join('') + '</div>' +
      '<main>' + cfg.sections.map(sectionHtml).join('') + '</main>' +
      footerHtml(cfg, typeof ALL_SOFTWARES !== 'undefined' ? ALL_SOFTWARES.friendLinks : []) +
      disclaimerHtml(cfg.legal) + totopHtml();
  }

  function fillProduct(cfg) {
    var p = byId(cfg.pid);
    if (!p) return;
    cfg.stats.forEach(function (s, i) {
      if (!s.from) return;
      var el = document.querySelector('[data-stat="' + i + '"]');
      var raw = p.version ? String(p.version).replace(/^v/i, '') : '';
      var v = s.from === 'version' ? (raw ? (s.prefix === undefined ? 'v' : s.prefix) + raw : '') : (p[s.from] || '');
      if (el && v) el.textContent = v;
    });
    cfg.sections.forEach(function (s) {
      if (s.type !== 'specs') return;
      (s.rows || []).forEach(function (r) {
        if (!r.field) return;
        var el = document.querySelector('[data-spec="' + r.field + '"]');
        if (!el) return;
        var v;
        if (r.field === 'version') {
          var raw = p.version ? String(p.version).replace(/^v/i, '') : '';
          v = raw ? (r.prefix === undefined ? 'v' : r.prefix) + raw : '';
        } else if (r.field === 'environment') {
          v = envOf(p);
        } else {
          v = p[r.field] || '';
        }
        if (v) el.textContent = v;
      });
    });
    var gg = $('galleryGrid');
    if (gg) {
      var imgs = String(p.detailImages || '').split(/[,;\n]\s*/).map(function (x) {
        return x.trim();
      }).filter(Boolean);
      if (!imgs.length && cfg.hero && cfg.hero.shot) imgs = [cfg.hero.shot];
      if (imgs.length) {
        gg.innerHTML = imgs.map(function (u, i) {
          var full = /^https?:/.test(u) ? u : u;
          return '<button class="pz-gallery__item" type="button" data-full="' + esc(full) +
            '" data-alt="' + esc(cfg.brand.name + ' 界面截图 ' + (i + 1)) + '">' +
            '<img src="' + esc(u) + '" alt="' + esc(cfg.brand.name + ' 界面 ' + (i + 1)) + '" loading="lazy">' +
            '<span class="pz-gallery__zoom">放大</span></button>';
        }).join('');
      } else {
        gg.innerHTML = '<div class="pz-notice">暂无界面截图</div>';
      }
    }
    var log = String(p.description || '').trim();
    var card = $('releaseCard');
    var sec = $('release');
    if (sec && card) {
      if (!log) sec.hidden = true;
      else {
        card.innerHTML = '<span class="pz-release__ver">' + (p.version ? 'v' + String(p.version).replace(/^v/i, '') : '最新版本') + '</span>';
        var ul = document.createElement('ul');
        ul.className = 'pz-release__list';
        log.split(/\r?\n/).forEach(function (line) {
          var t = line.replace(/^\s*[-·]\s*/, '').trim();
          if (!t) return;
          var li = document.createElement('li');
          li.textContent = t;
          ul.appendChild(li);
        });
        if (ul.children.length) card.appendChild(ul);
      }
    }
    var urls = String(p.resourcePath || '').split(/[;,]\s*|\n/).map(function (x) { return x.trim(); }).filter(Boolean);
    var dg = $('downloadGroup');
    if (dg) {
      if (!urls.length) dg.innerHTML = '<a class="pz-btn" href="#" style="opacity:.5;cursor:default">' + D.empty + '</a>';
      else dg.innerHTML = urls.map(function (u, i) {
        var label = urls.length === 1 ? D.one : (D.multi[i] || ('📥 通道 ' + (i + 1)));
        return '<a class="pz-btn ' + (i === 0 ? 'pz-btn--primary' : '') + '" href="' + esc(u) +
          '" target="_blank" rel="noopener noreferrer">' + label + ' ↗</a>';
      }).join('');
    }
    var dl = null;
    cfg.sections.forEach(function (s) { if (s.type === 'download') dl = s; });
    if (p.size) {
      var note = $('downloadNote');
      if (note) note.textContent = D.sizeNote + p.size + ' · 支持全部 Windows 系统 · ' +
        (dl && dl.sizeNoteTail ? dl.sizeNoteTail : '完全免费');
    }
  }

  /* ---------------- 套餐（promo.json） ---------------- */
  function promoCard(item) {
    /* 卡片只露价格 + 3 条核心权益；其余权益与长备注收进 details，保持同排等高。 */
    var isFree = /免费/.test(item.price || '');
    var priceHtml = '';
    if (item.price) {
      priceHtml = '<div class="pt-price' + (isFree ? ' pt-price--free' : '') + '">' +
        '<span class="pt-price__now">' + esc(item.price) + '</span>' +
        (item.oldPrice ? '<s>' + esc(item.oldPrice) + '</s>' : '') +
        (item.pricePill ? '<span class="pt-price__pill">' + esc(item.pricePill) + '</span>' : '') + '</div>';
    }
    var li = function (b) { return '<li>' + esc(b) + '</li>'; };
    var all = item.bullets || item.perks || [];
    var bullets = all.slice(0, 3).map(li).join('');
    var more = '';
    var extra = all.slice(3).map(li).join('') +
      (item.notes || []).map(function (n) { return '<p class="pt-offer__note">' + esc(n) + '</p>'; }).join('');
    if (extra) {
      more = '<details class="pt-offer__more"><summary>全部权益与说明 <span>(' + all.length + ')</span></summary>' +
        '<div class="pt-offer__more-body">' + extra + '</div></details>';
    }
    var isUrl = item.action === 'url' && item.actionArg;
    /* 外链一律新标签 + ↗；站内跳转保持当前标签 */
    var cta = isUrl
      ? '<a class="pz-btn pz-btn--primary pz-btn--sm" href="' + esc(item.actionArg) + '" target="_blank" rel="noopener noreferrer">' + esc(item.cta || '自助下单') + ' ↗</a>'
      : '<button class="pz-btn pz-btn--primary pz-btn--sm" type="button" data-status="' + esc(item.status || '') + '">' + esc(item.cta || '了解详情') + '</button>';
    var paid = /¥|￥|\d/.test(item.price || '') && !isFree;
    return '<div class="pt-offer' + (paid ? ' pt-offer--paid' : '') + (isFree ? ' pt-offer--free' : '') + '" id="' + esc(item.id) + '" data-slot="' + esc(item.slot || '') + '">' +
      (item.badge ? '<span class="pt-offer__badge">' + esc(item.badge) + '</span>' : '') +
      '<h3 class="pt-offer__title">' + esc(item.title) + '</h3>' +
      '<p class="pt-offer__tag">' + esc(item.tag || '') + '</p>' +
      priceHtml +
      (bullets ? '<ul class="pt-offer__list">' + bullets + '</ul>' : '') +
      more +
      cta +
      (item.note ? '<p class="pt-offer__note">' + esc(item.note) + '</p>' : '') +
      '</div>';
  }

  function fillPromo(data) {
    var grids = document.querySelectorAll('.promo-grid');
    if (!grids.length) return;
    var all = data.items || [];
    grids.forEach(function (grid) {
      var filter = (grid.getAttribute('data-filter') || '').split(',').filter(Boolean);
      var limit = parseInt(grid.getAttribute('data-limit'), 10) || 0;
      var items = filter.length ? all.filter(function (x) { return filter.indexOf(x.id) >= 0; }) : all;
      if (limit > 0) items = items.slice(0, limit);
      if (grid.getAttribute('data-variant') === 'pair') grid.classList.add('is-pair');
      grid.innerHTML = items.length ? items.map(promoCard).join('')
        : '<div class="pz-notice">套餐信息读取失败，请通过在线站点访问，或直接进群咨询群主。</div>';
    });
    var stepsBox = $('ptSteps');
    if (stepsBox && data.steps && data.steps.length) {
      stepsBox.innerHTML = data.steps.map(function (s, i) {
        return '<div class="pt-step"><b>' + (i + 1) + '</b><span>' + esc(s) + '</span></div>';
      }).join('');
    }
    document.querySelectorAll('[data-status]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var msg = btn.getAttribute('data-status');
        if (msg) alert(msg);
      });
    });
  }

  function loadPromo() {
    fetchJson('promo.json').then(function (data) {
      // 在线取 promo.json；本地双击（file://）被浏览器拦时用 promo-data.js 的同一份数据兜底
      if (data) fillPromo(data);
      else if (window.PROMO_DATA) fillPromo(window.PROMO_DATA);
      else fillPromo({ items: [] });
    });
  }

  /* ---------------- 主推轮播 ---------------- */
  function bindCarousel() {
    var stage = $('ptStage');
    var track = $('ptTrack');
    if (!stage || !track) return;
    var slides = track.querySelectorAll('.pt-slide');
    var dots = $('ptDots') ? $('ptDots').querySelectorAll('.pt-dot') : [];
    var count = $('ptCount');
    var total = slides.length;
    if (!total) return;
    var cur = 0;
    var timer = null;
    function pad(n) { return n < 10 ? '0' + n : '' + n; }
    function go(i) {
      cur = (i + total) % total;
      track.style.transform = 'translateX(-' + (cur * 100) + '%)';
      if (count) count.textContent = pad(cur + 1) + ' / ' + pad(total);
      Array.prototype.forEach.call(slides, function (s, n) { s.classList.toggle('is-active', n === cur); });
      Array.prototype.forEach.call(dots, function (d, n) { d.classList.toggle('is-active', n === cur); });
    }
    function play() { stop(); timer = setInterval(function () { go(cur + 1); }, 5000); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function reset() { stop(); play(); }
    var prev = $('ptPrev'); var next = $('ptNext');
    if (prev) prev.addEventListener('click', function () { go(cur - 1); reset(); });
    if (next) next.addEventListener('click', function () { go(cur + 1); reset(); });
    Array.prototype.forEach.call(dots, function (d) {
      d.addEventListener('click', function () { go(parseInt(d.getAttribute('data-idx'), 10) || 0); reset(); });
    });
    stage.addEventListener('mouseenter', stop);
    stage.addEventListener('mouseleave', play);
    stage.addEventListener('touchstart', stop, { passive: true });
    stage.addEventListener('touchend', play, { passive: true });
    go(0);
    play();
  }

  /* ---------------- 交互 ---------------- */
  function lightboxHtml() {
    return '<div class="pz-lightbox" id="pzLightbox" role="dialog" aria-modal="true" aria-label="界面截图预览">' +
      '<button class="pz-lightbox__close" id="pzLightboxClose" type="button" aria-label="关闭">✕</button>' +
      '<img class="pz-lightbox__img" id="pzLightboxImg" alt="">' +
      '<p class="pz-lightbox__cap" id="pzLightboxCap"></p></div>';
  }

  function bindGallery() {
    var box = $('pzLightbox');
    if (!box) return;
    var img = $('pzLightboxImg');
    var cap = $('pzLightboxCap');
    var close = $('pzLightboxClose');
    document.querySelectorAll('.pz-gallery__item, .pz-shot.is-zoomable, .pz-show__frame').forEach(function (el) {
      el.addEventListener('click', function () {
        var src = el.getAttribute('data-full') ||
          (el.querySelector('img') ? el.querySelector('img').getAttribute('src') : '');
        if (!src) return;
        img.src = src;
        img.alt = el.getAttribute('data-alt') || '';
        cap.textContent = el.getAttribute('data-alt') || '';
        box.classList.add('active');
      });
    });
    function hide() { box.classList.remove('active'); img.src = ''; }
    if (close) close.addEventListener('click', hide);
    box.addEventListener('click', function (e) { if (e.target === box) hide(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });
  }

  function bindUI() {
    var modal = $('disclaimerModal');
    var footLinks = document.querySelectorAll('.pz-footer__links a');
    if (modal) {
      var close = $('modalCloseBtn');
      function show(e) { if (e) e.preventDefault(); modal.classList.add('active'); }
      function hide() { modal.classList.remove('active'); }
      footLinks.forEach(function (a) {
        if (a.textContent && a.textContent.indexOf('反馈') >= 0) return;
        a.addEventListener('click', show);
      });
      if (close) close.addEventListener('click', hide);
      modal.addEventListener('click', function (e) { if (e.target === modal) hide(); });
    }
    var top = $('toTop');
    if (top) {
      /* 进度环：0 在顶、100 到底，写进 --p 给 .pz-totop::before 的 conic-gradient 用 */
      var ring = function () {
        var doc = document.documentElement;
        var max = doc.scrollHeight - window.innerHeight;
        var p = max > 0 ? Math.min(1, Math.max(0, (window.scrollY || doc.scrollTop) / max)) : 0;
        top.style.setProperty('--p', (p * 100).toFixed(1));
        top.classList.toggle('show', window.scrollY > 400);
      };
      window.addEventListener('scroll', ring, { passive: true });
      window.addEventListener('resize', ring);
      ring();
      top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    }
  }

  /* ---------------- 通用资源详情页（tail.html?id=…）----------------
     旧版 912 行独立页退役：按 ?id= 取 softwares.js 的产品，动态拼一份
     与 gamebox / dreamhelper 同构的 cfg，复用同一套六段骨架与渲染器。 */
  function tailCfg() {
    var id = '';
    try { id = new URLSearchParams(window.location.search).get('id') || ''; } catch (e) {}
    var p = id ? byId(id) : null;
    if (!p) return null;
    var name = p.name || '未命名资源';
    var cat = String(p.category || '').trim() || '实用工具';
    /* 首屏副标题：优先「简介」，没有简介才退回更新日志（原来固定取更新日志，
       于是详情页第一句永远是「1.新增扭蛋机功能…」）；过长时从标点处断开，不割词 */
    var desc = clipText(shortDesc(p) || leadText(p.description), 64) || '下载下来就能用，不用另外装东西。';
    var logo = (p.mainImage && p.mainImage.trim()) ? p.mainImage.trim() : 'logo/default.png';
    return {
      pid: p.id, theme: 'sky', legal: 'free',
      brand: { icon: logo, name: name, href: 'index.html' },
      crumb: [ { label: '主页世界', href: 'index.html' }, { label: name } ],
      hero: {
        badge: cat + ' · 免费下载', dot: true,
        title: esc(name),
        desc: desc,
        shot: logo, shotAlt: name + ' 标识', shotLabel: '资源标识',
        hasRealShot: false,
        highlights: [cat, '免费使用', '下载即用'],
        buttons: [
          { label: '⬇ 立即下载', href: '#download', primary: true },
          { label: '📖 查看说明', href: '#release' }
        ]
      },
      stats: [
        { value: 'v' + (p.version || '—'), label: '当前版本', from: 'version', prefix: '' },
        { value: p.size || '—', label: '安装包大小', from: 'size' },
        { value: envOf(p) || '全平台', label: '支持系统', from: 'environment' },
        { value: cat, label: '属于哪类' }
      ],
      sections: [
        { type: 'gallery', id: 'gallery', title: '界面实拍' },
        { type: 'specs', id: 'specs', title: '规格参数', rows: [
          { label: '资源编号', field: 'id' },
          { label: '当前版本', field: 'version', prefix: '' },
          { label: '安装包大小', field: 'size' },
          { label: '支持系统', field: 'environment' },
          { label: '属于哪类', value: cat }
        ] },
        { type: 'release', id: 'release', title: '资源说明' },
        { type: 'download', id: 'download', title: '下载',
          desc: '点击下方通道获取安装包，下载后按页面提示使用。',
          note: '', sizeNoteTail: '完全免费' }
      ]
    };
  }

  /* ---------------- 启动 ---------------- */
  if (page === 'home') {
    app.innerHTML = homeHtml();
    fillHome();
    bindCarousel();
  } else if (page === 'promo') {
    app.innerHTML = navHtml(S.promo.brand, S.promo.crumb) +
      '<header class="pz-hero">' +
        '<div><span class="pz-hero__badge">' + (S.promo.hero.dot ? '<span class="dot"></span>' : '') + S.promo.hero.badge + '</span>' +
        '<h1>' + S.promo.hero.title + '</h1><p class="pz-hero__desc">' + esc(S.promo.hero.desc) + '</p>' +
        '<div class="pz-hero__buttons">' + S.promo.hero.buttons.map(function (b) {
          return '<a class="pz-btn ' + (b.primary ? 'pz-btn--primary' : '') + '" href="' + esc(b.href) + '"' + pageAttrs(b.href) + '>' + b.label + '</a>';
        }).join('') + '</div></div>' +
        '<div class="pz-hero__mark" aria-hidden="true"><span class="pz-hero__disc"><img src="' + esc(S.promo.brand.icon) + '" alt=""></span></div>' +
      '</header>' +
      '<div class="pz-stats">' + S.promo.stats.map(function (s, i) {
        return '<div class="pz-stats__item"><span class="pz-stats__num">' + esc(s.value) + '</span>' +
          '<span class="pz-stats__label">' + esc(s.label) + '</span></div>';
      }).join('') + '</div>' +
      '<main>' + S.promo.sections.map(sectionHtml).join('') + '</main>' +
      footerHtml(S.promo, typeof ALL_SOFTWARES !== 'undefined' ? ALL_SOFTWARES.friendLinks : []) +
      disclaimerHtml('paid') + totopHtml();
  } else if (page === 'tail') {
    var tail = tailCfg();
    if (!tail) {
      app.innerHTML = navHtml(S.home.brand, S.home.crumb) +
        '<main class="pz-products"><div class="pz-notice">' +
        '这件资源暂时找不到了。<a href="index.html#others"' + pageAttrs('index.html#others') + '>回主页世界重新挑一个</a>吧。</div></main>';
      return;
    }
    document.title = tail.brand.name + ' · Dream';
    app.innerHTML = productHtml(tail) + lightboxHtml();
    fillProduct(tail);
    bindGallery();
  } else {
    var cfg = S.products[page];
    if (!cfg) { app.innerHTML = '<div class="pz-notice">页面不存在：' + esc(page) + '</div>'; return; }
    app.innerHTML = productHtml(cfg) + lightboxHtml();
    fillProduct(cfg);
    bindGallery();
  }
  loadPromo();
  bindUI();
})();
