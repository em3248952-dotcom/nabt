/* التنقل، فلتر النباتات، والحركات */
(function () {
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
    });
  }

  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && items.length) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.1 });
    items.forEach(function (el) { io.observe(el); });
  }

  var counters = document.querySelectorAll('[data-count]');
  if (false && counters.length) {
    var co = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, target = parseFloat(el.dataset.count), suffix = el.dataset.suffix || '', start = null;
        function step(t) {
          if (!start) start = t;
          var p = Math.min((t - start) / 1100, 1);
          el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step); co.unobserve(el);
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { co.observe(el); });
  }

  // فلتر النباتات حسب الضوء
  var filters = document.querySelectorAll('.filter');
  var plants = document.querySelectorAll('[data-light]');
  if (filters.length) {
    filters.forEach(function (f) {
      f.addEventListener('click', function () {
        filters.forEach(function (x) { x.classList.remove('active'); x.setAttribute('aria-pressed', 'false'); });
        f.classList.add('active'); f.setAttribute('aria-pressed', 'true');
        var want = f.dataset.filter;
        plants.forEach(function (p) {
          p.style.display = (want === 'all' || p.dataset.light === want) ? '' : 'none';
        });
      });
    });
  }

  // الدليل الصوتي (صوت المتصفح)
  var speakBtn = document.getElementById('speak-btn');
  var speakText = document.getElementById('speak-text');
  if (speakBtn && speakText) {
    var speaking = false;
    speakBtn.addEventListener('click', function () {
      if (!('speechSynthesis' in window)) { alert('متصفحك لا يدعم القراءة الصوتية.'); return; }
      if (speaking) { window.speechSynthesis.cancel(); speaking = false; speakBtn.textContent = 'استمع إلى الدليل الصوتي'; return; }
      var u = new SpeechSynthesisUtterance(speakText.textContent.trim());
      u.lang = 'ar-SA'; u.rate = 0.95;
      u.onend = function () { speaking = false; speakBtn.textContent = 'استمع إلى الدليل الصوتي'; };
      window.speechSynthesis.speak(u); speaking = true; speakBtn.textContent = 'إيقاف القراءة';
    });
  }
})();

/* شريط التقدم، زر الأعلى، ظل الهيدر */
(function () {
  var bar = document.querySelector('.progress i'), top = document.querySelector('.to-top'), hd = document.querySelector('.site-header');
  function on() {
    var h = document.documentElement, y = h.scrollTop || document.body.scrollTop, m = h.scrollHeight - h.clientHeight;
    if (bar) bar.style.width = (m > 0 ? (y / m) * 100 : 0) + '%';
    if (top) top.classList.toggle('show', y > 500);
    if (hd) hd.classList.toggle('scrolled', y > 8);
  }
  window.addEventListener('scroll', on, { passive: true }); on();
  if (top) top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  // احتياط: أظهر العناصر إن لم يعمل IntersectionObserver
  if (!('IntersectionObserver' in window)) document.querySelectorAll('.reveal').forEach(function (e) { e.style.opacity = 1; });
})();

/* الوضع الليلي + البحث في الدليل */
(function () {
  var b = document.getElementById('theme'), r = document.documentElement;
  function paint() { if (b) b.textContent = r.classList.contains('dark') ? '☀' : '☾'; }
  paint();
  if (b) b.addEventListener('click', function () {
    r.classList.toggle('dark');
    try { localStorage.setItem('nabt-theme', r.classList.contains('dark') ? 'dark' : 'light'); } catch (e) {}
    paint();
  });
  var q = document.getElementById('q'), cnt = document.getElementById('count');
  var cards = document.querySelectorAll('.plants [data-light]');
  if (q && cards.length) {
    var active = 'all';
    function apply() {
      var t = q.value.trim(), n = 0;
      cards.forEach(function (c) {
        var ok = (active === 'all' || c.dataset.light === active) && (!t || c.textContent.indexOf(t) > -1);
        c.style.display = ok ? '' : 'none'; if (ok) n++;
      });
      cnt.textContent = 'عدد النتائج: ' + n + ' من ' + cards.length;
    }
    q.addEventListener('input', apply);
    document.querySelectorAll('.filter').forEach(function (f) {
      f.addEventListener('click', function () { active = f.dataset.filter; setTimeout(apply, 0); });
    });
    apply();
  }
})();
