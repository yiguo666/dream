(function () {
    var home = document.getElementById('paneHome');
    var products = document.getElementById('paneProducts');
    var crumb = document.getElementById('dwCrumb');
    var gate = document.getElementById('actGate');
    var bar = document.getElementById('actBar');
    var nav = document.querySelector('.dw-nav');
    var TITLES = { home: 'Dream 的空间 · 主页世界', products: 'Dream · 我的空间' };


    var THRESHOLD = 320;
    var acc = 0;
    var armed = true;
    var rearmTimer = 0;

    function navH() { return nav ? nav.offsetHeight : 0; }
    function atTop() { return window.scrollY <= 4; }

    function paint() {
        if (bar) bar.style.width = Math.min(100, (acc / THRESHOLD) * 100).toFixed(1) + '%';
    }

    function enterProducts() {
        armed = false;
        acc = 0;
        paint();
        var y = products.getBoundingClientRect().top + window.scrollY - navH();
        window.scrollTo({ top: y, behavior: 'smooth' });

        clearTimeout(rearmTimer);
        rearmTimer = setTimeout(function () { armed = true; }, 900);
    }


    window.addEventListener('wheel', function (e) {
        if (!armed || e.ctrlKey || e.metaKey) return;
        if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;

        var dy = e.deltaY * (e.deltaMode === 1 ? 33 : (e.deltaMode === 2 ? window.innerHeight : 1));
        if (!atTop()) { if (acc) { acc = 0; paint(); } return; }
        if (dy < 0) { acc = Math.max(0, acc + dy); paint(); return; }
        e.preventDefault();
        acc += dy;
        paint();
        if (acc >= THRESHOLD) enterProducts();
    }, { passive: false });


    function syncCrumb() {
        var st = window.scrollY;
        var inProducts = st > (home ? home.offsetHeight * 0.5 : 420);
        var html = inProducts
            ? '<a href="#home" class="dw-crumb__i" data-jump="home">首页</a>' +
              '<span class="dw-crumb__sep" aria-hidden="true">/</span>' +
              '<span class="dw-crumb__i is-cur">我的空间</span>'
            : '';
        if (crumb && crumb.innerHTML !== html) crumb.innerHTML = html;
        if (document.title !== TITLES[inProducts ? 'products' : 'home']) {
            document.title = TITLES[inProducts ? 'products' : 'home'];
        }
        if (gate) gate.classList.toggle('is-off', st > 40);
        if (atTop() && armed) {  }
    }
    addEventListener('scroll', syncCrumb, { passive: true });


    document.addEventListener('click', function (e) {
        var a = e.target.closest ? e.target.closest('a') : null;
        if (!a) return;
        if (a.getAttribute('data-jump') === 'home' || a.getAttribute('href') === '#home') {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });

    if (gate) gate.addEventListener('click', enterProducts);

    paint();
    syncCrumb();
})();