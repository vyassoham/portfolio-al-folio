/* ==========================================================================
   soham.lol — rebuilt on al-folio (Jekyll)
   Vanilla JS for navigation, interactive labs, 404 tools and contact forms.
   ========================================================================== */
(function () {
  'use strict';

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function toNum(v) { var n = parseFloat(v); return Number.isFinite(n) ? n : 0; }

  function fallbackCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (e) { return false; }
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return fallbackCopy(text); });
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function setRangeFill(input) {
    if (!input) return;
    var min = toNum(input.min), max = toNum(input.max), val = toNum(input.value);
    var pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
    input.style.setProperty('--range-fill', Math.max(0, Math.min(100, pct)) + '%');
  }

  /* ---------------------------------------------------------------- header */
  function initScrollUI() {
    var header = $('#site-header');
    var progress = $('#scroll-progress');
    var toTop = $('#to-top');
    var ticking = false;

    function onScroll() {
      var y = window.scrollY || window.pageYOffset || 0;
      if (header) header.classList.toggle('is-scrolled', y > 8);
      if (progress) {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        var p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
        progress.style.transform = 'scaleX(' + p + ')';
      }
      if (toTop) toTop.classList.toggle('is-visible', y > 480);
      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
    }, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    if (toTop) toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    onScroll();
  }

  function initMobileNav() {
    var btn = $('[data-mobile-toggle]');
    var menu = $('#mobile-menu');
    if (!btn || !menu) return;

    function setOpen(open) {
      menu.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
    }
    btn.addEventListener('click', function () { setOpen(menu.hidden); });
    $$('a, button', menu).forEach(function (el) {
      el.addEventListener('click', function () { setOpen(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) setOpen(false);
    });
    document.addEventListener('click', function (e) {
      if (!menu.hidden && !menu.contains(e.target) && !btn.contains(e.target)) setOpen(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 960 && !menu.hidden) setOpen(false);
    });
  }

  /* -------------------------------------------------------- command palette */
  function initPalette() {
    var palette = $('#command-palette');
    if (!palette) return;
    var input = $('#palette-input', palette);
    var results = $('#palette-results', palette);
    var empty = $('.palette__empty', results);
    var links = $$('a[data-search]', results);
    if (!input || !results) return;

    function visibleLinks() { return links.filter(function (a) { return !a.hidden; }); }

    function setActive(el) {
      links.forEach(function (a) { a.classList.remove('is-active'); });
      if (el) {
        el.classList.add('is-active');
        if (el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
      }
    }

    function applyFilter(q) {
      q = (q || '').trim().toLowerCase();
      var terms = q ? q.split(/\s+/) : [];
      var shown = 0;
      links.forEach(function (a) {
        var hay = ((a.dataset.search || '') + ' ' + a.textContent).toLowerCase();
        var match = !terms.length || terms.every(function (t) { return hay.indexOf(t) !== -1; });
        a.hidden = !match;
        if (match) shown++;
      });
      $$('.palette__group', results).forEach(function (g) {
        var n = g.nextElementSibling, has = false;
        while (n && !n.classList.contains('palette__group') && !n.classList.contains('palette__empty')) {
          if (n.tagName === 'A' && !n.hidden) has = true;
          n = n.nextElementSibling;
        }
        g.hidden = !has;
      });
      if (empty) empty.hidden = shown > 0;
      setActive(visibleLinks()[0] || null);
    }

    function open() {
      palette.hidden = false;
      document.body.style.overflow = 'hidden';
      input.value = '';
      applyFilter('');
      setTimeout(function () { input.focus(); }, 20);
    }
    function close() {
      palette.hidden = true;
      document.body.style.overflow = '';
    }

    $$('[data-open-palette]').forEach(function (b) { b.addEventListener('click', open); });
    $$('[data-close-palette]').forEach(function (b) { b.addEventListener('click', close); });
    input.addEventListener('input', function () { applyFilter(input.value); });
    input.addEventListener('keydown', function (e) {
      var v = visibleLinks();
      var cur = $('.is-active', results);
      var idx = v.indexOf(cur);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (v.length) setActive(v[(idx + 1) % v.length]);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (v.length) setActive(v[(idx - 1 + v.length) % v.length]);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        var target = cur || v[0];
        if (target) window.location.href = target.getAttribute('href');
      } else if (e.key === 'Escape') {
        close();
      }
    });
    document.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (palette.hidden) open(); else close();
      } else if (e.key === 'Escape' && !palette.hidden) {
        close();
      }
    });
    links.forEach(function (a) {
      a.addEventListener('mouseenter', function () { setActive(a); });
    });
  }

  /* ----------------------------------------------------------- station rail */
  function initStationRail() {
    var links = $$('[data-rail-link]');
    var stations = $$('[data-station]');
    if (!links.length || !stations.length) return;
    var ticking = false;

    function setActive(id) {
      links.forEach(function (a) { a.classList.toggle('is-active', a.dataset.railLink === id); });
    }
    function update() {
      var mid = window.scrollY + window.innerHeight * 0.45;
      var current = stations[0];
      stations.forEach(function (s) { if (s.offsetTop <= mid) current = s; });
      if (current) setActive(current.id);
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* -------------------------------------------------------- filters/readouts */
  function initFilters() {
    var buttons = $$('[data-filter]');
    var cards = $$('[data-project-card]');
    if (!buttons.length || !cards.length) return;

    function renderCounts() {
      var visible = cards.filter(function (c) { return !c.hidden; }).length;
      $$('[data-filter-count]').forEach(function (el) {
        el.textContent = pad2(visible) + ' / ' + pad2(cards.length) + ' modules';
      });
    }
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var filter = btn.dataset.filter || 'all';
        buttons.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', String(on));
        });
        cards.forEach(function (c) {
          var show = filter === 'all' || c.dataset.category === filter;
          c.hidden = !show;
        });
        renderCounts();
      });
    });
    renderCounts();
  }

  function initReadouts() {
    $$('[data-readout-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('aria-controls');
        var panel = id ? document.getElementById(id) : null;
        if (!panel) {
          var card = btn.closest('[data-project-card]');
          if (card) panel = $('[data-readout]', card);
        }
        if (!panel) return;
        var open = panel.hidden;
        panel.hidden = !open;
        btn.setAttribute('aria-expanded', String(open));
      });
    });

    $$('.js-spec-toggle').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var panel = document.getElementById(btn.dataset.target || '');
        if (!panel) return;
        var open = panel.hidden;
        panel.hidden = !open;
        btn.setAttribute('aria-expanded', String(open));
        var label = $('[data-spec-label]', btn);
        if (label) label.textContent = open ? 'Hide Spec' : 'Arch Spec';
      });
    });
  }

  /* --------------------------------------------------------- PR inspector */
  function initInspector() {
    var cards = $$('[data-pr-card]');
    var inspector = $('[data-inspector]');
    if (!cards.length || !inspector) return;

    function select(card) {
      cards.forEach(function (c) {
        var on = c === card;
        c.classList.toggle('is-selected', on);
        c.setAttribute('aria-pressed', String(on));
      });
      var title = $('[data-inspector-title]', inspector);
      if (title) title.textContent = card.dataset.prTitle || '';
      var link = $('[data-inspector-link]', inspector);
      if (link) link.href = card.dataset.prUrl || '#';
      var verify = $('[data-inspector-verify]', inspector);
      if (verify) verify.textContent = card.dataset.prVerify || 'Verified';
      var before = $('[data-inspector-before]', inspector);
      if (before) before.textContent = card.dataset.prBefore || '';
      var after = $('[data-inspector-after]', inspector);
      if (after) after.textContent = card.dataset.prAfter || '';
    }

    cards.forEach(function (card) {
      card.addEventListener('click', function (e) {
        if (e.target.closest('a')) return;
        select(card);
      });
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          if (e.target.closest('a')) return;
          e.preventDefault();
          select(card);
        }
      });
    });
  }

  /* ------------------------------------------------------- clipboard buttons */
  function flashLabel(el, text, ms) {
    if (!el) return;
    var orig = el.dataset.orig || el.textContent;
    el.dataset.orig = orig;
    el.textContent = text;
    setTimeout(function () { el.textContent = orig; }, ms || 1800);
  }

  function initClipboard() {
    $$('.js-copy-email, button[data-email]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var email = btn.dataset.email || 'hello@soham.lol';
        copyText(email).then(function (ok) {
          var label = $('[data-copy-label]', btn) || btn;
          flashLabel(label, ok ? 'Copied ✓' : 'Copy failed');
        });
      });
    });

    $$('.js-copy-url').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var url = btn.dataset.url || window.location.href;
        copyText(url).then(function (ok) { flashLabel(btn, ok ? 'Copied!' : 'Copy failed'); });
      });
    });

    $$('.js-copy-text').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = document.getElementById(btn.dataset.copyTarget || '');
        if (!target) return;
        copyText(target.textContent.trim()).then(function (ok) {
          flashLabel(btn, ok ? 'Copied!' : 'Copy failed');
        });
      });
    });

    $$('.js-toggle-bibtex').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var box = btn.closest('.citation-box') || document;
        var pre = box.querySelector('#bibtex-block, .citation-box__bibtex');
        if (!pre) return;
        var show = pre.hidden;
        pre.hidden = !show;
        btn.textContent = show ? 'Hide BibTeX' : 'Show BibTeX';
        btn.setAttribute('aria-expanded', String(show));
      });
    });
  }

  /* ------------------------------------------------------------ contact forms */
  function initContactForms() {
    $$('.js-contact-form').forEach(function (form) {
      var msg = form.querySelector('textarea[name="message"]');
      var count = form.querySelector('[data-char-count]');
      var status = form.querySelector('.form-status');

      function setCount() {
        if (msg && count) count.textContent = msg.value.length + ' chars';
      }
      if (msg) {
        msg.addEventListener('input', setCount);
        setCount();
      }

      function setError(name, text) {
        var input = form.querySelector('[name="' + name + '"]');
        var wrap = input ? input.closest('.field') : null;
        if (wrap) wrap.classList.toggle('has-error', !!text);
        var span = form.querySelector('[data-error-for="' + name + '"]');
        if (span) span.textContent = text || '';
      }

      function validate() {
        var nameEl = form.querySelector('[name="name"]');
        var emailEl = form.querySelector('[name="email"]');
        var msgEl = form.querySelector('[name="message"]');
        var n = (nameEl && nameEl.value || '').trim();
        var em = (emailEl && emailEl.value || '').trim();
        var m = (msgEl && msgEl.value || '').trim();
        var ok = true;
        setError('name', '');
        setError('email', '');
        setError('message', '');
        if (!n) { setError('name', 'Enter your name or organization.'); ok = false; }
        if (!em || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { setError('email', 'Enter a valid email address.'); ok = false; }
        if (!m) { setError('message', 'Write a brief message.'); ok = false; }
        return ok;
      }

      function draftPayload() {
        var name = (form.querySelector('[name="name"]') || {}).value || '';
        var email = (form.querySelector('[name="email"]') || {}).value || '';
        var subject = (form.querySelector('[name="subject"]') || {}).value || 'General / hello';
        var message = (form.querySelector('[name="message"]') || {}).value || '';
        var ref = 'IITJ-' + Math.random().toString(36).slice(2, 8).toUpperCase();
        return {
          name: name.trim(),
          email: email.trim(),
          subject: subject,
          message: message.trim(),
          ref: ref
        };
      }

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!validate()) {
          if (status) {
            status.textContent = 'Please fix the highlighted fields.';
            status.classList.add('is-error');
          }
          return;
        }
        var d = draftPayload();
        var subject = '[' + d.subject + '] Note from ' + d.name;
        var body = 'From: ' + d.name + ' (' + d.email + ')\nTopic: ' + d.subject +
          '\nReference: ' + d.ref + '\n\nMessage:\n' + d.message +
          '\n\n---\nDispatched via soham.lol';
        if (status) {
          status.classList.remove('is-error');
          status.textContent = 'Opening your mail app with draft ' + d.ref + '…';
        }
        window.location.href = 'mailto:hello@soham.lol?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      });

      var copyBtn = form.querySelector('[data-copy-draft]');
      if (copyBtn) {
        copyBtn.addEventListener('click', function () {
          var d = draftPayload();
          var draft = 'From: ' + d.name + ' (' + d.email + ')\nTopic: ' + d.subject +
            '\nReference: ' + d.ref + '\n\nMessage:\n' + d.message;
          copyText(draft).then(function (ok) {
            if (status) {
              status.classList.remove('is-error');
              status.textContent = ok ? 'Draft copied to clipboard.' : 'Could not copy the draft.';
              if (!ok) status.classList.add('is-error');
            }
            var label = $('span', copyBtn) || copyBtn;
            if (ok) flashLabel(label, 'Copied ✓');
          });
        });
      }
    });
  }

  /* ------------------------------------------------------------------ labs */
  function initLabs() {
    var tabs = $$('[data-lab-tab]');
    var panels = $$('[data-lab-panel]');
    if (!tabs.length || !panels.length) return;

    function activate(name, updateHash) {
      var tab = tabs.filter(function (t) { return t.dataset.labTab === name; })[0] || tabs[0];
      if (!tab) return;
      var key = tab.dataset.labTab;
      tabs.forEach(function (t) {
        var on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      panels.forEach(function (p) { p.hidden = p.dataset.labPanel !== key; });
      if (updateHash && window.history && history.replaceState) {
        var base = location.pathname + location.search;
        history.replaceState(null, '', key === 'sympy' ? base : base + '#' + key);
      }
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { activate(tab.dataset.labTab, true); });
      tab.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          var next = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
          next.focus();
          activate(next.dataset.labTab, true);
        }
      });
    });

    function fromHash() {
      var h = (location.hash || '').replace('#', '');
      if (['sympy', 'security', 'ratelimit'].indexOf(h) !== -1) {
        activate(h, false);
        var stage = $('.lab-stage');
        if (stage && stage.scrollIntoView) stage.scrollIntoView({ block: 'start' });
      } else if (h === 'tts') {
        var tts = $('#tts');
        if (tts && tts.scrollIntoView) tts.scrollIntoView({ block: 'start' });
      }
    }
    window.addEventListener('hashchange', fromHash);
    if (location.hash) fromHash();
  }

  function initSympyLab() {
    var presetBtns = $$('[data-lab-preset]');
    var inputs = $$('[data-matrix]');
    var grid = $('[data-kron-grid]');
    if (!presetBtns.length && !grid) return;

    var PRESETS = {
      quantum: {
        A: [[0, 1], [1, 0]],
        B: [[1, 0], [0, -1]],
        note: '2-Qubit quantum spin entanglement tensor. tr(σx)=0, tr(σz)=0 ⟹ tr(σx ⊗ σz)=0.'
      },
      matrixunit: {
        A: [[1, 0], [0, 1]],
        B: [[0, 1], [0, 0]],
        note: 'Elementary matrix unit test (PR #31010). tr(E₁,₂)=0, tr(I₂)=2 ⟹ tr(I₂ ⊗ E₁,₂)=0.'
      },
      triangular: {
        A: [[2, 1], [0, 3]],
        B: [[1, 4], [0, 1]],
        note: 'General upper triangular Kronecker product. tr(A)=5, tr(B)=2 ⟹ tr(A ⊗ B)=10.'
      },
      zeromatrix: {
        A: [[1, 2], [3, 4]],
        B: [[0, 0], [0, 0]],
        note: 'Tests zero tensor collapse from PR #31207 (Merged by S.Y. Lee). Canonicalizes to 0₄.'
      }
    };

    function readMatrix(which, fallback) {
      var mat = [[0, 0], [0, 0]];
      var found = false;
      $$('[data-matrix="' + which + '"]').forEach(function (inp) {
        var r = parseInt(inp.dataset.row, 10) || 0;
        var c = parseInt(inp.dataset.col, 10) || 0;
        if (mat[r] && typeof mat[r][c] === 'number') mat[r][c] = toNum(inp.value);
        found = true;
      });
      return found ? mat : (fallback || mat);
    }

    function setMatrix(which, mat) {
      $$('[data-matrix="' + which + '"]').forEach(function (inp) {
        var r = parseInt(inp.dataset.row, 10) || 0;
        var c = parseInt(inp.dataset.col, 10) || 0;
        if (mat[r] && typeof mat[r][c] === 'number') inp.value = mat[r][c];
      });
    }

    function setText(sel, text) {
      $$(sel).forEach(function (el) { el.textContent = text; });
    }

    function render() {
      var A = readMatrix('A');
      var B = readMatrix('B');
      var trA = A[0][0] + A[1][1];
      var trB = B[0][0] + B[1][1];
      var trK = trA * trB;

      setText('[data-matrix-trace="A"]', 'tr(A) = ' + trA);
      setText('[data-matrix-trace="B"]', 'tr(B) = ' + trB);
      setText('[data-tr-kron]', String(trK));
      setText('[data-tr-a]', String(trA));
      setText('[data-tr-b]', String(trB));
      setText('[data-tr-prod]', String(trK));

      if (grid) {
        grid.innerHTML = '';
        for (var row = 0; row < 4; row++) {
          for (var col = 0; col < 4; col++) {
            var i = Math.floor(row / 2), k = row % 2;
            var j = Math.floor(col / 2), l = col % 2;
            var val = A[i][j] * B[k][l];
            var cell = document.createElement('div');
            cell.className = 'kron-cell' + (row === col ? ' is-diag' : '');
            var idx = document.createElement('span');
            idx.textContent = '[' + row + ',' + col + ']';
            var strong = document.createElement('strong');
            strong.textContent = String(val);
            cell.appendChild(idx);
            cell.appendChild(strong);
            (function (rr, cc, ai, aj, bk, bl, av, bv, value, el) {
              el.addEventListener('mouseenter', function () {
                el.classList.add('is-hover');
                var derive = $('[data-kron-derivation]');
                if (derive) {
                  derive.textContent = 'M[' + rr + ',' + cc + '] = A[' + ai + ',' + aj + '] · B[' + bk + ',' + bl +
                    '] = ' + av + ' × ' + bv + ' = ' + value;
                }
              });
              el.addEventListener('mouseleave', function () { el.classList.remove('is-hover'); });
            })(row, col, i, j, k, l, A[i][j], B[k][l], val, cell);
            grid.appendChild(cell);
          }
        }
      }
    }

    function updatePower() {
      var power = $('[data-lab-power]');
      if (!power) return;
      var p = toNum(power.value);
      setText('[data-power-val]', String(p));
      setText('[data-power-exp]', String(p));
      setRangeFill(power);
    }

    function applyPreset(key) {
      var p = PRESETS[key];
      if (!p) return;
      setMatrix('A', p.A);
      setMatrix('B', p.B);
      var note = $('[data-matrix-note]');
      if (note) note.innerHTML = '<span aria-hidden="true">💡</span> <strong>Live Identity:</strong> ' + p.note;
      presetBtns.forEach(function (b) {
        var on = b.dataset.labPreset === key;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      render();
    }

    presetBtns.forEach(function (b) {
      b.addEventListener('click', function () { applyPreset(b.dataset.labPreset); });
    });
    inputs.forEach(function (inp) {
      inp.addEventListener('input', function () {
        presetBtns.forEach(function (b) {
          b.classList.remove('is-active');
          b.setAttribute('aria-pressed', 'false');
        });
        render();
      });
    });

    var power = $('[data-lab-power]');
    if (power) power.addEventListener('input', updatePower);
    updatePower();
    render();

    var copyBtn = $('[data-copy-sympy]');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var A = readMatrix('A');
        var B = readMatrix('B');
        var p = power ? toNum(power.value) : 2;
        var code = '# Verified with SymPy 1.14 / Python 3.12\n' +
          'from sympy import Matrix\n' +
          'from sympy.matrices.expressions import KroneckerProduct\n\n' +
          '# Factors A and B\n' +
          'A = Matrix([' + JSON.stringify(A[0]) + ', ' + JSON.stringify(A[1]) + '])\n' +
          'B = Matrix([' + JSON.stringify(B[0]) + ', ' + JSON.stringify(B[1]) + '])\n\n' +
          'kp = KroneckerProduct(A, B)\n\n' +
          '# 1. Exact Trace Identity Verification (PR #31011):\n' +
          'assert kp.trace().doit() == A.trace() * B.trace()\n\n' +
          '# 2. Mixed-Product Integer Power Distribution (PR #31284):\n' +
          '# (A ⊗ B)^' + p + ' == A^' + p + ' ⊗ B^' + p + '\n' +
          'assert (kp ** ' + p + ') == KroneckerProduct(A ** ' + p + ', B ** ' + p + ')\n' +
          'print("SymPy Algebraic Identities: VERIFIED PASS")';
        copyText(code).then(function (ok) {
          var label = $('[data-copy-sympy-label]') || $('span', copyBtn);
          flashLabel(label, ok ? 'Copied ✓' : 'Copy failed');
        });
      });
    }
  }

  /* ------------------------------------------------------ entropy model */
  var COMMON_BASES = [
    'password', 'passw0rd', 'admin', 'administrator', 'qwerty', 'letmein',
    'welcome', 'iloveyou', 'monkey', 'dragon', 'login', 'root', 'guest',
    'football', 'master', 'abc', 'test', 'changeme', 'secret'
  ];

  function formatDuration(log10Seconds) {
    var seconds = Math.pow(10, log10Seconds);
    if (log10Seconds < -3) return '< 1 millisecond (instant)';
    if (seconds < 1) return Math.max(1, Math.round(seconds * 1000)) + ' ms';
    if (seconds < 60) return seconds.toFixed(seconds < 10 ? 1 : 0) + ' seconds';
    if (seconds < 3600) return Math.round(seconds / 60) + ' minutes';
    if (seconds < 86400) return Math.round(seconds / 3600) + ' hours';
    if (seconds < 86400 * 365) return Math.round(seconds / 86400) + ' days';
    var log10Years = log10Seconds - Math.log10(86400 * 365);
    if (log10Years < 6) return Math.round(Math.pow(10, log10Years)).toLocaleString('en-US') + ' years';
    var exp = Math.floor(log10Years);
    var mantissa = Math.pow(10, log10Years - exp);
    return '~' + mantissa.toFixed(1) + ' × 10^' + exp + ' years';
  }

  function hasCommonPattern(pw) {
    var base = pw.toLowerCase().replace(/[^a-z]/g, '');
    if (!base) return /^(?:0123456789|123456789|12345678|1234567|123456|12345)$/.test(pw);
    return COMMON_BASES.some(function (w) {
      return base === w || (base.indexOf(w) === 0 && base.length - w.length <= 3);
    });
  }

  function analyzePassword(pw) {
    var poolLabels = [];
    var pool = 0;
    if (/[a-z]/.test(pw)) { pool += 26; poolLabels.push('Lowercase'); }
    if (/[A-Z]/.test(pw)) { pool += 26; poolLabels.push('Uppercase'); }
    if (/[0-9]/.test(pw)) { pool += 10; poolLabels.push('Digits'); }
    if (/[^a-zA-Z0-9]/.test(pw)) { pool += 32; poolLabels.push('Symbols'); }

    var length = pw.length;
    if (length === 0 || pool === 0) {
      return {
        length: length, poolLabels: poolLabels, entropyBits: 0,
        level: 'None', levelClass: 'is-none', barWidth: 2, commonPattern: false
      };
    }
    var commonPattern = hasCommonPattern(pw);
    var bruteBits = length * Math.log2(pool);
    var entropyBits = Math.round(commonPattern ? Math.min(bruteBits, 28) : bruteBits);

    var level, levelClass, barWidth;
    if (entropyBits < 40) {
      level = 'Critical Vulnerability'; levelClass = 'is-critical'; barWidth = 20;
    } else if (entropyBits < 64) {
      level = 'Weak'; levelClass = 'is-weak'; barWidth = 45;
    } else if (entropyBits < 80) {
      level = 'Moderate'; levelClass = 'is-moderate'; barWidth = 65;
    } else if (entropyBits < 128) {
      level = 'Strong'; levelClass = 'is-strong'; barWidth = 85;
    } else {
      level = 'Quantum-Resistant'; levelClass = 'is-quantum'; barWidth = 100;
    }
    return {
      length: length, poolLabels: poolLabels, entropyBits: entropyBits,
      level: level, levelClass: levelClass, barWidth: barWidth, commonPattern: commonPattern
    };
  }

  function shannonEntropy(str) {
    if (!str) return { bitsPerChar: 0, totalBits: 0, distribution: [] };
    var counts = {};
    for (var i = 0; i < str.length; i++) {
      var ch = str[i];
      counts[ch] = (counts[ch] || 0) + 1;
    }
    var len = str.length;
    var shannon = 0;
    var dist = [];
    Object.keys(counts).forEach(function (ch) {
      var p = counts[ch] / len;
      shannon -= p * Math.log2(p);
      dist.push({ char: ch, count: counts[ch], pct: Math.round(p * 100) });
    });
    dist.sort(function (a, b) { return b.count - a.count; });
    return {
      bitsPerChar: Number(shannon.toFixed(3)),
      totalBits: Math.round(shannon * len),
      distribution: dist.slice(0, 6)
    };
  }

  function computeHardwareCrackTimes(entropyBits) {
    var log10Keys = (entropyBits - 1) * Math.log10(2);
    var groverLog10Keys = (entropyBits / 2) * Math.log10(2);
    return {
      cpu: formatDuration(log10Keys - 7),
      rtx4090: formatDuration(log10Keys - 11),
      h100Cluster: formatDuration(log10Keys - 13),
      quantumGrover: formatDuration(groverLog10Keys - 9)
    };
  }

  function initEntropyLab() {
    var input = $('[data-password-input]');
    if (!input) return;
    var freqWrap = $('[data-char-freq]');

    function setCheck(sel, text, cls) {
      var el = $(sel);
      if (!el) return;
      el.textContent = text;
      el.className = cls;
    }

    function render() {
      var pw = input.value || '';
      var analysis = analyzePassword(pw);
      var shannon = shannonEntropy(pw);
      var times = computeHardwareCrackTimes(analysis.entropyBits);

      var lenEl = $('[data-password-length]');
      if (lenEl) lenEl.textContent = String(analysis.length);
      var poolEl = $('[data-pool-labels]');
      if (poolEl) poolEl.textContent = analysis.poolLabels.length ? analysis.poolLabels.join(' + ') : 'Empty';

      var levelEl = $('[data-strength-level]');
      if (levelEl) {
        levelEl.textContent = analysis.level;
        levelEl.className = analysis.levelClass;
      }
      var bar = $('[data-strength-bar]');
      if (bar) {
        bar.className = 'strength-meter__bar ' + analysis.levelClass;
        bar.style.width = analysis.barWidth + '%';
      }

      var shBits = $('[data-shannon-bits]');
      if (shBits) shBits.textContent = 'H(X) = ' + shannon.bitsPerChar.toFixed(3) + ' bits/char';

      if (freqWrap) {
        freqWrap.innerHTML = '';
        var items = shannon.distribution.length ? shannon.distribution : [
          { char: '·', pct: 0 }, { char: '·', pct: 0 }, { char: '·', pct: 0 },
          { char: '·', pct: 0 }, { char: '·', pct: 0 }, { char: '·', pct: 0 }
        ];
        items.forEach(function (item) {
          var cell = document.createElement('div');
          cell.className = 'freq-cell';
          var strong = document.createElement('strong');
          strong.textContent = item.char === ' ' ? '␣' : item.char;
          var span = document.createElement('span');
          span.textContent = item.pct + '%';
          cell.appendChild(strong);
          cell.appendChild(span);
          freqWrap.appendChild(cell);
        });
      }

      setCheck('[data-check-length]', analysis.length >= 8 ? 'PASS ✓' : 'FAIL ✗', analysis.length >= 8 ? 'is-good' : 'is-bad');
      setCheck('[data-check-dict]', analysis.commonPattern ? 'FLAGGED ✗' : 'CLEAN ✓', analysis.commonPattern ? 'is-bad' : 'is-good');
      setCheck('[data-check-density]', shannon.bitsPerChar.toFixed(2) + ' b/c', shannon.bitsPerChar >= 3 ? 'is-good' : 'is-warn');
      setCheck('[data-check-grover]', analysis.entropyBits >= 128 ? 'IMMUNE' : 'SUB-128', analysis.entropyBits >= 128 ? 'is-good' : 'is-accent');

      var bitsEl = $('[data-entropy-bits]');
      if (bitsEl) bitsEl.textContent = String(analysis.entropyBits);
      var cpu = $('[data-crack-cpu]');
      if (cpu) cpu.textContent = times.cpu;
      var rtx = $('[data-crack-rtx]');
      if (rtx) rtx.textContent = times.rtx4090;
      var h100 = $('[data-crack-h100]');
      if (h100) h100.textContent = times.h100Cluster;
      var grover = $('[data-crack-grover]');
      if (grover) grover.textContent = times.quantumGrover;
    }

    input.addEventListener('input', render);
    $$('[data-password-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        input.value = btn.dataset.passwordPreset || '';
        render();
      });
    });
    render();
  }

  function initRateLimiter() {
    var sendBtn = $('[data-rl-send]');
    if (!sendBtn && !$('[data-rl-reset]')) return;

    var CAPACITY = 5;
    var WINDOW = 6000;
    var timestamps = [];
    var allowed = 0;
    var blocked = 0;
    var last = {
      status: 200,
      message: '200 OK — Ready. Atomic Lua sliding-window script initialized on Redis cluster.',
      timestamp: 'Ready',
      latencyMs: 0.32
    };
    var timer = null;

    function q(sel) { return $(sel); }

    function render() {
      var now = Date.now();
      timestamps = timestamps.filter(function (ts) { return ts > now - WINDOW; });
      var n = timestamps.length;

      var slots = q('[data-rl-slots]');
      if (slots) slots.textContent = n + ' / ' + CAPACITY + ' Slots';
      var bar = q('[data-rl-window-bar]');
      if (bar) {
        bar.style.width = Math.min(100, (n / CAPACITY) * 100) + '%';
        bar.classList.toggle('is-full', n >= CAPACITY);
        bar.classList.toggle('is-blocked', last.status === 429 && n >= CAPACITY);
      }
      var allowedEl = q('[data-rl-allowed]');
      if (allowedEl) allowedEl.textContent = String(allowed);
      var blockedEl = q('[data-rl-blocked]');
      if (blockedEl) blockedEl.textContent = String(blocked);
      var latency = q('[data-rl-latency]');
      if (latency) latency.textContent = (Number.isFinite(last.latencyMs) ? last.latencyMs : 0).toFixed(2);
      var evalTs = q('[data-rl-eval-ts]');
      if (evalTs) evalTs.textContent = last.timestamp;
      var statusEl = q('[data-rl-status]');
      if (statusEl) statusEl.textContent = String(last.status);
      var statusTime = q('[data-rl-status-time]');
      if (statusTime) statusTime.textContent = last.timestamp;
      var message = q('[data-rl-message]');
      if (message) message.textContent = last.message;
      var statusBox = q('[data-rl-status-box]');
      if (statusBox) {
        statusBox.classList.toggle('is-blocked', last.status === 429);
        statusBox.classList.toggle('is-ok', last.status === 200);
      }
      var active = q('[data-rl-active]');
      if (active) active.textContent = String(n);
      var step3cmd = q('[data-rl-step3-cmd]');
      if (step3cmd) step3cmd.textContent = last.status === 429 ? 'DROP' : 'ZADD';
      var step3detail = q('[data-rl-step3-detail]');
      if (step3detail) {
        step3detail.textContent = last.status === 429
          ? 'ip:client_102 rejected (429, no write)'
          : 'ip:client_102 <now> <uuid>';
      }

      var recent = timestamps.filter(function (ts) { return ts > now - 2500; }).length;
      var high = recent >= 4;
      var classifier = q('[data-rl-classifier]');
      if (classifier) classifier.textContent = high ? 'Botnet / High-Velocity' : 'Normal User';
      var risk = high ? 94 : Math.min(recent * 18, 45);
      var riskEl = q('[data-rl-risk]');
      if (riskEl) riskEl.textContent = 'Risk: ' + risk + '%';
      var anomalyRow = $('.anomaly-row');
      if (anomalyRow) anomalyRow.classList.toggle('is-anomaly', high);
    }

    function sendPacket() {
      var now = Date.now();
      timestamps = timestamps.filter(function (ts) { return ts > now - WINDOW; });
      var latency = Number((0.28 + Math.random() * 0.18).toFixed(2));
      var time = new Date().toLocaleTimeString();
      if (timestamps.length < CAPACITY) {
        timestamps.push(now);
        allowed += 1;
        last = {
          status: 200,
          message: '200 OK — Authorized. Window occupancy: ' + timestamps.length + '/' + CAPACITY + '. ZADD timestamp recorded.',
          timestamp: time,
          latencyMs: latency
        };
      } else {
        blocked += 1;
        var oldest = timestamps[0];
        var wait = Math.max(1, Math.ceil((oldest + WINDOW - now) / 1000));
        last = {
          status: 429,
          message: '429 TOO MANY REQUESTS — Atomic Lua threshold exceeded! Retry-After: ' + wait + 's. Lock-free drop.',
          timestamp: time,
          latencyMs: latency
        };
      }
      render();
    }

    function stopTimer() {
      if (timer) { clearInterval(timer); timer = null; }
    }

    sendBtn.addEventListener('click', sendPacket);
    var burstBtn = $('[data-rl-burst]');
    if (burstBtn) {
      burstBtn.addEventListener('click', function () {
        stopTimer();
        var count = 0;
        timer = setInterval(function () {
          sendPacket();
          count += 1;
          if (count >= 12) stopTimer();
        }, 70);
      });
    }
    var organicBtn = $('[data-rl-organic]');
    if (organicBtn) {
      organicBtn.addEventListener('click', function () {
        stopTimer();
        var count = 0;
        timer = setInterval(function () {
          sendPacket();
          count += 1;
          if (count >= 3) stopTimer();
        }, 1100);
      });
    }
    var resetBtn = $('[data-rl-reset]');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        stopTimer();
        timestamps = [];
        allowed = 0;
        blocked = 0;
        last = {
          status: 200,
          message: 'Rate limiter state flushed. Redis ZSET sliding window cleared (5 req / 6 sec).',
          timestamp: new Date().toLocaleTimeString(),
          latencyMs: 0.25
        };
        render();
      });
    }

    setInterval(render, 500);
    render();
  }

  function initTTS() {
    var cards = $$('[data-tts]');
    if (!cards.length) return;
    var activeController = null;

    cards.forEach(function (card) {
      var btn = $('[data-tts-toggle]', card);
      if (!btn) return;
      var progress = $('[data-tts-progress]', card);
      var timeEl = $('[data-tts-time]', card);
      var phrase = 'Neural TTS acoustic pipeline initialized. Synthesized for Soham Vyas, Indian Institute of Technology Jodhpur.';
      var audioObj = null;
      var playing = false;
      var timer = null;
      var durationSec = 7;

      function stop() {
        playing = false;
        card.classList.remove('is-playing');
        if (timer) { clearInterval(timer); timer = null; }
        if (audioObj) {
          try { audioObj.pause(); audioObj.currentTime = 0; } catch (e) {}
        }
        if (window.speechSynthesis) {
          try { window.speechSynthesis.cancel(); } catch (e) {}
        }
        if (progress) progress.style.width = '0%';
        if (timeEl) timeEl.textContent = '0:00 / 0:0' + durationSec;
        btn.setAttribute('aria-label', 'Play voice sample');
        if (activeController === controller) activeController = null;
      }

      function start() {
        var prev = activeController;
        if (prev && prev !== controller) prev.stop();
        activeController = controller;

        var hasSpeech = 'speechSynthesis' in window;
        durationSec = hasSpeech ? 7 : 3;
        playing = true;
        card.classList.add('is-playing');
        btn.setAttribute('aria-label', 'Pause voice sample');
        if (progress) progress.style.width = '0%';

        try {
          if (typeof Audio !== 'undefined') {
            if (!audioObj) {
              audioObj = new Audio('/assets/neural-sample.wav');
              audioObj.volume = 0.4;
            }
            audioObj.currentTime = 0;
            var p = audioObj.play();
            if (p && p.catch) p.catch(function () {});
          }
        } catch (e) {}

        if (hasSpeech) {
          try {
            window.speechSynthesis.cancel();
            var u = new SpeechSynthesisUtterance(phrase);
            u.rate = 0.98;
            u.pitch = 1.05;
            var voices = window.speechSynthesis.getVoices();
            var hv = voices.filter(function (v) {
              return v.lang.indexOf('en') === 0 && (
                v.name.indexOf('Natural') !== -1 || v.name.indexOf('Google') !== -1 ||
                v.name.indexOf('Neural') !== -1 || v.name.indexOf('Samantha') !== -1 ||
                v.name.indexOf('Daniel') !== -1
              );
            })[0];
            if (hv) u.voice = hv;
            u.onend = stop;
            u.onerror = stop;
            window.speechSynthesis.speak(u);
          } catch (e) {}
        }

        var totalMs = durationSec * 1000;
        var startTime = Date.now();
        timer = setInterval(function () {
          var elapsed = Date.now() - startTime;
          var pct = Math.min(hasSpeech ? 95 : 100, (elapsed / totalMs) * 100);
          if (progress) progress.style.width = pct + '%';
          if (timeEl) {
            var sec = Math.min(9, Math.floor((pct / 100) * durationSec));
            timeEl.textContent = '0:0' + sec + ' / 0:0' + durationSec;
          }
          if ((!hasSpeech && elapsed >= totalMs) || elapsed >= 15000) stop();
        }, 50);
      }

      var controller = { stop: stop };
      btn.addEventListener('click', function () {
        if (playing) stop(); else start();
      });
    });
  }

  /* ------------------------------------------------------- Kronecker slider */
  function initKronSlider() {
    var slider = $('[data-kron-slider]');
    if (!slider) return;
    var nRange = $('[data-kron-range="n"]', slider);
    var mRange = $('[data-kron-range="m"]', slider);
    var presets = $$('[data-kron-preset]', slider);

    function formatOps(ops) {
      if (ops > 1e12) return (ops / 1e12).toFixed(2) + ' Tera-ops';
      if (ops > 1e9) return (ops / 1e9).toFixed(2) + ' Giga-ops';
      if (ops > 1e6) return (ops / 1e6).toFixed(2) + ' Mega-ops';
      return ops.toLocaleString('en-US');
    }
    function formatMem(bytes) {
      if (bytes > 1024 * 1024 * 1024) return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
      if (bytes > 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
      return (bytes / 1024).toFixed(2) + ' KB';
    }
    function setText(sel, text) {
      var el = slider.querySelector(sel);
      if (el) el.textContent = text;
    }
    function clearPresets() {
      presets.forEach(function (p) {
        p.classList.remove('is-active');
        p.setAttribute('aria-pressed', 'false');
      });
    }

    function update() {
      var n = nRange ? toNum(nRange.value) : 50;
      var m = mRange ? toNum(mRange.value) : 50;
      if (n < 2) n = 2;
      if (m < 2) m = 2;
      var totalDim = n * m;
      var totalElements = totalDim * totalDim;
      var mem = formatMem(totalElements * 8);
      var naiveOps = Math.pow(totalDim, 3);
      var optOps = n + m - 1;
      var saved = ((1 - optOps / naiveOps) * 100).toFixed(6);
      var ratio = naiveOps / Math.max(1, optOps);

      setText('[data-kron-n-val]', n + ' × ' + n);
      setText('[data-kron-m-val]', m + ' × ' + m);
      setText('[data-kron-size]', totalDim.toLocaleString('en-US') + ' × ' + totalDim.toLocaleString('en-US'));
      setText('[data-kron-cells]', '(' + totalElements.toLocaleString('en-US') + ' cells)');
      setText('[data-kron-mem]', mem);
      setText('[data-kron-naive-ops]', formatOps(naiveOps));
      setText('[data-kron-opt-ops]', optOps + ' ops');
      setText('[data-kron-saved]', saved + '% operations saved');
      setText('[data-kron-ratio]', ratio.toLocaleString('en-US', { maximumFractionDigits: 0 }) + '× Faster');

      var bar = slider.querySelector('[data-kron-bar]');
      if (bar) bar.style.width = '100%';
      var insight = slider.querySelector('[data-kron-insight]');
      if (insight) {
        var td = totalDim.toLocaleString('en-US');
        insight.innerHTML = '<strong>Key Insight:</strong> Rather than generating the full (' + td + ' × ' + td +
          ') Kronecker block matrix in memory, the new algorithm applies the tensor trace theorem: ' +
          '<code>tr(A ⊗ B) = tr(A) · tr(B)</code>. Expanded matrix memory drops from <strong>' + mem +
          '</strong> to <strong>negligible scalar metadata</strong>, and evaluation complexity drops from ' +
          '<strong>O(n³)</strong> explicit expansion to <strong>O(1)</strong> symbolic rewrite steps!';
      }
      setRangeFill(nRange);
      setRangeFill(mRange);
    }

    if (nRange) nRange.addEventListener('input', function () { clearPresets(); update(); });
    if (mRange) mRange.addEventListener('input', function () { clearPresets(); update(); });
    presets.forEach(function (p) {
      p.addEventListener('click', function () {
        if (nRange) nRange.value = p.dataset.n;
        if (mRange) mRange.value = p.dataset.m;
        presets.forEach(function (x) {
          var on = x === p;
          x.classList.toggle('is-active', on);
          x.setAttribute('aria-pressed', String(on));
        });
        update();
      });
    });
    update();
  }

  /* ------------------------------------------------------------------- 404 */
  function init404() {
    var dataEl = document.getElementById('gh-404-data');
    if (!dataEl) return;
    var data = { coders: [], coffee: [] };
    try { data = JSON.parse(dataEl.textContent); } catch (e) {}

    var quoteCard = $('[data-quote-card]');
    var qi = 0;
    if (quoteCard && data.coders && data.coders.length) {
      quoteCard.addEventListener('click', function () {
        qi = (qi + 1) % data.coders.length;
        var q = data.coders[qi];
        var t = $('[data-quote-text]', quoteCard);
        if (t) t.textContent = '“' + q.quote + '”';
        var a = $('[data-quote-author]', quoteCard);
        if (a) a.textContent = '— ' + q.author;
        var r = $('[data-quote-role]', quoteCard);
        if (r) r.textContent = q.role;
      });
    }

    var mug = $('[data-coffee-mug]');
    var toast = $('[data-coffee-toast]');
    var countEl = $('[data-coffee-count]');
    var quoteEl = $('[data-coffee-quote]');
    var sipBtn = $('[data-coffee-sip]');
    var sips = 0;
    var hideTimer = null, drinkTimer = null;

    function sip() {
      sips += 1;
      if (countEl) countEl.textContent = 'Click to Sip (' + sips + ' sips · ' + (sips * 65) + 'mg)';
      if (quoteEl && data.coffee && data.coffee.length) {
        quoteEl.textContent = data.coffee[(sips - 1) % data.coffee.length];
      }
      if (mug) {
        mug.classList.add('is-drinking');
        clearTimeout(drinkTimer);
        drinkTimer = setTimeout(function () { mug.classList.remove('is-drinking'); }, 400);
      }
      if (toast) {
        toast.classList.add('is-visible');
        clearTimeout(hideTimer);
        hideTimer = setTimeout(function () { toast.classList.remove('is-visible'); }, 2000);
      }
    }
    if (mug) {
      mug.addEventListener('click', sip);
      mug.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sip(); }
      });
    }
    if (sipBtn) sipBtn.addEventListener('click', sip);

    var form = $('[data-terminal-form]');
    var input = $('[data-terminal-input]');
    var output = $('[data-terminal-output]');
    if (form && input && output) {
      var body = $('[data-terminal-body]');

      function addLine(text, cls) {
        var p = document.createElement('p');
        if (cls) p.className = cls;
        p.textContent = text;
        output.appendChild(p);
        if (body) body.scrollTop = body.scrollHeight;
      }

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var raw = input.value.trim();
        if (!raw) return;
        input.value = '';
        var cmd = raw.toLowerCase();
        addLine('$ ' + raw, 'is-cmd');
        if (cmd === 'home' || cmd === 'cd ~' || cmd === 'cd') {
          window.location.href = '/';
        } else if (cmd === 'projects' || cmd === 'cd projects') {
          window.location.href = '/projects/';
        } else if (cmd === 'labs' || cmd === 'cd labs') {
          window.location.href = '/labs/';
        } else if (cmd === 'blog' || cmd === 'cd blog') {
          window.location.href = '/blog/';
        } else if (cmd === 'coffee' || cmd === 'sip') {
          sip();
          addLine('☕ Gulp! +65mg Caffeine added. Coffee pipeline optimal.');
        } else if (cmd === 'quote') {
          if (quoteCard) quoteCard.click();
          if (data.coders && data.coders.length) {
            var q = data.coders[qi];
            addLine('“' + q.quote + '” — ' + q.author + ' (' + q.role + ')');
          }
        } else if (cmd === 'clear') {
          output.innerHTML = '';
        } else if (cmd === 'help') {
          addLine('Available commands:');
          [
            '  home       - Return to portfolio homepage',
            '  projects   - View featured engineering systems',
            '  labs       - Launch interactive engineering simulators',
            '  blog       - Read mathematical deep-dives & SymPy PRs',
            '  coffee     - Take a virtual sip of coffee',
            '  quote      - Shuffle famous coder quotes',
            '  clear      - Clear terminal screen'
          ].forEach(function (l) { addLine(l); });
        } else {
          addLine("zsh: command not found: " + raw + ". Type 'help' for available commands.", 'is-err');
        }
      });
    }
  }

  /* ------------------------------------------------------- ambient canvas */
  function initCanvas() {
    var canvas = document.getElementById('bg-canvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var w = 0, h = 0, stars = [];
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.min(60, Math.floor((w * h) / 30000));
      stars = [];
      for (var i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.3 + 0.4,
          vx: (Math.random() - 0.5) * 0.08,
          vy: (Math.random() - 0.5) * 0.08,
          c: Math.random() > 0.6 ? 'rgba(34, 211, 238, 0.28)' : 'rgba(139, 92, 246, 0.32)'
        });
      }
    }
    function frame() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        s.x += s.vx;
        s.y += s.vy;
        if (s.x < -5) s.x = w + 5;
        if (s.x > w + 5) s.x = -5;
        if (s.y < -5) s.y = h + 5;
        if (s.y > h + 5) s.y = -5;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = s.c;
        ctx.fill();
      }
      window.requestAnimationFrame(frame);
    }
    window.addEventListener('resize', resize, { passive: true });
    resize();
    frame();
  }

  /* --------------------------------------------------------------- startup */
  function init() {
    initScrollUI();
    initMobileNav();
    initPalette();
    initStationRail();
    initFilters();
    initReadouts();
    initInspector();
    initClipboard();
    initContactForms();
    initLabs();
    initSympyLab();
    initEntropyLab();
    initRateLimiter();
    initTTS();
    initKronSlider();
    init404();
    initCanvas();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
