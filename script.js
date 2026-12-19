// Gul Sana portfolio: small, dependency-free behaviours.
(function () {
  'use strict';
  var EMAIL = 'gulsana241@gmail.com'; // EDIT: your public email

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  document.documentElement.classList.add('js');

  // Footer year
  var yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();

  // Mobile menu
  var btn = $('#menuBtn'), nav = $('#siteNav');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? 'Close' : 'Menu';
  }
  btn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  $$('#siteNav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  // Reading progress
  var bar = $('#progress'), ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, h.scrollTop / max) : 0) + ')';
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Active section in the menu
  var links = $$('#siteNav a[href^="#"]');
  var sections = links.map(function (a) { return $(a.getAttribute('href')); }).filter(Boolean);
  if (hasIO) {
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) {
          a.setAttribute('aria-current', a.getAttribute('href') === '#' + en.target.id ? 'true' : 'false');
        });
      });
    }, { rootMargin: '-35% 0px -60% 0px' });
    sections.forEach(function (s) { navIO.observe(s); });
  }

  // Reveal on scroll. Content is readable before it runs; the observer only adds the motion.
  var rv = $$('.rv');
  if (hasIO && !reduce) {
    var rvIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); rvIO.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rv.forEach(function (el) { rvIO.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }

  // Hero: count up the figures, and let the glow follow the pointer
  $$('[data-count]').forEach(function (el) {
    var end = parseInt(el.getAttribute('data-count'), 10);
    if (reduce || isNaN(end)) return;
    var start = null, dur = 1300;
    el.textContent = '0';
    function step(t) {
      if (start === null) start = t;
      var p = Math.min(1, (t - start) / dur);
      el.textContent = String(Math.round(end * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(step); else el.textContent = String(end);
    }
    setTimeout(function () { requestAnimationFrame(step); }, 500);
  });
  var hero = $('.hero'), heroBg = $('.hero-bg');
  if (hero && heroBg && !reduce) {
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      heroBg.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      heroBg.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    });
  }

  // Research cycle: the line fills and the stages light up in turn
  var cycle = $('#cycle-list');
  if (cycle) {
    var stages = $$('.stage', cycle);
    stages.forEach(function (s, i) { s.style.setProperty('--i', i); });
    function runCycle() { cycle.classList.add('in'); }
    if (hasIO && !reduce) {
      var cIO = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { runCycle(); cIO.disconnect(); } }, { threshold: 0.35 });
      cIO.observe(cycle);
    } else { runCycle(); }
    stages.forEach(function (s) {
      s.addEventListener('mouseenter', function () { stages.forEach(function (x) { x.classList.remove('on'); }); s.classList.add('on'); });
      s.addEventListener('mouseleave', function () { s.classList.remove('on'); });
    });
  }

  // Method map: terms scatter, then settle into their approach
  var themes = $('#themes'), shuffle = $('#shuffle');
  if (themes) {
    var timer = null;
    function settle(delay) { clearTimeout(timer); timer = setTimeout(function () { themes.classList.remove('is-scattered'); }, delay); }
    if (hasIO && !reduce) {
      var top = themes.getBoundingClientRect().top;
      if (top > window.innerHeight * 0.7) themes.classList.add('is-scattered');
      var tIO = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { settle(350); tIO.disconnect(); }
      }, { threshold: 0.3 });
      tIO.observe(themes);
    }
    if (shuffle) {
      shuffle.addEventListener('click', function () {
        if (reduce) return;
        themes.classList.add('is-scattered');
        settle(1300);
      });
    }
  }

  // Services: "How I work" line draws in
  var steps = $('#steps');
  if (steps) {
    $$('li', steps).forEach(function (li, i) { li.style.setProperty('--k', i); });
    if (hasIO && !reduce) {
      var sIO = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { steps.classList.add('in'); sIO.disconnect(); } }, { threshold: 0.4 });
      sIO.observe(steps);
    } else { steps.classList.add('in'); }
  }

  // Project explorer: one open at a time, arrow keys move between projects
  var explorer = $('#explorer');
  if (explorer) {
    var items = $$('.ex-item', explorer);
    var buttons = items.map(function (it) { return $('button', it); });
    function openItem(i, focus) {
      items.forEach(function (it, k) {
        var on = k === i;
        it.classList.toggle('is-active', on);
        buttons[k].setAttribute('aria-expanded', String(on));
        var panel = $('.ex-panel', it);
        if (on) panel.removeAttribute('hidden'); else panel.setAttribute('hidden', '');
      });
      if (focus) buttons[i].focus();
    }
    buttons.forEach(function (b, i) {
      b.addEventListener('click', function () {
        openItem(i);
        if (window.matchMedia('(max-width: 960px)').matches) {
          var rect = b.getBoundingClientRect();
          if (rect.top < 80) window.scrollTo({ top: window.scrollY + rect.top - 90, behavior: reduce ? 'auto' : 'smooth' });
        }
      });
      b.addEventListener('keydown', function (e) {
        var k = null;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') k = (i + 1) % items.length;
        else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') k = (i - 1 + items.length) % items.length;
        else if (e.key === 'Home') k = 0;
        else if (e.key === 'End') k = items.length - 1;
        if (k !== null) { e.preventDefault(); openItem(k, true); }
      });
    });
  }

  // Methods matrix: highlight row and column
  var table = $('#matrix');
  if (table) {
    var cells = $$('th, td', table);
    var clear = function () { cells.forEach(function (c) { c.classList.remove('hl'); }); };
    $$('tbody td', table).forEach(function (td) {
      td.addEventListener('mouseenter', function () {
        clear();
        var col = td.cellIndex, row = td.parentNode;
        $$('tr', table).forEach(function (tr) { if (tr.cells[col]) tr.cells[col].classList.add('hl'); });
        $$('th, td', row).forEach(function (c) { c.classList.add('hl'); });
      });
    });
    table.addEventListener('mouseleave', clear);
  }

  // Service "Enquire" links preselect the enquiry type
  var typeSel = $('#f-type');
  $$('.enq').forEach(function (a) {
    a.addEventListener('click', function () {
      var t = a.getAttribute('data-type');
      if (t && typeSel) typeSel.value = t;
    });
  });

  // Copy helper (clipboard can be refused, so always show a fallback message)
  function copy(text, statusEl, okMsg) {
    var done = function (ok) { if (statusEl) statusEl.textContent = ok ? okMsg : 'Copy was blocked. Select the text and copy it manually.'; };
    try {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
    } catch (e) { done(false); }
  }

  var copyEmail = $('#copyEmail');
  if (copyEmail) {
    copyEmail.addEventListener('click', function () {
      var original = copyEmail.textContent;
      try {
        navigator.clipboard.writeText(EMAIL).then(function () {
          copyEmail.textContent = 'Copied';
          setTimeout(function () { copyEmail.textContent = original; }, 1800);
        }, function () { copyEmail.textContent = 'Select and copy'; });
      } catch (e) { copyEmail.textContent = 'Select and copy'; }
    });
  }

  // Enquiry form: composes a message you can send from your email app or copy
  var form = $('#enquiry');
  if (form) {
    var err = $('#formError'), result = $('#result'), out = $('#composed'),
        mailBtn = $('#mailtoBtn'), copyMsg = $('#copyMsg'), status = $('#copyStatus');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('#f-name').value.trim(), org = $('#f-org').value.trim(),
          type = $('#f-type').value, msg = $('#f-msg').value.trim();
      if (!name || !msg) {
        err.textContent = 'Please add your name and a short message.';
        err.hidden = false; result.hidden = true;
        (name ? $('#f-msg') : $('#f-name')).focus();
        return;
      }
      err.hidden = true;
      var subject = 'Enquiry: ' + type;
      var body = 'Hello Gul,\n\n' + msg + '\n\nKind regards,\n' + name + (org ? '\n' + org : '');
      out.textContent = 'To: ' + EMAIL + '\nSubject: ' + subject + '\n\n' + body;
      mailBtn.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      status.textContent = '';
      result.hidden = false;
      copyMsg.onclick = function () { copy(out.textContent, status, 'Message copied.'); };
    });
  }
})();
