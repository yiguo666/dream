(function () {
    var de = document.documentElement;
    function syncVH() {
        de.style.setProperty('--vh', (window.innerHeight / 100) + 'px');
        var nav = document.querySelector('.dw-nav');
        de.style.setProperty('--nav-h', (nav ? nav.offsetHeight : 0) + 'px');
    }
    syncVH();
    addEventListener('resize', syncVH);
    addEventListener('orientationchange', syncVH);
    if (document.readyState !== 'loading') syncVH();
    else addEventListener('DOMContentLoaded', syncVH);
})();