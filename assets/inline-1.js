function allProducts() {

    return (typeof ALL_SOFTWARES !== 'undefined' && ALL_SOFTWARES.products)
        ? ALL_SOFTWARES.products.filter(function (p) { return p && !p.offline; }) : [];
}
function firstLine(s) {
    return String(s || '').split(/\r?\n/)[0].trim();
}

function leadLine(s) {
    var lines = String(s || '').split(/\r?\n/);
    for (var i = 0; i < lines.length; i++) {
        var l = lines[i].trim().replace(/^[\u2713\u25cf\u00b7\-\s]+/, '');
        if (l.length < 4) continue;
        if (/^(更新说明|更新|新增|修复)[:：]?$/.test(l)) continue;
        return l;
    }
    return '';
}

var PVZ_IDS = ['P733', '650379', '982702'];

function pickWorks(cats, limit) {
    var list = allProducts().filter(function (p) {
        if (PVZ_IDS.indexOf(p.id) >= 0) return false;
        return cats.indexOf(p.category) >= 0;
    });
    list.sort(function (a, b) {
        return (b.isRecommend ? 1 : 0) - (a.isRecommend ? 1 : 0);
    });
    return list.slice(0, limit);
}
var ORIGIN_CAT = '🎯 原创工坊';

var ORIGIN_ALL = allProducts().filter(function (p) { return p.category === ORIGIN_CAT; });


var WALL_SHOW = 3;
var ORIGIN   = pickWorks([ORIGIN_CAT], 1 + WALL_SHOW);

function imgTag(p) {
    return '<img src="' + (p.mainImage || 'logo/default.png') + '" alt="" loading="lazy"'
         + ' onerror="this.onerror=null;this.src=\'logo/default.png\'">';
}
function pad2(n) { return n < 10 ? '0' + n : '' + n; }

function detailHref(p) {
    if (p && p.detailPageType === '自定义模板') {
        var custom = p.customPagePath || p.detailPagePath;
        if (custom) return encodeURI(custom);
    }
    return 'tail.html?id=' + encodeURIComponent(p.id);
}

function renderWall(elId, list, opt) {
    var box = document.getElementById(elId);
    opt = opt || {};
    if (!box) return 0;
    var html = list.map(function (p, i) {
        var em = '';
        if (opt.cat && p.category) {
            var head = p.category.trim().split(/\s+/)[0];
            if (/[^\x00-\x7F]/.test(head)) em = head + ' ';
        }
        var no = opt.no ? '<i class="wk-no">No.' + pad2(opt.no + i) + '</i>' : '';
        return '<a class="wrow" href="' + detailHref(p) + '" target="_blank" rel="noopener noreferrer">'
             +   '<span class="wthumb">' + imgTag(p) + '</span>'
             +   '<span class="wname">' + no + em + p.name + '</span>'
             +   '<span class="wdesc">' + leadLine(p.description) + '</span>'
             +   '<span class="wver">' + (p.version ? 'v' + p.version : '') + '</span>'
             + '</a>';
    }).join('');
    box.innerHTML = html;
    return list.length;
}

(function renderWorkshop() {
    var nc = (typeof ALL_SOFTWARES !== 'undefined' && ALL_SOFTWARES.nowContent)
        ? ALL_SOFTWARES.nowContent : null;

    var plaque = document.getElementById('wkPlaque');
    if (plaque) {
        var years = ((nc && nc.milestones) || []).map(function (m) {
            return parseInt(String(m.date || '').slice(0, 4), 10);
        }).filter(function (y) { return y > 0; });
        var est = years.length ? Math.min.apply(null, years) : '';
        plaque.innerHTML =
              '<span class="wk-seal" aria-hidden="true">造</span>'
            + '<span>'
            +   '<span class="wk-plaque__t">在册 ' + (ORIGIN_ALL.length || ORIGIN.length) + ' 件 · 全部自研</span>'
            +   '<span class="wk-plaque__s">'
            +     (est ? 'EST. ' + est + ' · ' : '') + '独立开发 · 逐件手作'
            +   '</span>'
            + '</span>';
    }

    var feat = document.getElementById('wkFeature');
    var top = ORIGIN[0];
    if (feat && top) {

        var metaParts = [top.version ? 'v' + top.version : '', top.size, top.environment]
            .filter(function (x) { return x && String(x).trim(); });
        function railItem(val, key) {
            return '<span class="wk-rail__i"><b>' + (val || '—') + '</b><i>' + key + '</i></span>';
        }
        feat.href = detailHref(top);
        feat.innerHTML =
              '<span class="wk-feature__img">' + imgTag(top) + '</span>'
            + '<span class="wk-feature__body">'
            +   '<span class="wk-label">本期主推 · No.01</span>'
            +   '<span class="wk-feature__name">' + top.name + '</span>'
            +   '<span class="wk-feature__desc">' + leadLine(top.description) + '</span>'
            +   '<span class="wk-feature__meta">'
            +     metaParts.map(function (x) { return '<i>' + x + '</i>'; }).join('')
            +   '</span>'
            +   '<span class="wk-go">了解这个内容</span>'
            + '</span>'
            + '<span class="wk-feature__rail">'
            +   railItem(top.version ? 'v' + top.version : '', '当前版本')
            +   railItem(top.size, '安装体积')
            +   railItem(top.environment, '运行平台')
            + '</span>';
    } else if (feat) {
        feat.style.display = 'none';
    }


    renderWall('originWall', ORIGIN.slice(1), { no: 2 });

    var creed = document.getElementById('wkCreed');
    if (creed && nc && nc.quotes && nc.quotes.length) {
        var q = nc.quotes.filter(function (x) { return x.attribution === 'Dream'; })[0]
              || nc.quotes[0];
        creed.innerHTML = '“' + q.text + '”<b>— ' + (q.attribution || '') + '</b>';
    }
})();


(function initSay() {
    var btn = document.getElementById('sayBtn');
    var txt = document.getElementById('sayText');
    var meta = document.getElementById('sayMeta');
    if (!btn || !txt) return;

    var nc = (typeof ALL_SOFTWARES !== 'undefined' && ALL_SOFTWARES.nowContent) || {};
    var all = (nc.quotes || []).filter(function (q) { return q && q.text; });
    var poems = all.filter(function (q) { return q.year && q.date; });
    if (!poems.length) poems = all;
    if (!poems.length) { btn.disabled = true; return; }

    function esc(s) {
        return String(s == null ? '' : s).replace(/[<>&"]/g, function (c) {
            return { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c];
        });
    }
    function splitLines(s) {
        return String(s == null ? '' : s).split(/(?:<br\s*\/?>|\n+)/i)
            .map(function (x) { return x.trim(); }).filter(Boolean);
    }

    function twoLineHtml(s) {
        return '“' + String(s == null ? '' : s).split(/(<br\s*\/?>)/i).map(function (part) {
            return /^<br\s*\/?>$/i.test(part) ? '<br>' : esc(part);
        }).join('') + '”';
    }


    var pool = [];
    poems.forEach(function (q) {
        var lines = splitLines(q.text);
        var chunks = [];
        for (var i = 0; i < lines.length; i += 2) {
            var pair = lines.slice(i, i + 2);
            if (pair.length === 1 && i > 0) pair = [lines[i - 1], lines[i]];
            if (pair.length) chunks.push(pair.join('<br>'));
        }
        if (!chunks.length) chunks.push(q.text);
        chunks.forEach(function (t, si) {
            pool.push({
                text: t,
                title: q.title || '随笔',
                year: q.year || '',
                date: q.date || '',
                attribution: q.attribution || '',
                part: si + 1,
                parts: chunks.length
            });
        });
    });
    if (!pool.length) { btn.disabled = true; return; }

    var pos = 0;
    function next() { var q = pool[pos % pool.length]; pos++; return q; }

    function paint(q, animate) {
        txt.innerHTML = twoLineHtml(q.text);
        if (meta) {
            var label = q.title || '随笔';
            if (q.parts > 1) {
                label += ' · ' + (q.part === 1 ? '上' : q.part === q.parts ? '下' : q.part);
            }
            meta.innerHTML = esc(label)
                + (q.year ? ' · <b>' + esc(q.year) + '</b>' : '')
                + (q.date ? ' · ' + esc(q.date) : '')
                + (!q.year && !q.date && q.attribution ? ' · ' + esc(q.attribution) : '');
        }
        if (!animate) return;
        txt.classList.remove('is-in');
        void txt.offsetWidth;
        txt.classList.add('is-in');
    }


    var timer = null;
    function startAuto() {
        if (timer) clearInterval(timer);
        if (pool.length > 1) timer = setInterval(function () { paint(next(), true); }, 18000);
    }
    function stopAuto() { if (timer) { clearInterval(timer); timer = null; } }

    function turn() { paint(next(), true); startAuto(); }

    paint(next(), false);
    startAuto();
    btn.addEventListener('click', turn);
    document.addEventListener('visibilitychange', function () {
        if (document.hidden) stopAuto(); else startAuto();
    });
})();

(function initEgg() {
    var ava = document.getElementById('heroAva');
    var nowEl = document.getElementById('nowDoing');
    if (!ava || !nowEl) return;

    var DOING = [
        { e: '🧘', t: '静心思考' }, { e: '✍️', t: '写作中' },
        { e: '📖', t: '阅读中' },   { e: '💻', t: '编码中' },
        { e: '🎵', t: '听音乐' },   { e: '☕', t: '喝咖啡放空' },
        { e: '🌱', t: '灵感迸发' }, { e: '🚀', t: '专注冲刺' },
        { e: '🌧️', t: '发呆看雨' }, { e: '✨', t: '做白日梦' }
    ];

    var AVATARS = [
        { src: 'logo/dlam.webp', title: '元气满满' }
    ];
    if (typeof DREAM_PROFILE !== 'undefined' && DREAM_PROFILE.avatars && DREAM_PROFILE.avatars.length) {
        AVATARS = DREAM_PROFILE.avatars;
    }
    function pick(src, cur) {
        if (src.length < 2) return src[0];
        var x; do { x = src[Math.floor(Math.random() * src.length)]; } while (x === cur);
        return x;
    }
    function pickAva(curSrc) {
        if (AVATARS.length < 2) return AVATARS[0];
        var x; do { x = AVATARS[Math.floor(Math.random() * AVATARS.length)]; } while (x.src === curSrc);
        return x;
    }
    function rollDoing(cur) {
        var x; do { x = DOING[Math.floor(Math.random() * DOING.length)]; }
        while (DOING.length > 1 && (x.e + ' ' + x.t) === cur);
        return x;
    }

    try {
        var saved = JSON.parse(localStorage.getItem('dream_now_status') || 'null');
        if (saved) {
            if (saved.a && AVATARS.some(function (x) { return x.src === saved.a; })) {
                ava.setAttribute('src', saved.a);
            }
            if (saved.t) {
                nowEl.textContent = '✨ ' + saved.t;
            } else if (saved.d !== undefined && DOING[saved.d]) {
                nowEl.textContent = DOING[saved.d].e + ' ' + DOING[saved.d].t;
            }
        }
    } catch (_) {}

    ava.addEventListener('click', function () {
        var curSrc = ava.getAttribute('src');
        var next = pickAva(curSrc);
        var curTxt = nowEl.textContent;
        var d = rollDoing(curTxt);

        var changed = (next.src !== curSrc);
        ava.setAttribute('src', next.src);

        nowEl.textContent = (changed && next.title) ? ('✨ ' + next.title) : (d.e + ' ' + d.t);
        nowEl.classList.remove('flip');
        void nowEl.offsetWidth;
        nowEl.classList.add('flip');

        if (typeof setForm === 'function') setForm(Math.random() < 0.5 ? 'row' : 'card');
        if (typeof setFrame === 'function') {
            var keys = (typeof FRAMES !== 'undefined') ? FRAMES.map(function (f) { return f.k; }) : [];
            if (keys.length) setFrame(pick(keys, curFrame));
        }
        if (typeof setFont === 'function' && typeof FONTS !== 'undefined') {
            var fks = FONTS.map(function (x) { return x.k; });
            if (fks.length) setFont(pick(fks, typeof curFont !== 'undefined' ? curFont : 'book'));
        }

        try {
            localStorage.setItem('dream_now_status', JSON.stringify({
                a: next.src, d: DOING.indexOf(d), t: (changed && next.title) ? next.title : '',
                f: (typeof curFrame !== 'undefined') ? curFrame : '1',
                w: (typeof curForm !== 'undefined') ? curForm : 'row',
                ft: (typeof curFont !== 'undefined') ? curFont : 'book',
                time: Date.now()
            }));
        } catch (_) {}
    });
})();

(function renderFriends() {
    var box = document.getElementById('friendLinks');
    if (!box) return;
    var list = (typeof ALL_SOFTWARES !== 'undefined' && ALL_SOFTWARES.friendLinks)
        ? ALL_SOFTWARES.friendLinks.filter(function (f) {
            return f.siteName && f.jumpUrl && f.jumpUrl.trim() !== '';
        }) : [];
    if (!list.length) { box.style.display = 'none'; return; }
    box.insertAdjacentHTML('beforeend', list.map(function (f) {
        return '<a href="' + f.jumpUrl + '" target="_blank" rel="noopener noreferrer">'
             + (f.siteName || '友链') + '</a>';
    }).join(''));
})();

if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
            if (e.isIntersecting) {
                e.target.classList.add('in');
                io.unobserve(e.target);
            }
        });
    }, { threshold: .15 });
    Array.prototype.forEach.call(document.querySelectorAll('.wrow'), function (el, i) {
        el.style.setProperty('--in-delay', (i % 8) * 60 + 'ms');
        io.observe(el);
    });
} else {
    Array.prototype.forEach.call(document.querySelectorAll('.wrow'), function (el) {
        el.classList.add('in');
    });
}

setTimeout(function () {
    Array.prototype.forEach.call(document.querySelectorAll('.wrow'), function (el) {
        el.classList.add('in');
    });
}, 6000);

var curForm = 'row';

function setForm(k) {
    curForm = k;
    root.setAttribute('data-works', k);
}

var root = document.documentElement;
var curTone = 'a';

function setTone(k) {
    curTone = k;
    root.setAttribute('data-tone', k);
}

var FONTS = [
    { k: 'book',  n: '书卷 · 衬线标题' },
    { k: 'clean', n: '极简 · 全站无衬线' },
    { k: 'round', n: '圆软 · 圆体' },
    { k: 'kai',   n: '手写 · 楷体标题' }
];
var curFont = 'book';

function setFont(k) {
    curFont = k;
    root.setAttribute('data-font', k);
}

var FRAMES = [
    { k: '1', label: '琉璃环 · 双层反向旋转光环' },
    { k: '2', label: '段位环 · 三层长短刻度（4 主 / 8 中 / 24 短）+ 外圈扫过的光弧' },
    { k: '3', label: '星辉镶边 · 细光环 + 四角四芒星闪烁' },
    { k: '4', label: '双环夹层 · 两环空隙里光点绕圈跑' },
    { k: '5', label: '魔法阵 · 虚线符文环 + 头顶三颗星' },
    { k: '6', label: '段位星辉 · ② 的三层刻度 + ③ 的四角四芒星（合体款）' }
];
var curFrame = '1';

function setFrame(k) {
    var ok = false;
    for (var i = 0; i < FRAMES.length; i++) { if (FRAMES[i].k === k) { ok = true; break; } }
    if (!ok) k = '1';
    curFrame = k;
    root.setAttribute('data-frame', k);
}

setTone('a');
setFrame('1');

setForm('card');
setFont('book');

try {
    var _sv = JSON.parse(localStorage.getItem('dream_now_status') || 'null');
    if (_sv) {
        if (_sv.f)  setFrame(_sv.f);
        if (_sv.w)  setForm(_sv.w);
        if (_sv.ft) setFont(_sv.ft);
    }
} catch (_) {}

(function renderSocialLinks() {
    var box = document.getElementById('socialRow');
    if (!box) return;

    var links = [];
    if (typeof ALL_SOFTWARES !== 'undefined' && ALL_SOFTWARES.socialLinks) {
        links = ALL_SOFTWARES.socialLinks.filter(function (it) {
            return it.enabled === true && it.url && it.url.trim() !== '';
        });
    }
    if (!links.length) { box.style.display = 'none'; return; }

    links.forEach(function (it) {
        var label = it.name || it.platform || '社交链接';
        var a = document.createElement('a');
        a.href = '#';
        a.textContent = it.icon || '🔗';
        a.setAttribute('aria-label', label);
        a.setAttribute('data-tip', label);
        a.dataset.action = it.action || 'link';
        a.dataset.url = it.url;
        box.appendChild(a);
    });

    box.addEventListener('click', function (e) {
        var a = e.target.closest('a');
        if (!a) return;
        e.preventDefault();
        if (a.dataset.action === 'link') {
            window.open(a.dataset.url, '_blank');
        } else {
            copyText(a.dataset.url, a);
        }
    });

    function copyText(text, btn) {
        function flash() {
            btn.classList.add('done');
            clearTimeout(btn._doneTimer);
            btn._doneTimer = setTimeout(function () { btn.classList.remove('done'); }, 1600);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(flash).catch(function () { legacy(text, flash); });
        } else {
            legacy(text, flash);
        }
    }

    function legacy(text, flash) {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); flash(); } catch (err) { }
        document.body.removeChild(ta);
    }
})();