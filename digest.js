/* "Ha csak 1 összefoglalóra van időd" – demo copy of the production strip,
   edition layer and player (components/digest/*). The edition's text is
   today's, written from the live stories with the production prompt; the
   sound is white noise standing in until the ElevenLabs key is set. */
(function () {
  var items = window.PN_DIGEST || [];
  if (!items.length) return;

  var HEADING = 'Ha csak 1 összefoglalóra van időd';
  var ID = 'demo-2026-12-01-delben-12';
  var TITLE = 'Postnews - Mi történik a világban? 2026.12.01 délben 12';
  var UPDATED = 'ma, 12-kor';
  var ARTWORK = 'digest-artwork.jpg';
  var READ_KEY = 'pn-digest-read';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function isRead() {
    try { return (JSON.parse(localStorage.getItem(READ_KEY) || '[]')).indexOf(ID) !== -1; } catch (e) { return false; }
  }
  function markRead() {
    try {
      var list = JSON.parse(localStorage.getItem(READ_KEY) || '[]');
      if (list.indexOf(ID) === -1) list.push(ID);
      localStorage.setItem(READ_KEY, JSON.stringify(list));
    } catch (e) {}
    renderStrip();
  }

  var ICON = {
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><text x="12" y="15.5" text-anchor="middle" font-size="7.5" fill="currentColor" stroke="none" font-family="sans-serif" font-weight="700">10</text></svg>',
    fwd: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/><text x="12" y="15.5" text-anchor="middle" font-size="7.5" fill="currentColor" stroke="none" font-family="sans-serif" font-weight="700">10</text></svg>',
    tick: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M4 12l5 5L20 6"/></svg>',
    tap: '<svg class="pnd-tap" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 27V12.5a3 3 0 0 1 6 0V24l.4-2.2a2.8 2.8 0 0 1 5.5.9l-.2 1.8.5-1.1a2.7 2.7 0 0 1 5 1.8l-.3 1.4.4-.6a2.5 2.5 0 0 1 4.3 2.5l-2.9 7.2A10 10 0 0 1 28.5 42H26a9 9 0 0 1-7.3-3.7l-5.3-7.4a2.8 2.8 0 0 1 4.3-3.6z" fill="currentColor"/><path d="M22 3.5v3.5M12.5 7.5l2.5 2.5M31.5 7.5L29 10M9 16h3.5M35 16h-3.5"/></svg>'
  };

  // ------------------------------------------------------------------ audio
  // White noise, about as long as the edition would take to read aloud.
  var audio = new Audio();
  audio.preload = 'none';
  function noiseUrl() {
    var words = items.reduce(function (n, i) { return n + (i.headline + ' ' + i.body).split(/\s+/).length; }, 12);
    var seconds = Math.max(30, Math.round(words / 2.4));
    var rate = 8000, n = rate * seconds, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
    function str(o, s) { for (var i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); }
    str(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    str(36, 'data'); v.setUint32(40, n * 2, true);
    for (var i = 0; i < n; i++) v.setInt16(44 + i * 2, (Math.random() * 2 - 1) * 2200, true);
    return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
  }
  var started = false;
  function toggle() {
    if (!started) {
      audio.src = noiseUrl();
      started = true;
      setupMediaSession();
    }
    if (audio.paused) audio.play().catch(function () {}); else audio.pause();
    showPlayer();
  }
  function seek(d) {
    if (!isFinite(audio.duration)) return;
    audio.currentTime = Math.min(Math.max(0, audio.currentTime + d), audio.duration);
  }
  function setupMediaSession() {
    if (!('mediaSession' in navigator)) return;
    var art = new URL(ARTWORK, location.href).href;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: TITLE, artist: 'PostNews', album: HEADING,
      artwork: [96, 192, 256, 384].map(function (n) {
        return { src: new URL('artwork-' + n + '.jpg', location.href).href, sizes: n + 'x' + n, type: 'image/jpeg' };
      }).concat([{ src: art, sizes: '512x512', type: 'image/jpeg' }])
    });
    var h = {
      play: function () { audio.play(); }, pause: function () { audio.pause(); },
      seekbackward: function () { seek(-10); }, seekforward: function () { seek(10); },
      seekto: function (e) { if (e.seekTime != null) audio.currentTime = e.seekTime; }
    };
    Object.keys(h).forEach(function (k) { try { navigator.mediaSession.setActionHandler(k, h[k]); } catch (e) {} });
  }

  var PLAY_D = 'M7 5v14l12-7z', PAUSE_D = 'M6 4h4v16H6zM14 4h4v16h-4z', ringN = 0;
  function ringButton() {
    var id = 'pnd-arc-' + (++ringN), playing = started && !audio.paused;
    return '<button type="button" class="pnd-ringbtn" data-pnd-play aria-label="' + (playing ? 'Szünet' : 'Meghallgatom') + '">' +
      '<svg viewBox="0 0 72 72" width="72" height="72" aria-hidden="true"><defs><path id="' + id + '" d="M11 42 A25 25 0 0 1 61 42"/></defs>' +
      '<text text-anchor="middle"><textPath href="#' + id + '" startOffset="50%">meg is hallgathatod</textPath></text>' +
      '<circle cx="36" cy="42" r="20"/><path class="pnd-ico" d="' + (playing ? PAUSE_D : PLAY_D) + '" transform="translate(27 33) scale(0.75)"/></svg></button>';
  }
  function playButton(size) {
    var playing = started && !audio.paused;
    return '<button type="button" class="pnd-play' + (size === 'lg' ? ' lg' : '') + '" data-pnd-play aria-label="' +
      (playing ? 'Szünet' : 'Meghallgatom') + '">' + (playing ? ICON.pause : ICON.play) + '</button>';
  }
  function refreshButtons() {
    document.querySelectorAll('[data-pnd-play]').forEach(function (b) {
      var playing = started && !audio.paused;
      if (b.classList.contains('pnd-ringbtn')) {
        b.querySelector('.pnd-ico').setAttribute('d', playing ? PAUSE_D : PLAY_D);
        b.setAttribute('aria-label', playing ? 'Szünet' : 'Meghallgatom');
        return;
      }
      b.innerHTML = playing ? ICON.pause : ICON.play;
      b.setAttribute('aria-label', playing ? 'Szünet' : 'Meghallgatom');
    });
  }

  // ------------------------------------------------------------------ strip
  var slot = document.getElementById('pn-digest-slot');
  function renderStrip() {
    if (!slot) return;
    slot.innerHTML =
      '<div class="pnd-strip" role="button" tabindex="0" data-pnd-open>' + ICON.tap +
      '<div class="pnd-strip-text"><p class="pnd-strip-title">' + esc(HEADING) + '</p>' +
      '<p class="pnd-strip-meta"><span>Legutóbb frissült: ' + UPDATED + '</span>' +
      (isRead() ? '<span class="pnd-tick">' + ICON.tick + 'már elolvastad</span>' : '') + '</p></div>' +
      ringButton() + '</div>';
  }
  renderStrip();

  // ------------------------------------------------------------------ layer
  var overlay = document.createElement('div');
  overlay.className = 'pnd-overlay';
  overlay.hidden = true;
  var sheet = document.createElement('div');
  sheet.className = 'pnd-sheet';
  sheet.hidden = true;
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-modal', 'true');
  sheet.setAttribute('aria-label', HEADING);
  document.body.appendChild(overlay);
  document.body.appendChild(sheet);

  function renderSheet() {
    sheet.innerHTML =
      '<button type="button" class="pnd-close" data-pnd-close aria-label="Bezárás">✕</button>' +
      '<article><header class="pnd-head"><img src="' + ARTWORK + '" alt="">' +
      '<div class="pnd-head-text"><p class="pnd-kicker">PostNews · Mi történik a világban?</p><h2>' + esc(HEADING) + '</h2>' +
      '<p class="pnd-updated">Legutóbb frissült: ' + UPDATED + '</p></div>' + ringButton() + '</header>' +
      '<ol class="pnd-list">' + items.map(function (i) {
        var img = i.imageUrl
          ? '<img src="' + esc(i.imageUrl) + '" alt="" loading="lazy"' + (i.imageCredit ? ' title="Kép: ' + esc(i.imageCredit) + '"' : '') + '>'
          : '<span class="pnd-noimg" aria-hidden="true"></span>';
        return '<li class="pnd-item">' + img + '<div class="pnd-item-text"><p><strong>' + esc(i.headline) + '</strong> ' + esc(i.body) + '</p>' +
          '<a class="pnd-deeper" href="' + esc(i.path) + '" target="_blank" rel="noopener">Ha mélyebbre mennél →</a></div></li>';
      }).join('') + '</ol>' +
      '<p class="pnd-foot">Demó: a bekezdéseket a PostNews mai élő történeteiből írta az összefoglaló-ügynök. A felolvasás helyén most fehér zaj szól, amíg nincs ElevenLabs-kulcs. A „Ha mélyebbre mennél” az élő postnews.hu cikket nyitja meg.</p></article>';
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
    sheet.querySelector('.pnd-close').focus({ preventScroll: true });
  }
  function close(fromPop) {
    if (!isOpen) return;
    isOpen = false;
    overlay.classList.remove('open'); sheet.classList.remove('open');
    document.body.classList.remove('pnd-lock');
    setTimeout(function () { if (!isOpen) { overlay.hidden = true; sheet.hidden = true; } }, 300);
    if (!fromPop && history.state && history.state.pnDigest) history.back();
  }
  window.addEventListener('popstate', function () {
    if (history.state && history.state.pnDigest) open(false); else close(true);
  });
  if (location.hash === '#osszefoglalo') {
    history.replaceState(null, '', location.pathname);
    history.pushState({ pnDigest: true }, '', '#osszefoglalo');
    open(false);
  }

  // ------------------------------------------------------------------ player
  var player = document.createElement('div');
  player.className = 'pnd-player';
  player.setAttribute('aria-label', 'Lejátszó');
  player.innerHTML =
    '<div class="pnd-note"><span>Demó: ElevenLabs-hang helyett most fehér zaj</span></div>' +
    '<img src="' + ARTWORK + '" alt="">' +
    '<div class="pnd-player-text"><p class="pnd-player-title">' + esc(TITLE) + '</p>' +
    '<div class="pnd-bar" data-pnd-bar><span></span></div><p class="pnd-time">0:00 / 0:00</p></div>' +
    '<button type="button" class="pnd-btn" data-pnd-seek="-10" aria-label="10 mp vissza">' + ICON.back + '</button>' +
    '<button type="button" class="pnd-btn main" data-pnd-play aria-label="Meghallgatom">' + ICON.play + '</button>' +
    '<button type="button" class="pnd-btn" data-pnd-seek="10" aria-label="10 mp előre">' + ICON.fwd + '</button>' +
    '<button type="button" class="pnd-btn x" data-pnd-stop aria-label="Lejátszó bezárása">✕</button>';
  document.body.appendChild(player);
  function showPlayer() { player.classList.add('show'); }
  function fmt(s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function tick() {
    var d = isFinite(audio.duration) ? audio.duration : 0;
    player.querySelector('.pnd-bar span').style.width = d ? (audio.currentTime / d * 100) + '%' : '0';
    player.querySelector('.pnd-time').textContent = fmt(audio.currentTime) + ' / ' + fmt(d);
    if ('mediaSession' in navigator && d && navigator.mediaSession.setPositionState) {
      try { navigator.mediaSession.setPositionState({ duration: d, position: Math.min(audio.currentTime, d), playbackRate: 1 }); } catch (e) {}
    }
  }
  ['play', 'pause', 'ended'].forEach(function (ev) { audio.addEventListener(ev, refreshButtons); });
  // iOS takes the lock-screen title and picture only once the sound is really
  // playing - set earlier, it is replaced by the page's own - so set it again.
  audio.addEventListener('playing', function () {
    setupMediaSession();
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'playing';
  });
  audio.addEventListener('pause', function () { if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'paused'; });
  ['timeupdate', 'loadedmetadata'].forEach(function (ev) { audio.addEventListener(ev, tick); });

  // ------------------------------------------------------------------ clicks
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-pnd-play],[data-pnd-seek],[data-pnd-stop],[data-pnd-close],[data-pnd-open],[data-pnd-bar]');
    if (!t) { if (e.target === overlay) close(false); return; }
    if (t.hasAttribute('data-pnd-play')) { e.stopPropagation(); toggle(); return; }
    if (t.hasAttribute('data-pnd-seek')) { seek(Number(t.getAttribute('data-pnd-seek'))); return; }
    if (t.hasAttribute('data-pnd-bar')) {
      var r = t.getBoundingClientRect();
      if (isFinite(audio.duration)) audio.currentTime = (e.clientX - r.left) / r.width * audio.duration;
      return;
    }
    if (t.hasAttribute('data-pnd-stop')) { audio.pause(); audio.currentTime = 0; player.classList.remove('show'); return; }
    if (t.hasAttribute('data-pnd-close')) { close(false); return; }
    if (t.hasAttribute('data-pnd-open')) open(true);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen) close(false);
    var t = e.target.closest && e.target.closest('[data-pnd-open]');
    if (t && (e.key === 'Enter' || e.key === ' ') && !e.target.closest('[data-pnd-play]')) { e.preventDefault(); open(true); }
  });
  overlay.addEventListener('click', function () { close(false); });
})();
