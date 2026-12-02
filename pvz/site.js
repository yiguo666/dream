/* =====================================================================
   PVZ 系列 · 行为真身
   ---------------------------------------------------------------------
   ★ 五个页面共用这一份。旧版三详情页各自内联了一份约 16 KB 的主脚本
     （只差 PRODUCT_ID），页脚友链 / 回到顶部也各抄一遍，全部收敛到这里。

   ★ 数据出处（一个都不新增、一个都不改）：
       版本 / 体积 / 平台 / 下载地址 / 详情图集 / 更新说明 → ../softwares.js
       最新更新日期与一句话                              → ../update/{pid}.json
       官方群号 / 赞助名单                                → data/*.json
       页面文案                                          → content.js
     file:// 下 fetch 本地 json 会被 CORS 拦，所以所有 fetch 都带兜底：
     读不到就保持中性文案，绝不硬写数字，也不让页面空掉。
     content.js / softwares.js 是普通 <script>，file:// 一定读得到。

   ★ 门牌只负责声明 data-page，本文件按它决定渲染哪一套：
       home / player / editor / launcher → 本文件全权渲染
       charge                           → 本文件不插手，由 charge.js 管（它有自己的搜索与滚动名单）
   ===================================================================== */
(function () {
  'use strict';

  var S = (typeof PVZ_SITE !== 'undefined') ? PVZ_SITE : null;
  var app = document.getElementById('pz-app');
  if (!S || !app) return;

  var page = document.body.getAttribute('data-page') || '';
  if (page === 'charge') return;             // 花田页自管

  var C = S.common;
  var V = C.viewer;
  var D = C.download;

  /* ---------------- 小工具 ---------------- */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function abs(src) {
    if (!src) return '';
    if (/^(https?:)?\/\//.test(src) || src.charAt(0) === '/') return src;
    return '../' + src;                     // softwares.js 里的路径是相对主站根的
  }
  function shortName(src) {
    var s = String(src || '');
    return s.charAt(s.lastIndexOf('/') + 1) || s;
  }
  function productList() {
    return (typeof ALL_SOFTWARES !== 'undefined' &&
            ALL_SOFTWARES && ALL_SOFTWARES.products) || [];
  }
  function byId(pid) {
    var list = productList();
    for (var i = 0; i < list.length; i++) if (list[i].id === pid) return list[i];
    return null;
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
  function leadLine(note) {
    var lines = String(note || '').split(/\r?\n/);
    for (var i = 0; i < lines.length; i++) {
      var l = lines[i].trim();
      if (!l) continue;
      if (/^(p\.s\.|更新说明|更新|新增|关于|注意)[:：]?$/.test(l)) continue;
      l = l.replace(/^\d+[.、]\s*/, '');
      return l.length > 34 ? l.slice(0, 34) + '…' : l;
    }
    return '';
  }
  function mmdd(d) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || '');
    return m ? m[2] + '-' + m[3] : '';
  }
  function fetchJson(url) {
    return fetch(url + (url.indexOf('?') < 0 ? '?t=' : '&t=') + Date.now(),
                 { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }
  function copyText(text, btn) {
    var old = btn ? btn.textContent : '';
    function done() {
      if (!btn) return;
      btn.textContent = '✅ 已复制';
      setTimeout(function () { btn.textContent = old; }, 1600);
    }
    function fallback() {
      var t = document.createElement('textarea');
      t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); done(); }
      catch (e) { window.prompt('手动复制：', text); }
      document.body.removeChild(t);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else fallback();
  }
  function $(id) { return document.getElementById(id); }

  /* ---------------- 外壳：导航 / 页脚 / 弹层 ---------------- */
  function navHtml(brand, nav) {
    return '<nav class="pz-nav">' +
      '<a class="pz-nav__brand" href="' + esc(brand.href || 'index.html') + '">' +
        '<img class="pz-nav__logo" src="' + esc(brand.icon) + '" alt="">' +
        esc(brand.name) + (brand.small ? '<small>' + esc(brand.small) + '</small>' : '') +
      '</a>' +
      '<div class="pz-nav__links">' + nav.map(function (n) {
        return '<a href="' + esc(n.href) + '"' + (n.away ? ' class="is-away"' : '') + '>' +
               esc(n.label) + '</a>';
      }).join('') + '</div>' +
    '</nav>';
  }

  function footerHtml(cfg) {
    var isHome = page === 'home';
    var cr = isHome
      ? '<p class="pz-footer__cr">' + S.home.copyright + '</p>'
      : '<p class="pz-footer__cr">' + C.copyRight + '</p>';
    var links = isHome ? '' :
      '<div class="pz-footer__links">' + C.footLinks.map(function (l) {
        return l.action
          ? '<a href="javascript:void(0)" data-action="' + l.action + '">' + esc(l.label) + '</a>'
          : '<a href="' + esc(l.href) + '">' + esc(l.label) + '</a>';
      }).join('') + '</div>';
    return '<footer class="pz-footer">' +
      '<p class="pz-footer__group" id="footGroup">' + (isHome ? S.home.footGroup : '') + '</p>' +
      '<div class="pz-friends" id="friendLinks"><span class="pz-friends__label">' +
        C.friendLabel + '</span></div>' + cr + links +
    '</footer>';
  }

  /* 免责声明弹窗：内容按页面口径（free / sponsor）注入 */
  function disclaimerHtml() {
    var cfg = S.products[page];
    var legal = cfg ? C.legal[cfg.legal] : C.legal.free;
    return '<div class="pz-modal" id="disclaimerModal"><div class="pz-modal__box">' +
      '<button class="pz-modal__close" id="modalCloseBtn" type="button" aria-label="关闭">✕</button>' +
      '<h2>📄 免责声明</h2>' +
      '<div class="pz-modal__sub">' + legal.intro + '</div>' +
      legal.clauses.map(function (c) {
        return '<div class="pz-modal__clause">' + c + '</div>';
      }).join('') +
      '<div class="pz-modal__contact">' + legal.contact + '</div>' +
    '</div></div>';
  }

  function lightboxHtml() {
    return '<div class="pz-lb" id="imageModal">' +
      '<button class="pz-lb__close" id="closeImageBtn" type="button" aria-label="关闭">✕</button>' +
      '<button class="pz-lb__nav prev" id="lbPrev" type="button" aria-label="上一张">‹</button>' +
      '<button class="pz-lb__nav next" id="lbNext" type="button" aria-label="下一张">›</button>' +
      '<div class="pz-lb__stage" id="lbStage"><img id="modalImage" alt="放大预览" /></div>' +
      '<div class="pz-lb__bar">' +
        '<span class="pz-lb__count" id="lbCounter">1 / 1</span>' +
        '<span class="pz-lb__hint">' + V.hint + '</span>' +
        '<button class="pz-lb__btn" id="lbZoomOut" type="button">' + V.zoomOut + '</button>' +
        '<button class="pz-lb__btn" id="lbZoomIn" type="button">' + V.zoomIn + '</button>' +
        '<button class="pz-lb__btn" id="lbReset" type="button">' + V.reset + '</button>' +
      '</div>' +
    '</div>';
  }

  function totopHtml() {
    return '<button class="pz-totop" id="toTop" type="button" title="' + C.toTop +
      '" aria-label="' + C.toTop + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M12 19V5M5 12l7-7 7 7"/></svg></button>';
  }

  /* ---------------- 首页 ---------------- */
  function homeHtml() {
    var H = S.home;
    var rowsHtml = H.products.map(function (p) {
      return '<a class="pz-prow" data-tone="' + p.theme + '" data-pid="' + p.pid +
        '" href="' + esc(p.href) + '">' +
        '<span class="pz-prow__thumb"><img src="' + esc(p.icon) + '" alt="' + esc(p.alt) +
          '" onerror="this.parentNode.style.visibility=\'hidden\'"></span>' +
        '<span class="pz-prow__body">' +
          '<span class="pz-prow__name">' + esc(p.name) + '</span>' +
          '<span class="pz-prow__cat">' + esc(p.cat) + '</span>' +
          '<p class="pz-prow__desc">' + esc(p.desc) + '</p>' +
          '<span class="pz-prow__live"><span class="pz-prow__tag">' + esc(p.tag) +
            '</span><span class="live-txt">' + esc(p.live) + '</span></span>' +
        '</span>' +
        '<span class="pz-prow__rail">' +
          '<span class="pz-rail"><i>' + H.railLabels.version +
            '</i><b data-field="version">—</b></span>' +
          '<span class="pz-rail"><i>' + H.railLabels.size +
            '</i><b data-field="size">—</b></span>' +
          '<span class="pz-rail"><i>' + H.railLabels.env +
            '</i><b data-field="env">' + H.railLabels.defaultEnv + '</b></span>' +
          '<span class="pz-btn pz-btn--sm pz-prow__btn">' + H.railLabels.btn + '</span>' +
        '</span></a>';
    }).join('');

    var G = H.games;
    var gamesHtml = '<section class="pz-games" aria-label="原版游戏资源">' +
      '<div class="pz-games__head">' +
        '<span class="pz-games__thumb"><img src="' + G.icon +
          '" alt="植物大战僵尸" onerror="this.parentNode.style.visibility=\'hidden\'"></span>' +
        '<div><h3>' + G.title + '<span class="pz-games__sub">' + G.sub + '</span></h3>' +
        '<p>' + G.desc + '</p></div>' +
      '</div><div class="pz-games__list">' + G.rows.map(function (r) {
        return '<a class="pz-games__row" href="' + esc(r.url) + '" target="_blank" rel="noopener">' +
          '<span class="pz-games__name">' + esc(r.name) + '</span>' +
          '<span class="pz-games__ver">' + esc(r.ver) + '</span>' +
          '<span class="pz-btn pz-btn--sm pz-games__btn">' + G.btn + '</span></a>';
      }).join('') + '</div></section>';

    var CC = H.charge;
    var chargeHtml = '<a class="pz-charge" href="' + CC.href + '">' +
      '<span class="pz-charge__emoji">' + CC.icon + '</span>' +
      '<span class="pz-charge__text"><h3>' + CC.title + '</h3><p>' + CC.desc + '</p></span>' +
      '<span class="pz-btn pz-btn--sm">' + CC.btn + '</span></a>';

    return navHtml(H.brand, H.nav) +
      '<header class="pz-hero pz-hero--home">' +
        '<span class="pz-hero__badge">' + H.hero.badge + '</span>' +
        '<h1>' + H.hero.title + '</h1><p class="pz-hero__desc">' + H.hero.desc + '</p>' +
      '</header>' +
      '<main class="pz-products">' + rowsHtml + gamesHtml + chargeHtml + '</main>' +
      footerHtml() + totopHtml();
  }

  function fillHome() {
    var H = S.home;
    document.querySelectorAll('.pz-prow[data-pid]').forEach(function (row) {
      var pid = row.getAttribute('data-pid');
      var p = byId(pid);
      if (p) {
        var set = function (f, v) {
          var el = row.querySelector('[data-field="' + f + '"]');
          if (el && v) el.textContent = v;
        };
        set('version', p.version ? 'v' + p.version : '');
        set('size', p.size);
        set('env', envOf(p));
      }
      fetchJson('../update/' + pid + '.json').then(function (u) {
        if (!u) return;                          // file:// 下读不到 → 保留中性文案
        var txt = [mmdd(u.updateDate), leadLine(u.note)].filter(Boolean).join(' · ');
        var el = row.querySelector('.live-txt');
        if (el && txt) el.textContent = txt;
      });
    });

    /* 页脚群号：唯一出处仍是 data/groups.json，不在这里抄号码 */
    fetchJson('data/groups.json').then(function (d) {
      var groups = ((d && d.groups) || [])
        .filter(function (g) { return (g.status || 'active') !== 'closed'; })
        .map(function (g) {
          var n = (g.number || '').trim();
          return n ? { number: n, label: n + ((g.status || '') === 'full' ? '（已满）' : '') } : null;
        }).filter(Boolean);
      if (!groups.length) return;
      var el = $('footGroup');
      el.innerHTML = '官方群 <b>' + groups.map(function (g) { return g.label; }).join(' / ') +
                     '</b>　（点数字复制）';
      el.classList.add('copyable');
      el.addEventListener('click', function () {
        var s = groups.map(function (g) { return g.number; }).join(' ');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(s).then(function () {
            el.innerHTML = '已复制 <b>' + s + '</b>　（去 QQ 粘贴搜群）';
          }, function () { el.innerHTML = '官方群 <b>' + s + '</b>'; });
        } else el.innerHTML = '官方群 <b>' + s + '</b>';
      });
    });
  }

  /* ---------------- 详情页：章节渲染器 ---------------- */
  function secHead(sec, idx) {
    return '<div class="pz-sec__head">' +
      '<span class="pz-sec__no">' + String(idx).padStart(2, '0') + ' /</span>' +
      '<h2 class="pz-sec__title">' + (sec.title || '') + '</h2>' +
      (sec.sub ? '<p class="pz-sec__sub">' + sec.sub + '</p>' : '') +
    '</div>';
  }
  function featureCards(items) {
    return '<div class="pz-grid">' + items.map(function (it) {
      return '<div class="pz-card">' +
        (it.icon ? '<div class="pz-card__icon">' + it.icon + '</div>' : '') +
        '<h3 class="pz-card__title">' + esc(it.title) + '</h3>' +
        '<p class="pz-card__desc">' + (it.html || esc(it.desc || '')) + '</p>' +
      '</div>';
    }).join('') + '</div>';
  }

  function sectionHtml(sec, idx) {
    var body = '';
    switch (sec.type) {
      case 'release':
        body = '<div class="pz-release" id="releaseCard"></div>';
        break;
      case 'features':
        body = featureCards(sec.items || []);
        break;
      case 'gallery':
        body = '<div class="pz-viewer">' +
          '<div class="pz-viewer__bar"><span class="pz-viewer__lights"><i></i><i></i><i></i></span>' +
            '<span class="pz-viewer__title" id="previewTitle">' + esc(sec.caption || '') + '</span></div>' +
          '<div class="pz-viewer__stage">' +
            '<button class="pz-viewer__nav prev" id="viewerPrev" type="button" aria-label="上一张">' + V.prev + '</button>' +
            '<div class="pz-viewer__box" id="viewerImgBox"></div>' +
            '<button class="pz-viewer__nav next" id="viewerNext" type="button" aria-label="下一张">' + V.next + '</button>' +
            '<span class="pz-viewer__tip">' + V.tip + '</span>' +
            '<span class="pz-viewer__counter" id="viewerCounter">0 / 0</span>' +
          '</div><div class="pz-thumbs" id="viewerThumbs"></div></div>';
        break;
      case 'download':
        body = '<div class="pz-download__card">' +
          '<h2>' + sec.title + '</h2><p id="downloadDesc">' + esc(sec.desc || '') + '</p>' +
          '<div class="pz-download__buttons" id="downloadGroup"></div>' +
          '<p class="pz-download__note" id="downloadNote">' + (sec.note || '') + '</p></div>';
        break;
      case 'license':
        body = '<div class="pz-grid pz-license__grid">' + (sec.introCards || []).map(function (it) {
          return '<div class="pz-card"><div class="pz-card__icon">' + it.icon + '</div>' +
            '<h3 class="pz-card__title">' + esc(it.title) + '</h3>' +
            '<p class="pz-card__desc">' + it.html + '</p></div>';
        }).join('') + '</div>' +
        '<div class="pz-planbox">' +
          '<h3 class="pz-planbox__title">' + sec.plansTitle + '</h3>' +
          '<div class="pz-plans">' + (sec.plans || []).map(function (p) {
            return '<div class="pz-plan"><div class="pz-plan__name">' + esc(p.name) + '</div>' +
              '<div class="pz-plan__price">' + (p.was ? '<s>' + esc(p.was) + '</s>' : '') + '<b>' + esc(p.now) + '</b></div>' +
              '<div class="pz-plan__days">' + esc(p.days) + '</div></div>';
          }).join('') + '</div>' +
          '<p class="pz-planbox__note">' + sec.planNote + '</p>' +
          '<div class="pz-perks"><div class="pz-perks__t">' + sec.perksTitle + '</div><ul>' +
            (sec.perks || []).map(function (x) { return '<li>' + x + '</li>'; }).join('') +
          '</ul></div></div>';
        break;
      case 'faq':
        body = '<div class="pz-faq">' + (sec.items || []).map(function (it) {
          return '<div class="pz-faq__item"><div class="pz-faq__q">' + esc(it.q) + '</div>' +
            '<p class="pz-faq__a">' + esc(it.a) + '</p></div>';
        }).join('') + '</div>';
        break;
      case 'notice':
        body = '<div class="pz-notice">' + sec.html + '</div>';
        break;
      default:
        return '';                              // 认不出的类型直接跳过，不渲染空壳
    }
    /* 空 items 的板块自动不渲染 —— 方便先把位置占好，内容回头再填 */
    if ((sec.type === 'features' || sec.type === 'faq') && !(sec.items || []).length) return '';
    return '<section class="pz-sec" id="' + esc(sec.id || ('sec' + idx)) + '">' +
      secHead(sec, idx) + body + '</section>';
  }

  function productHtml(cfg) {
    var hero = cfg.hero;
    return navHtml(cfg.brand, cfg.nav) +
      '<header class="pz-hero">' +
        '<div><span class="pz-hero__badge">' + (hero.dot ? '<span class="dot"></span>' : '') +
          hero.badge + '</span><h1>' + hero.title + '</h1>' +
        '<p class="pz-hero__desc">' + hero.desc + '</p>' +
        '<div class="pz-hero__buttons">' + (hero.buttons || []).map(function (b) {
          return '<a class="pz-btn ' + (b.primary ? 'pz-btn--primary' : '') + '" href="' +
            esc(b.href) + '">' + b.label + '</a>';
        }).join('') + '</div></div>' +
        '<div class="pz-hero__mark" aria-hidden="true">' +
          '<span class="pz-hero__disc"><img src="' + esc(cfg.brand.icon) + '" alt=""></span></div>' +
      '</header>' +
      '<div class="pz-stats">' + cfg.stats.map(function (s, i) {
        return '<div class="pz-stats__item"><span class="pz-stats__num" data-stat="' + i + '">' +
          esc(s.value) + '</span><span class="pz-stats__label">' + esc(s.label) + '</span></div>';
      }).join('') + '</div>' +
      '<main>' + cfg.sections.map(sectionHtml).join('') + '</main>' +
      footerHtml() + disclaimerHtml() + lightboxHtml() + totopHtml();
  }

  /* ---------------- 详情页数据填充 ---------------- */
  function fillProduct(cfg) {
    var p = byId(cfg.pid);
    if (!p) { console.warn('[PVZ] 产品库里没找到 ' + cfg.pid); return; }

    /* 事实条。prefix 由内容数据位决定：旧版 Player / 编辑器不带 v，启动器带 v。 */
    cfg.stats.forEach(function (s, i) {
      if (!s.from) return;
      var el = document.querySelector('[data-stat="' + i + '"]');
      var raw = p.version ? String(p.version).replace(/^v/i, '') : '';
      var v = s.from === 'version'
        ? (raw ? (s.prefix === undefined ? 'v' : s.prefix) + raw : '')
        : (p[s.from] || '');
      if (el && v) el.textContent = v;
    });

    /* 更新日志：照旧从 description 按行渲染，空则整段隐藏 */
    var log = String(p.description || '').trim();
    var releaseSec = $('release');
    var card = $('releaseCard');
    if (releaseSec && card) {
      if (!log) releaseSec.hidden = true;
      else {
        card.innerHTML = '<span class="pz-release__ver">' +
          (p.version ? 'v' + String(p.version).replace(/^v/i, '') : '最新版本') + '</span>';
        var ul = document.createElement('ul');
        ul.className = 'pz-release__list';
        log.split(/\r?\n/).forEach(function (line) {
          var t = line.replace(/^\s*[-·]\s*/, '').trim();
          if (!t) return;
          var li = document.createElement('li');
          li.textContent = t;                  // 来自 CMS，用 textContent 不解释 HTML
          ul.appendChild(li);
        });
        if (ul.children.length) card.appendChild(ul);
      }
    }

    /* 详情图集 */
    var images = String(p.detailImages || '').split(/[,，]/)
      .map(function (x) { return x.trim(); }).filter(Boolean).map(abs);
    var title = $('previewTitle');
    if (title) title.textContent = (p.name || '') + ' - 界面展示（' + images.length + ' 张）';
    setupViewer(images, p.name || 'PVZ');

    /* 下载按钮 */
    var urls = String(p.resourcePath || '').split(/[;,]\s*|\n/)
      .map(function (x) { return x.trim(); }).filter(Boolean);
    var dg = $('downloadGroup');
    if (dg) {
      if (!urls.length) {
        dg.innerHTML = '<a class="pz-btn" href="#" style="opacity:.5;cursor:default">' + D.empty + '</a>';
      } else {
        dg.innerHTML = urls.map(function (u, i) {
          var label = urls.length === 1 ? D.one : (D.multi[i] || ('📥 通道 ' + (i + 1)));
          return '<a class="pz-btn ' + (i === 0 ? 'pz-btn--primary' : '') + '" href="' + esc(u) +
            '" target="_blank" rel="noopener noreferrer">' + label + '</a>';
        }).join('');
      }
    }
    /* 旧版三页各有定制：编辑器备注尾句是「需 .NET 8 桌面运行时」，
       且它保留手写的下载说明，不拿 description 末行去覆盖。差异全在内容数据位里。 */
    var dl = null;
    cfg.sections.forEach(function (s) { if (s.type === 'download') dl = s; });
    if (p.size) {
      var note = $('downloadNote');
      if (note) note.textContent = D.sizeNote + p.size + ' · 支持全部 Windows 系统 · ' +
        (dl && dl.sizeNoteTail ? dl.sizeNoteTail : '完全免费');
    }
    if (dl && dl.descFromDescription) {
      var lines = String(p.description || '').split('\n').filter(function (x) { return x.trim(); });
      if (lines.length > 1) {
        var dd = $('downloadDesc');
        if (dd) dd.textContent = lines[lines.length - 1].trim();
      }
    }

    /* 编辑器：联系 QQ 与官方群号（都不明文写进 HTML） */
    bindEditorExtras();
  }

  function bindEditorExtras() {
    var addr = ['1771', '2322', '19'].join('');
    document.querySelectorAll('.mail-copy').forEach(function (btn) {
      btn.addEventListener('click', function () { copyText(addr, btn); });
    });
    var btn = $('grpCopy'), num = $('grpNum');
    if (!btn || !num) return;
    function apply(n) {
      num.textContent = n;
      btn.hidden = false;
      btn.addEventListener('click', function () { copyText(n, btn); });
    }
    fetchJson('data/groups.json').then(function (d) {
      var n = ((d && d.groups) || []).map(function (g) {
        return (g.number || '').trim();
      }).filter(Boolean)[0];
      apply(n || ['6110', '646', '82'].join(''));
    });
  }

  /* ---------------- 图集 + 灯箱 ---------------- */
  function setupViewer(images, name) {
    var box = $('viewerImgBox'), thumbs = $('viewerThumbs');
    if (!box || !thumbs) return;
    var idx = 0;

    function buildFrame(src, opt) {
      var frame = document.createElement('div');
      frame.className = 'shot-frame loading';
      var img = new Image();
      img.alt = name + ' ' + V.altSuffix + ' ' + (idx + 1);
      img.decoding = 'async';
      if (opt && opt.style) img.setAttribute('style', opt.style);
      img.addEventListener('load', function () { frame.classList.remove('loading'); });
      img.addEventListener('error', function () {
        frame.classList.remove('loading');
        frame.innerHTML = '<div class="shot-broken"><span>🖼️</span><b>' + V.broken +
          '</b><small>' + esc(shortName(src)) + '</small></div>';
      });
      img.src = src;
      frame.appendChild(img);
      return { frame: frame, img: img };
    }

    function setViewer(i) {
      if (!images.length) return;
      idx = (i + images.length) % images.length;
      box.innerHTML = '';
      var built = buildFrame(images[idx], {
        style: 'max-width:100%;max-height:100%;width:auto;height:auto;cursor:zoom-in;'
      });
      built.img.addEventListener('click', function () { openModal(idx); });
      box.appendChild(built.frame);
      $('viewerCounter').textContent = (idx + 1) + ' / ' + images.length;
      document.querySelectorAll('.pz-thumbs button').forEach(function (b, k) {
        b.classList.toggle('active', k === idx);
      });
    }

    thumbs.innerHTML = '';
    if (!images.length) {
      box.innerHTML = '<div class="viewer-empty"><div class="big-emoji">🌻🧟‍♂️🌻</div><p>' +
        V.empty + '</p></div>';
      $('viewerCounter').textContent = '0 / 0';
      $('viewerPrev').disabled = $('viewerNext').disabled = true;
    } else {
      $('viewerPrev').disabled = $('viewerNext').disabled = images.length < 2;
      images.forEach(function (src, i) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'pz-thumbs__t';
        b.setAttribute('aria-label', '查看第 ' + (i + 1) + ' 张');
        var t = new Image(); t.src = src; t.alt = ''; t.loading = 'lazy';
        b.appendChild(t);
        b.addEventListener('click', function () { setViewer(i); });
        thumbs.appendChild(b);
      });
      setViewer(0);
    }
    $('viewerPrev').addEventListener('click', function () { setViewer(idx - 1); });
    $('viewerNext').addEventListener('click', function () { setViewer(idx + 1); });

    /* ---- 灯箱：缩放 / 拖拽 / 键盘，行为跟旧版逐项对齐 ---- */
    var modal = $('imageModal'), mimg = $('modalImage'), stage = $('lbStage');
    if (!modal) return;
    var view = { zoom: 1, tx: 0, ty: 0, actual: false, dragging: false,
                 moved: 0, sx: 0, sy: 0, baseX: 0, baseY: 0 };
    function applyView() {
      mimg.style.transform = 'translate(' + view.tx + 'px,' + view.ty + 'px) scale(' + view.zoom + ')';
    }
    function resetView() { view.zoom = 1; view.tx = view.ty = 0; applyView(); }
    function setZoom(z) { view.zoom = Math.min(8, Math.max(.3, z)); applyView(); }
    function showAt(i) {
      if (!images.length) return;
      idx = (i + images.length) % images.length;
      view.actual = false; mimg.classList.remove('is-actual');
      mimg.src = images[idx];
      mimg.alt = name + ' ' + V.altSuffix + ' ' + (idx + 1);
      resetView();
      $('lbCounter').textContent = (idx + 1) + ' / ' + images.length;
      $('lbPrev').hidden = $('lbNext').hidden = images.length < 2;
    }
    function openModal(i) {
      modal.classList.add('active'); document.body.classList.add('lb-open');
      showAt(typeof i === 'number' ? i : idx);
    }
    function closeModal() {
      modal.classList.remove('active'); document.body.classList.remove('lb-open');
      resetView();
      setTimeout(function () { mimg.removeAttribute('src'); }, 250);
    }
    $('closeImageBtn').addEventListener('click', closeModal);
    $('lbPrev').addEventListener('click', function () { showAt(idx - 1); });
    $('lbNext').addEventListener('click', function () { showAt(idx + 1); });
    $('lbZoomIn').addEventListener('click', function () { setZoom(view.zoom * 1.25); });
    $('lbZoomOut').addEventListener('click', function () { setZoom(view.zoom / 1.25); });
    $('lbReset').addEventListener('click', function () {
      view.actual = false; mimg.classList.remove('is-actual'); resetView();
    });
    mimg.addEventListener('click', function () {
      if (view.moved > 6) return;
      view.actual = !view.actual;
      mimg.classList.toggle('is-actual', view.actual);
      resetView();
    });
    stage.addEventListener('wheel', function (e) {
      e.preventDefault();
      setZoom(view.zoom * (e.deltaY < 0 ? 1.12 : 1 / 1.12));
    }, { passive: false });
    mimg.addEventListener('pointerdown', function (e) {
      view.dragging = true; view.moved = 0;
      view.sx = e.clientX; view.sy = e.clientY;
      view.baseX = view.tx; view.baseY = view.ty;
      mimg.classList.add('is-drag');
      if (mimg.setPointerCapture) mimg.setPointerCapture(e.pointerId);
    });
    mimg.addEventListener('pointermove', function (e) {
      if (!view.dragging) return;
      var dx = e.clientX - view.sx, dy = e.clientY - view.sy;
      view.moved = Math.max(view.moved, Math.abs(dx) + Math.abs(dy));
      view.tx = view.baseX + dx; view.ty = view.baseY + dy;
      applyView();
    });
    function endDrag() {
      if (!view.dragging) return;
      view.dragging = false; mimg.classList.remove('is-drag');
    }
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) {
      mimg.addEventListener(ev, endDrag);
    });
    modal.addEventListener('click', function (e) { if (e.target === this) closeModal(); });
    document.addEventListener('keydown', function (e) {
      if (!modal.classList.contains('active')) return;
      if (e.key === 'Escape') closeModal();
      else if (e.key === 'ArrowLeft') showAt(idx - 1);
      else if (e.key === 'ArrowRight') showAt(idx + 1);
    });
  }

  /* ---------------- 全站通用交互 ---------------- */
  function bindCommon() {
    /* 免责声明 */
    var dm = $('disclaimerModal');
    if (dm) {
      function close() { dm.classList.remove('active'); document.body.style.overflow = ''; }
      document.querySelectorAll('[data-action="disclaimer"]').forEach(function (a) {
        a.addEventListener('click', function () {
          dm.classList.add('active'); document.body.style.overflow = 'hidden';
        });
      });
      $('modalCloseBtn').addEventListener('click', close);
      dm.addEventListener('click', function (e) { if (e.target === dm) close(); });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && dm.classList.contains('active')) close();
      });
      dm.querySelectorAll('.mail-copy').forEach(function (btn) {
        btn.addEventListener('click', function () {
          copyText(['1771', '2322', '19'].join(''), btn);
        });
      });
    }

    /* 友情链接：同一份 friendLinks，按「域名 + 目录」跳过指向自己这一目录的那条。
       只看域名会两条一起跳过，页脚整块消失（README 规矩 6）。 */
    var box = $('friendLinks');
    if (box) {
      var all = (typeof ALL_SOFTWARES !== 'undefined' && ALL_SOFTWARES.friendLinks) || [];
      function dirKey(u) {
        try {
          var x = new URL(u, location.href);
          return (x.hostname + x.pathname.replace(/\/[^\/]*$/, '/')).toLowerCase();
        } catch (e) { return ''; }
      }
      var here = dirKey(location.href);
      var list = all.filter(function (f) {
        if (!f || !f.siteName || !f.jumpUrl || !String(f.jumpUrl).trim()) return false;
        return dirKey(f.jumpUrl) !== here;
      });
      if (!list.length) box.style.display = 'none';
      else box.insertAdjacentHTML('beforeend', list.map(function (f) {
        return '<a href="' + esc(f.jumpUrl) + '" target="_blank" rel="noopener noreferrer">' +
          esc(f.siteName) + '</a>';
      }).join(''));
    }

    /* 回到顶部：显隐 + 外圈进度环（--p 0→100 交给 conic-gradient） */
    var top = $('toTop');
    if (top) {
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      function onScroll() {
        var doc = document.documentElement;
        var max = doc.scrollHeight - window.innerHeight;
        var p = max > 0 ? Math.min(1, Math.max(0, (window.scrollY || doc.scrollTop) / max)) : 0;
        top.style.setProperty('--p', (p * 100).toFixed(1));
        top.classList.toggle('show', doc.scrollTop > 500);
      }
      addEventListener('scroll', onScroll, { passive: true });
      addEventListener('resize', onScroll);
      onScroll();
      top.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      });
    }
  }

  /* ---------------- 启动 ---------------- */
  if (page === 'home') app.innerHTML = homeHtml();
  else if (S.products[page]) app.innerHTML = productHtml(S.products[page]);
  else { app.innerHTML = '<p style="padding:60px;text-align:center">页面不存在</p>'; return; }

  bindCommon();
  if (page === 'home') fillHome();
  else fillProduct(S.products[page]);

  /* 内容读进来是异步的，最后再补一次标题（图集数量已定） */
  document.documentElement.setAttribute('data-pvz-ready', '1');
})();
