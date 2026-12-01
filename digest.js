/* "Ha csak 1 összefoglalóra van időd" – demo of the designer's "A+B Kombó":
   the homepage strip (the edition's yellow header), the edition layer, the
   sticky player and the newsletter dialog. The edition was written by the
   summary agent (lib/digest/compose.ts) from today's live stories; the
   sound is white noise standing in until the ElevenLabs key is set. */
(function () {
  var D = window.PN_DIGEST;
  if (!D || !D.edition) return;
  var E = D.edition, STORIES = D.stories || {};

  var HEADING = 'Ha csak 1 összefoglalóra van időd';
  var ID = 'demo-2026-12-01-delutan-4';
  var TITLE = 'Postnews - Mi történik a világban? 2026.12.01 délután 4';
  var READ_KEY = 'pn-digest-read';
  var ARTWORK = 'digest-artwork.jpg';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // ------------------------------------------------------------ the text
  var MARKS = /\[([^\]]+)\]\(([^)]+)\)|==([^=]+)==/g;
  function plain(t) { return t.replace(MARKS, function (m, a, b, c) { return a || c; }); }
  var words = [E.lead].concat(E.sections.map(function (s) { return s.text; }), E.finally ? [E.finally.text] : [])
    .reduce(function (n, t) { return n + plain(t).split(/\s+/).filter(Boolean).length; }, 0);
  var MINUTES = Math.max(1, Math.round(words / 90));
  var KICKER = 'Kedd délután · December 1. · ≈ ' + MINUTES + ' perc';

  var ARROW = '<svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="#171717" stroke-width="1.6" aria-hidden="true"><path d="M3 9L9 3M4 3h5v5"/></svg>';
  function storyHref(uri) { return STORIES[uri] ? STORIES[uri].path : '#'; }
  function render(text) {
    var out = '', at = 0, first = true;
    text.replace(MARKS, function (m, linkText, uri, mark, idx) {
      out += esc(text.slice(at, idx));
      if (linkText) {
        out += '<a href="' + esc(storyHref(uri)) + '" data-pnd-story="' + esc(uri) + '" class="pnd-hl' + (first ? ' lead' : '') + '">' + esc(linkText) + ARROW + '</a>';
        first = false;
      } else {
        out += '<span class="pnd-hl">' + esc(mark) + '</span>';
      }
      at = idx + m.length;
      return m;
    });
    return out + esc(text.slice(at));
  }

  // ------------------------------------------------------------ read state
  function isRead() {
    try { return JSON.parse(localStorage.getItem(READ_KEY) || '[]').indexOf(ID) !== -1; } catch (e) { return false; }
  }
  function markRead() {
    try {
      var list = JSON.parse(localStorage.getItem(READ_KEY) || '[]');
      if (list.indexOf(ID) === -1) list.push(ID);
      localStorage.setItem(READ_KEY, JSON.stringify(list));
    } catch (e) {}
    renderWidget();
  }

  // ------------------------------------------------------------ audio
  var audio = new Audio(), started = false;
  audio.preload = 'none';
  function noiseUrl() {
    var seconds = Math.max(30, Math.round(words / 2.3) + 6);
    var rate = 8000, n = rate * seconds, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
    function str(o, s) { for (var i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); }
    str(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    str(36, 'data'); v.setUint32(40, n * 2, true);
    for (var i = 0; i < n; i++) v.setInt16(44 + i * 2, (Math.random() * 2 - 1) * 2200, true);
    return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
  }
  function playing() { return started && !audio.paused; }
  function toggle() {
    if (!started) { audio.src = noiseUrl(); started = true; describe(); }
    if (audio.paused) audio.play().catch(function () {}); else audio.pause();
    player.classList.add('show');
  }
  function seek(d) {
    if (!isFinite(audio.duration)) return;
    audio.currentTime = Math.min(Math.max(0, audio.currentTime + d), audio.duration - 0.1);
  }
  function describe() {
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: TITLE, artist: 'PostNews', album: HEADING,
      artwork: [96, 192, 256, 384].map(function (n) {
        return { src: new URL('artwork-' + n + '.jpg', location.href).href, sizes: n + 'x' + n, type: 'image/jpeg' };
      }).concat([{ src: new URL(ARTWORK, location.href).href, sizes: '512x512', type: 'image/jpeg' }])
    });
    var h = {
      play: function () { audio.play(); }, pause: function () { audio.pause(); },
      seekbackward: function () { seek(-10); }, seekforward: function () { seek(10); },
      seekto: function (e) { if (e.seekTime != null) audio.currentTime = e.seekTime; }
    };
    Object.keys(h).forEach(function (k) { try { navigator.mediaSession.setActionHandler(k, h[k]); } catch (e) {} });
  }
  function fmt(s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }

  var PLAY = '<svg width="14" height="16" viewBox="0 0 16 18" aria-hidden="true"><path d="M3 1.5v15l12-7.5z" fill="#171717"/></svg>';
  var PAUSE = '<svg width="14" height="16" viewBox="0 0 16 18" aria-hidden="true"><rect x="2" y="1" width="4" height="16" rx="1" fill="#171717"/><rect x="10" y="1" width="4" height="16" rx="1" fill="#171717"/></svg>';
  var EQ = '<span class="pnd-eq" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span></span>';

  function cardTitle() { return playing() ? 'Most szól' : started ? 'Folytatom' : 'Meghallgatom'; }
  function cardSub() {
    var d = isFinite(audio.duration) ? audio.duration : 0;
    if (!started || !d) return 'Felolvasott változat · kb. ' + MINUTES + ' perc';
    return fmt(audio.currentTime) + ' / ' + fmt(d) + (playing() ? ' · koppints a szünethez' : '');
  }
  function card() {
    return '<button type="button" class="pnd-card' + (playing() ? ' pnd-playing' : '') + '" data-pnd-play aria-label="' + (playing() ? 'Szünet' : 'Meghallgatom') + '">' +
      '<span class="pnd-disc">' + (playing() ? PAUSE : PLAY) + '</span>' +
      '<span class="pnd-card-text"><span class="pnd-card-title">' + cardTitle() + '</span><span class="pnd-card-sub">' + cardSub() + '</span></span>' +
      EQ + '<span class="pnd-progress"></span></button>';
  }
  function refresh() {
    var d = isFinite(audio.duration) ? audio.duration : 0;
    document.querySelectorAll('.pnd-card').forEach(function (c) {
      c.classList.toggle('pnd-playing', playing());
      var disc = c.querySelector('.pnd-disc'); if (disc) disc.innerHTML = playing() ? PAUSE : PLAY;
      var t = c.querySelector('.pnd-card-title'); if (t) t.textContent = cardTitle();
      var s = c.querySelector('.pnd-card-sub'); if (s) s.textContent = cardSub();
      var p = c.querySelector('.pnd-progress'); if (p) p.style.width = d ? (audio.currentTime / d * 100) + '%' : '0';
      if (c.hasAttribute('data-pnd-play')) c.setAttribute('aria-label', playing() ? 'Szünet' : 'Meghallgatom');
    });
    if ('mediaSession' in navigator && d && navigator.mediaSession.setPositionState) {
      try { navigator.mediaSession.setPositionState({ duration: d, position: Math.min(audio.currentTime, d), playbackRate: 1 }); } catch (e) {}
    }
  }
  ['play', 'pause', 'ended', 'timeupdate', 'loadedmetadata'].forEach(function (ev) { audio.addEventListener(ev, refresh); });
  // iOS takes the lock-screen title and picture only once the sound is really playing.
  audio.addEventListener('playing', function () { describe(); if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'playing'; });
  audio.addEventListener('pause', function () { if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'paused'; });

  var TICK = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="#171717" stroke-width="1.8" aria-hidden="true"><path d="M3.5 8.4l3 3 6-6.6"/></svg>';
  var OPEN = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#171717" stroke-width="1.6" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';
  var CLOSE = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="#171717" stroke-width="1.6" aria-hidden="true"><path d="M1 1l12 12M13 1L1 13"/></svg>';

  // ------------------------------------------------------------ homepage strip
  var slot = document.getElementById('pn-digest-slot');
  function renderWidget() {
    if (!slot) return;
    slot.innerHTML =
      '<div class="pnd pnd-head pnd-widget" role="button" tabindex="0" data-pnd-open aria-label="' + HEADING + ': megnyitás">' +
      '<div class="pnd-head-top"><div class="pnd-head-titles"><div class="pnd-kicker">' + KICKER + '</div>' +
      '<h2 class="pnd-title">' + HEADING + '</h2>' +
      (isRead() ? '<span class="pnd-read">' + TICK + 'már elolvastad</span>' : '') + '</div>' +
      '<span class="pnd-round" aria-hidden="true">' + OPEN + '</span></div>' + card() + '</div>';
    refresh();
  }
  renderWidget();

  // ------------------------------------------------------------ the layer
  var overlay = document.createElement('div'); overlay.className = 'pnd-overlay'; overlay.hidden = true;
  var sheet = document.createElement('div'); sheet.className = 'pnd pnd-sheet'; sheet.hidden = true;
  sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', HEADING);
  document.body.appendChild(overlay); document.body.appendChild(sheet);

  var PICS = [];
  function renderSheet() {
    var used = [];
    E.sections.forEach(function (s) { s.eventUris.forEach(function (u) { if (used.indexOf(u) === -1) used.push(u); }); });
    if (E.finally && used.indexOf(E.finally.eventUri) === -1) used.push(E.finally.eventUri);
    var pics = used.filter(function (u) { return STORIES[u] && STORIES[u].imageUrl; });
    PICS = pics;
    sheet.innerHTML =
      '<div class="pnd-head"><div class="pnd-grab"><span></span></div><div class="pnd-head-top"><div class="pnd-head-titles">' +
      '<div class="pnd-kicker">' + KICKER + '</div><h1 class="pnd-title">' + HEADING + '</h1></div>' +
      '<button type="button" class="pnd-round" data-pnd-close aria-label="Bezárás">' + CLOSE + '</button></div>' + card() + '</div>' +
      '<div class="pnd-body"><p class="pnd-lead">' + esc(E.lead) + '</p>' +
      E.sections.map(function (s) {
        return '<div class="pnd-sec"><div class="pnd-sec-label"><div>' + esc(s.label) + '</div><div></div></div><p class="pnd-par">' + render(s.text) + '</p></div>';
      }).join('') +
      (E.finally ? '<div class="pnd-final"><p><a href="' + esc(storyHref(E.finally.eventUri)) + '" data-pnd-story="' + esc(E.finally.eventUri) + '">Végül: ' + esc(E.finally.text) + '</a></p></div>' : '') +
      '<div class="pnd-end"><div class="pnd-done"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#171717" stroke-width="1.6" aria-hidden="true"><circle cx="8" cy="8" r="7"/><path d="M5 8.2l2 2 4-4.2"/></svg>Ennyi volt. Képben vagy.</div>' +
      (pics.length ? '<div class="pnd-carousel" aria-label="A hírek képei">' + pics.map(function (u, i) {
        return '<button type="button" data-pnd-pic="' + i + '" aria-label="Kép nagyban: ' + esc(STORIES[u].title) + '"><img src="' + esc(STORIES[u].imageUrl) + '" alt="" loading="lazy"></button>';
      }).join('') + '</div>' : '') +
      '<button type="button" class="pnd-more" data-pnd-close>Megnézem a többi hírt <span aria-hidden="true">→</span></button>' +
      '<button type="button" class="pnd-mail" data-pnd-mail>Kérem holnap reggel e-mailben is</button></div>' +
      '<p class="pnd-foot">Demó: a rovatokat az összefoglaló-agent írta a PostNews mai élő híreiből. A sárga kiemelések egy része a cikket nyitja meg ugyanebben a rétegben, a többi csak kiemel. A felolvasás helyén most fehér zaj szól, amíg nincs ElevenLabs-kulcs.</p></div>';
    digestHtml = sheet.innerHTML;
    refresh();
  }

  // ------------------------------------------------------------ a story in the layer
  var digestHtml = '', digestScroll = 0;
  function storyHtml(uri) {
    var st = STORIES[uri]; if (!st) return '';
    var parts = st.text.split(/\n\s*Ha mélyebbre mennél\s*\n/);
    function block(t) {
      var out = '', items = [];
      t.split(/\n+/).forEach(function (line) {
        line = line.trim(); if (!line) return;
        if (/^\* /.test(line)) { items.push('<li>' + esc(line.slice(2)) + '</li>'); return; }
        if (items.length) { out += '<ul>' + items.join('') + '</ul>'; items = []; }
        out += '<p>' + esc(line) + '</p>';
      });
      if (items.length) out += '<ul>' + items.join('') + '</ul>';
      return out;
    }
    return '<div class="pnd-storybar"><button type="button" class="pnd-back" data-pnd-back>← Vissza az összefoglalóhoz</button>' +
      '<button type="button" class="pnd-round" data-pnd-close aria-label="Bezárás">' + CLOSE + '</button></div>' +
      '<article class="pnd-story">' + (st.imageUrl ? '<img src="' + esc(st.imageUrl) + '" alt="">' : '') +
      '<div class="meta">' + esc(st.category) + ' · ' + st.sources + ' forrás</div><h2>' + esc(st.title) + '</h2>' +
      block(parts[0]) + (parts[1] ? '<h3>Ha mélyebbre mennél</h3>' + block(parts[1]) : '') + '</article>';
  }
  var showing = null;
  function showStory(uri, push) {
    if (!isOpen) open(false);
    if (showing === null) digestScroll = sheet.scrollTop;
    showing = uri;
    sheet.innerHTML = storyHtml(uri);
    sheet.scrollTop = 0;
    if (push) history.pushState({ pnDigest: true, story: uri }, '', '#osszefoglalo/' + uri);
  }
  function showDigest() {
    if (showing === null) return;
    showing = null;
    sheet.innerHTML = digestHtml;
    refresh();
    sheet.scrollTop = digestScroll;
  }

  // ------------------------------------------------------------ the pictures, large
  function gallery(start) {
    var box = document.createElement('div');
    box.className = 'pnd pnd-lightbox';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Képek');
    box.innerHTML = '<div class="pnd-lightbox-count"></div><button type="button" class="pnd-round" data-x aria-label="Bezárás">' + CLOSE + '</button>' +
      '<div class="pnd-lightbox-strip">' + PICS.map(function (u) {
        return '<figure><img src="' + esc(STORIES[u].imageUrl) + '" alt=""><figcaption>' + esc(STORIES[u].title) + '</figcaption></figure>';
      }).join('') + '</div>';
    document.body.appendChild(box);
    var strip = box.querySelector('.pnd-lightbox-strip'), count = box.querySelector('.pnd-lightbox-count');
    function upd() {
      var w = strip.firstChild ? strip.firstChild.getBoundingClientRect().width + 12 : 1;
      count.textContent = (Math.round(strip.scrollLeft / w) + 1) + ' / ' + PICS.length;
    }
    requestAnimationFrame(function () { strip.children[start] && strip.children[start].scrollIntoView({ inline: 'center', block: 'nearest' }); upd(); });
    strip.addEventListener('scroll', upd, { passive: true });
    box.addEventListener('click', function (e) { if (e.target.closest('[data-x]') || e.target === box) box.remove(); });
  }

  var isOpen = false;
  function open(push) {
    if (isOpen) return;
    isOpen = true;
    renderSheet();
    overlay.hidden = false; sheet.hidden = false;
    document.body.classList.add('pnd-lock');
    requestAnimationFrame(function () { requestAnimationFrame(function () { overlay.classList.add('open'); sheet.classList.add('open'); }); });
    sheet.scrollTop = 0;
    if (push) history.pushState({ pnDigest: true }, '', '#osszefoglalo');
    markRead();
  }
  function close(fromPop) {
    if (!isOpen) return;
    isOpen = false;
    showing = null;
    overlay.classList.remove('open'); sheet.classList.remove('open');
    document.body.classList.remove('pnd-lock');
    setTimeout(function () { if (!isOpen) { overlay.hidden = true; sheet.hidden = true; } }, 320);
    if (!fromPop && history.state && history.state.pnDigest) history.go(history.state.story ? -2 : -1);
  }
  window.addEventListener('popstate', function () {
    var st = history.state;
    if (st && st.story) showStory(st.story, false);
    else if (st && st.pnDigest) { if (!isOpen) open(false); else showDigest(); }
    else close(true);
  });
  if (location.hash === '#osszefoglalo') {
    history.replaceState(null, '', location.pathname + location.search);
    history.pushState({ pnDigest: true }, '', '#osszefoglalo');
    open(false);
  }

  // ------------------------------------------------------------ newsletter
  function newsletter() {
    var bg = document.createElement('div');
    bg.className = 'pnd-modal-bg';
    bg.innerHTML =
      '<div class="pnd-modal" role="dialog" aria-modal="true" aria-label="Hírlevél">' +
      '<button type="button" class="pnd-round" data-x aria-label="Bezárás">' + CLOSE + '</button>' +
      '<h2>Hírlevél</h2><p>A nap legfontosabb hírei egy levélben, a fiókodhoz tartozó címre.</p>' +
      '<div class="pnd-modal-to">Erre a címre küldjük: <strong>olvaso@pelda.hu</strong></div>' +
      '<label><input type="checkbox" data-c><span>Elfogadom az <a href="https://postnews.hu/adatkezelesi-tajekoztato" target="_blank" rel="noopener">Adatkezelési tájékoztatót</a>, és hozzájárulok, hogy a PostNews hírlevelet küldjön a megadott e-mail címre.</span></label>' +
      '<button type="button" class="pnd-modal-submit" data-s disabled>Feliratkozom</button></div>';
    document.body.appendChild(bg);
    function shut() { bg.remove(); }
    bg.addEventListener('click', function (e) {
      if (e.target === bg || e.target.closest('[data-x]')) return shut();
      var s = e.target.closest('[data-s]');
      if (s && !s.disabled) {
        s.insertAdjacentHTML('afterend', '<p class="pnd-modal-note">Demó: élesben itt a bejelentkezett olvasó fiókjának címére iratkozna fel, ugyanúgy, mint a főoldali „Napindító hírlevél” gombnál.</p>');
        s.disabled = true;
      }
    });
    bg.querySelector('[data-c]').addEventListener('change', function (e) { bg.querySelector('[data-s]').disabled = !e.target.checked; });
  }

  // ------------------------------------------------------------ sticky player
  var player = document.createElement('div');
  player.className = 'pnd pnd-player';
  player.innerHTML =
    '<div class="pnd-demo-note"><span>Demó: ElevenLabs-hang helyett most fehér zaj</span></div>' +
    '<div class="pnd-card" role="group" aria-label="Lejátszó">' +
    '<button type="button" class="pnd-disc" data-pnd-play aria-label="Meghallgatom">' + PLAY + '</button>' +
    '<span class="pnd-card-text"><span class="pnd-card-title">Meghallgatom</span><span class="pnd-card-sub"></span></span>' + EQ +
    '<button type="button" class="pnd-skip" data-pnd-seek="-10" aria-label="10 másodperccel vissza"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><text x="12.5" y="15.5" text-anchor="middle" font-size="7.5" fill="currentColor" stroke="none" font-family="Geist, sans-serif" font-weight="600">10</text></svg></button>' +
    '<button type="button" class="pnd-skip" data-pnd-seek="10" aria-label="10 másodperccel előre"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/><text x="11.5" y="15.5" text-anchor="middle" font-size="7.5" fill="currentColor" stroke="none" font-family="Geist, sans-serif" font-weight="600">10</text></svg></button>' +
    '<button type="button" class="pnd-skip x" data-pnd-stop aria-label="Lejátszó bezárása"><svg width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M1 1l12 12M13 1L1 13"/></svg></button>' +
    '<span class="pnd-progress"></span><span class="pnd-bar" data-pnd-bar></span></div>';
  document.body.appendChild(player);

  // ------------------------------------------------------------ clicks
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-pnd-play],[data-pnd-seek],[data-pnd-stop],[data-pnd-close],[data-pnd-open],[data-pnd-bar],[data-pnd-mail],[data-pnd-story],[data-pnd-back],[data-pnd-pic]');
    if (!t) return;
    if (t.hasAttribute('data-pnd-story')) { e.preventDefault(); showStory(t.getAttribute('data-pnd-story'), true); return; }
    if (t.hasAttribute('data-pnd-back')) { history.back(); return; }
    if (t.hasAttribute('data-pnd-pic')) { gallery(Number(t.getAttribute('data-pnd-pic'))); return; }
    if (t.hasAttribute('data-pnd-play')) { e.stopPropagation(); toggle(); return; }
    if (t.hasAttribute('data-pnd-seek')) { seek(Number(t.getAttribute('data-pnd-seek'))); return; }
    if (t.hasAttribute('data-pnd-bar')) {
      var r = t.getBoundingClientRect();
      if (isFinite(audio.duration)) audio.currentTime = (e.clientX - r.left) / r.width * audio.duration;
      return;
    }
    if (t.hasAttribute('data-pnd-stop')) { audio.pause(); audio.currentTime = 0; player.classList.remove('show'); return; }
    if (t.hasAttribute('data-pnd-mail')) { newsletter(); return; }
    if (t.hasAttribute('data-pnd-close')) { close(false); return; }
    if (t.hasAttribute('data-pnd-open')) open(true);
  });
  overlay.addEventListener('click', function () { close(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var m = document.querySelector('.pnd-modal-bg, .pnd-lightbox');
      if (m) m.remove(); else if (isOpen) close(false);
    }
    var w = e.target.closest && e.target.closest('[data-pnd-open]');
    if (w && (e.key === 'Enter' || e.key === ' ') && !e.target.closest('[data-pnd-play]')) { e.preventDefault(); open(true); }
  });
})();
