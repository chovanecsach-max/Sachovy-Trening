// repertoare.js – zoznam repertoárov na stránke otvorenia.html (sachovytrening.eu)
// Hráč: výber repertoára a jeho pokrok. Admin: navyše nahrávanie PGN, názvy, poradie a zverejnenie.
(window.VERZIE = window.VERZIE || {})['repertoare.js'] = '2026-12-25';

function OtvoreniaZoznam(admin) {
  'use strict';
  var LIST = [], QUEUE = [], busy = false;
  var esc = escapeHtml;
  function $(id) { return document.getElementById(id); }
  function pl(n, a, b, c) { return n + ' ' + (n === 1 ? a : n > 1 && n < 5 ? b : c); }
  function day(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function call(fn, body) { return sbFetch('rpc/' + fn, { method: 'POST', body: JSON.stringify(body || {}) }); }
  function why(e) {                                          // zo správy servera len zrozumiteľná veta
    if (/PGRST202|Could not find the function/.test(String(e && e.message))) return 'V databáze chýba krok 31. Spusti v Supabase skript 31-otvorenia-repertoare.sql a stránku obnov.';
    var m = /"message"\s*:\s*"((?:[^"\\]|\\.)*)"/.exec(String(e && e.message));
    return m ? JSON.parse('"' + m[1] + '"') : 'Skontroluj pripojenie na internet a skús to znova.';
  }

  document.body.className = 'web weblist';
  document.body.innerHTML =
    '<header class="top"><a class="btn" href="index.html">&larr; Menu</a><div class="brand">Tréning otvorenia</div></header>' +
    '<main class="rl"><div class="rl-head"><h1>Repertoáre</h1><a class="btn" href="otvorenia-start.html">Rýchly štart</a><a class="btn" href="otvorenia.html?rebricek=1">\uD83C\uDFC6 Rebríček</a>' +
    (admin ? '<label class="btn primary">Nahrať PGN<input type="file" id="rlFile" accept=".pgn" multiple hidden></label>' : '') + '</div>' +
    '<div id="rlUp"></div><div id="rlMsg" class="rl-msg" hidden></div><div id="rlList"><p class="hint">Načítavam repertoáre\u2026</p></div>' + own() + '</main>';
  if (admin) $('rlFile').addEventListener('change', function (e) { take([].slice.call(e.target.files)); e.target.value = ''; });
  $('rlList').addEventListener('click', onList);
  $('rlUp').addEventListener('click', onUp);
  window.addEventListener('pageshow', function (e) { if (e.persisted) load(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && !QUEUE.length) load(true); });
  load();

  /* vlastné súbory hráča: stránka o nich vie len to, že sú v tomto prehliadači */
  function own() {
    var n = 0;
    try { n = Object.keys((JSON.parse(localStorage.getItem('otvorenia.' + getCurrentUser().id + '.vlastne.kniznica') || '{}').files) || {}).length; } catch (e) { n = 0; }
    return '<section class="panel rl-own"><div class="rl-main"><h2>Vlastné otvorenia</h2><p class="rl-sub">Trénuj zo svojho súboru PGN. Súbor aj pokrok zostávajú len v tomto prehliadači, nevidí ich tréner ani admin. Body sa rátajú do rebríčka.' +
      (n ? ' Máš tu ' + pl(n, 'súbor', 'súbory', 'súborov') + '.' : '') + '</p></div><div class="rl-act"><a class="btn" href="otvorenia.html?vlastne=1">' + (n ? 'Pokračovať' : 'Otvoriť') + '</a></div></section>';
  }
  function msg(t, bad) { var m = $('rlMsg'); m.hidden = !t; m.textContent = t || ''; m.classList.toggle('bad', !!bad); }

  /* ---------- zoznam ---------- */
  function load(quiet) {
    return call('otvorenia_zoznam').then(function (r) { LIST = r || []; render(); }, function (e) {
      if (quiet) return;
      $('rlList').innerHTML = '<div class="panel"><p><b>Zoznam repertoárov sa nenačítal.</b> ' + esc(why(e)) + '</p><p><button class="btn primary" data-a="again">Skúsiť znova</button></p></div>';
    });
  }
  function stat(r) {                                         // prehľad pripravuje program pri každom uložení pokroku
    var p = r.prehlad, t = day(new Date()), due = 0;
    if (!p) return { due: 0, seen: r.prebrate || 0, done: r.zvladnute || 0, total: r.spolu || 0 };
    Object.keys(p.rada || {}).forEach(function (k) { if (k <= t) due += p.rada[k]; });
    return { due: due, seen: p.prebrate || 0, done: p.zvladnute || 0, total: p.spolu || 0 };
  }
  function render() {
    if (!LIST.length) {
      $('rlList').innerHTML = '<div class="panel"><p>' + (admin ? 'Zatiaľ tu nie je nijaký repertoár. Nahraj prvý súbor PGN.' : 'Zatiaľ tu nie je nijaký repertoár. Čoskoro pribudne.') + '</p></div>';
      return;
    }
    $('rlList').innerHTML = LIST.map(function (r, i) {
      var s = stat(r), pct = s.total ? Math.round(100 * s.done / s.total) : 0, url = 'otvorenia.html?r=' + encodeURIComponent(r.kluc);
      var h = '<section class="panel rl-row" data-i="' + i + '"><div class="rl-main"><h2>' + esc(r.nazov) + '</h2><p class="rl-sub"><i class="rl-dot ' + (r.farba === 'b' ? 'b' : 'w') + '"></i>za ' + (r.farba === 'b' ? 'čierneho' : 'bieleho') +
        (r.kapitol ? ' · ' + pl(r.kapitol, 'kapitola', 'kapitoly', 'kapitol') : '') + (r.zaklad ? ' (základ ' + r.zaklad + ')' : '') + '</p>' +
        (s.seen ? '<div class="rl-bar" title="Zvládnuté ' + pct + ' %"><i style="width:' + pct + '%"></i></div><p class="rl-sub">Prebraté ' + s.seen + (s.total ? ' z ' + s.total : '') + ' pozícií, zvládnuté ' + pct + ' %</p>' : '<p class="rl-sub">Ešte si nezačal.</p>') + '</div>' +
        '<div class="rl-act">' + (r.nahraty
          ? (s.due ? '<a class="btn primary" href="' + url + '&amp;opakovat=1">Opakovať (' + s.due + ')</a>' : '') + '<a class="btn' + (s.due ? '' : ' primary') + '" href="' + url + '">' + (s.seen ? 'Pokračovať' : 'Začať') + '</a>'
          : '<span class="rl-tag warn">Chýba PGN – nahraj ho</span>') + '</div>';
      if (admin) h += '<div class="rl-adm"><span class="rl-tag' + (r.zverejneny ? ' on' : '') + '">' + (r.zverejneny ? 'Zverejnený' : 'Vidí len admin') + '</span>' +
        '<button class="btn small" data-a="pub"' + (r.nahraty ? '' : ' disabled') + '>' + (r.zverejneny ? 'Skryť' : 'Zverejniť') + '</button>' +
        '<button class="btn small" data-a="name">Premenovať</button>' +
        '<button class="btn small" data-a="up" title="Vyššie v zozname"' + (i ? '' : ' disabled') + '>&uarr;</button><button class="btn small" data-a="down" title="Nižšie v zozname"' + (i < LIST.length - 1 ? '' : ' disabled') + '>&darr;</button>' +
        '<button class="btn small danger" data-a="del">Odstrániť</button>' +
        '<span class="rl-file">' + esc(r.subor || '') + (r.nahraty ? ' · nahraté ' + new Date(r.zmenene).toLocaleDateString('sk-SK') : '') + '</span></div>';
      return h + '</section>';
    }).join('');
  }
  function onList(e) {
    var b = e.target.closest('[data-a]'), a = b && b.dataset.a, row, r, p;
    if (!a || busy) return;
    if (a === 'again') { load(); return; }
    row = e.target.closest('[data-i]'); r = LIST[+row.dataset.i];
    if (a === 'pub') p = { p_kluc: r.kluc, p_zverejneny: !r.zverejneny };
    if (a === 'up' || a === 'down') p = { p_kluc: r.kluc, p_posun: a === 'up' ? -1 : 1 };
    if (a === 'name') {
      var n = prompt('Názov repertoára:', r.nazov);
      if (n === null || !n.trim() || n.trim() === r.nazov) return;
      p = { p_kluc: r.kluc, p_nazov: n.trim() };
    }
    if (a === 'del' && !confirm('Odstrániť repertoár \u201E' + r.nazov + '\u201C? Vymaže sa aj tvoj pokrok v ňom. Nedá sa to vrátiť.')) return;
    busy = true; msg('');
    (a === 'del' ? call('otvorenia_repertoar_zmaz', { p_kluc: r.kluc }) : call('otvorenia_repertoar_nastav', p))
      .then(function () { return load(); }, function (er) { msg(why(er), true); }).then(function () { busy = false; });
  }

  /* ---------- nahrávanie ---------- */
  function clean(f) { return String(f || '').replace(/ ?\(\d+\)(?=\.pgn$)/i, '').toLowerCase(); }     // „Subor (1).pgn“ je ten istý súbor
  function slug(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50).replace(/-$/, ''); }
  function keysOf(data, color) {                             // pozície, v ktorých je hráč na ťahu
    var out = {};
    data.chapters.forEach(function (c) {
      if (Repertoire.isMap(data, c)) return;
      (function walk(n) { if (n.children.length && n.fen.split(' ')[1] === color) out[Repertoire.posKey(n.fen)] = 1; n.children.forEach(walk); })(c.root);
    });
    return out;
  }
  function base(c) { return Object.keys(c.headers).some(function (k) { return k.toLowerCase() === 'zaklad' && !/^\s*(0|-|\?*)\s*$/.test(c.headers[k]); }); }
  function freeKey(name) {
    var k = slug(name); if (k.length < 3) k = 'repertoar-' + (k || 'x');
    var used = ['vlastne'].concat(LIST.map(function (r) { return r.kluc; })).concat(QUEUE.map(function (q) { return q.kluc; })), n = 2, x = k;
    while (used.indexOf(x) >= 0) x = k + '-' + n++;
    return x;
  }
  function take(files) {
    if (!files.length) return;
    msg('Čítam súbory\u2026');
    /* zoznam musí byť aktuálny, inak by sa nová verzia uložila ako ďalší repertoár a pokrok by zostal pri starom */
    call('otvorenia_zoznam').then(function (r) { LIST = r || []; render(); msg(''); read(files); }, function (e) { msg('Súbory sa teraz nedajú nahrať. ' + why(e), true); });
  }
  function read(files) {
    files.reduce(function (p, f) { return p.then(function () { return f.text().then(function (t) { return check(f.name, t.replace(/^\uFEFF/, '')); }); }); }, Promise.resolve())
      .then(renderUp, function (e) { msg('Súbor sa nepodarilo prečítať: ' + e.message, true); renderUp(); });
  }
  function check(file, text) {
    var d, x = { file: file, pgn: text };
    try { d = PGNParser.parse(text); } catch (e) { d = null; }
    QUEUE = QUEUE.filter(function (o) { return clean(o.file) !== clean(file); });
    if (!d || !d.chapters.length || !/\[Event /.test(text)) { x.bad = 'Toto nie je súbor PGN s kapitolami.'; QUEUE.push(x); return null; }
    var ev = String(d.chapters[0].headers.Event || '').trim(), tr = d.chapters.filter(function (c) { return !Repertoire.isMap(d, c); });
    var old = LIST.filter(function (r) { return clean(r.subor) === clean(file); })[0] || LIST.filter(function (r) { return ev && r.nazov === ev; })[0];
    x.farba = d.guessedColor; x.kapitol = tr.length; x.zaklad = tr.filter(base).length;
    x.errs = d.chapters.reduce(function (a, c) { return a + c.errors.length; }, 0);
    x.nazov = old ? old.nazov : (ev && ev !== '?' ? ev : file.replace(/\.pgn$/i, '').replace(/_/g, ' ')).slice(0, 100);
    /* Dámsky gambit má označenie z krokov 1 a 2, je pod ním pokrok */
    x.kluc = old ? old.kluc : clean(file) === 'damsky_gambit_biely_do_1600.pgn' ? 'damsky-gambit-biely' : freeKey(x.nazov); x.old = old || null;
    QUEUE.push(x);
    if (!old || !old.nahraty) return null;
    return call('otvorenia_pgn', { p_kluc: old.kluc }).then(function (r) {       // koľko pozícií (a teda pokroku) zostane
      if (r.pgn === text) { x.same = true; return; }
      var a = Object.keys(keysOf(PGNParser.parse(r.pgn), old.farba)), b = keysOf(d, x.farba);
      x.was = a.length; x.kept = a.filter(function (k) { return b[k]; }).length;
    }).catch(function () { /* porovnanie je len informácia */ });
  }
  function renderUp() {
    if (!QUEUE.length) { $('rlUp').innerHTML = ''; return; }
    var ok = QUEUE.filter(function (x) { return !x.bad && !x.same; }).length;
    $('rlUp').innerHTML = '<section class="panel rl-up"><div class="rl-btns"><h2>Skontroluj a ulož</h2>' + (ok ? '<button class="btn primary" data-u="save">Uložiť' + (ok > 1 ? ' všetky (' + ok + ')' : '') + '</button>' : '') +
      '<button class="btn" data-u="cancel">' + (ok ? 'Zrušiť' : 'Zavrieť') + '</button></div>' + QUEUE.map(function (x, i) {
      if (x.bad) return '<div class="rl-new bad"><b>' + esc(x.file) + '</b><p>' + x.bad + '</p></div>';
      var h = '<div class="rl-new"><b>' + esc(x.file) + '</b> <span class="rl-tag' + (x.old ? '' : ' on') + '">' + (x.same ? 'bez zmeny' : x.old ? (x.old.nahraty ? 'nová verzia' : 'doplnenie textu') : 'nový repertoár') + '</span>';
      if (x.same) return h + '<p class="rl-sub">Tento text je už nahratý.</p></div>';
      h += '<div class="rl-form"><label>Názov <input type="text" maxlength="100" data-n="' + i + '" value="' + esc(x.nazov) + '"></label>' +
        '<label>Hrá sa za <select data-c="' + i + '"><option value="w"' + (x.farba === 'w' ? ' selected' : '') + '>bieleho</option><option value="b"' + (x.farba === 'b' ? ' selected' : '') + '>čierneho</option></select></label></div>' +
        '<p class="rl-sub">' + pl(x.kapitol, 'kapitola', 'kapitoly', 'kapitol') + ' na tréning' + (x.zaklad ? ', z toho základ ' + x.zaklad : ', bez označeného základu') + '.' +
        (x.was ? ' Z ' + x.was + ' doterajších pozícií zostáva ' + x.kept + (x.kept === x.was ? ', pokrok hráčov sa zachová celý.' : ', v ostatných sa pokrok stratí.') : '') + '</p>';
      if (x.errs) h += '<p class="rl-warn">Pri čítaní PGN sú upozornenia: ' + x.errs + '. Ktoré to sú, ukáže karta Kontrola po otvorení repertoára.</p>';
      if (x.was && x.kept < x.was / 2) h += '<p class="rl-warn">Zmizne viac než polovica pozícií. Je to naozaj nová verzia toho istého repertoára?</p>';
      return h + '</div>';
    }).join('') + '</section>';
  }
  function onUp(e) {
    var a = e.target.dataset && e.target.dataset.u;
    if (!a || busy) return;
    if (a === 'cancel') { QUEUE = []; renderUp(); return; }
    [].forEach.call(document.querySelectorAll('#rlUp [data-n]'), function (el) { QUEUE[+el.dataset.n].nazov = el.value.trim(); });
    [].forEach.call(document.querySelectorAll('#rlUp [data-c]'), function (el) { QUEUE[+el.dataset.c].farba = el.value; });
    var todo = QUEUE.filter(function (x) { return !x.bad && !x.same; }), n = 0;
    if (todo.some(function (x) { return x.nazov.length < 3; })) { msg('Doplň názov repertoára, aspoň 3 znaky.', true); return; }
    busy = true; e.target.disabled = true; msg('Ukladám\u2026');
    todo.reduce(function (p, x) {
      return p.then(function () {
        return call('otvorenia_repertoar_uloz', { p_kluc: x.kluc, p_nazov: x.nazov, p_farba: x.farba, p_subor: x.file.replace(/ ?\(\d+\)(?=\.pgn$)/i, ''), p_pgn: x.pgn, p_kapitol: x.kapitol, p_zaklad: x.zaklad })
          .then(function () { n++; QUEUE.splice(QUEUE.indexOf(x), 1); });
      });
    }, Promise.resolve()).then(function () { QUEUE = []; msg('Uložené: ' + pl(n, 'repertoár', 'repertoáre', 'repertoárov') + '.'); }, function (er) { msg('Uložených ' + n + ' z ' + todo.length + '. ' + why(er), true); })
      .then(function () { busy = false; renderUp(); return load(); });
  }
}

/* ===== Rebríček: body zo všetkých otvorení za mesiac a celkovo (funkcia otvorenia_rebricek, skript 33) ===== */
function OtvoreniaRebricek() {
  'use strict';
  var skupina = false, beh = 0, esc = escapeHtml, MED = ['\uD83E\uDD47', '\uD83E\uDD48', '\uD83E\uDD49'];
  function $(id) { return document.getElementById(id); }
  function pl(n, a, b, c) { return n + ' ' + (n === 1 ? a : n > 1 && n < 5 ? b : c); }
  document.title = 'Rebríček otvorení – Šachový tréning';
  document.body.className = 'web weblist';
  document.body.innerHTML =
    '<header class="top"><a class="btn" href="index.html">&larr; Menu</a><a class="btn" href="otvorenia.html?zoznam=1">Repertoáre</a><div class="brand">Rebríček otvorení</div></header>' +
    '<main class="rl"><div class="rl-head"><h1>\uD83C\uDFC6 Rebríček</h1><div class="seg" id="rbSeg"><button data-v="0" class="on">Všetci</button><button data-v="1">Moja skupina</button></div></div>' +
    '<div class="rb-grid" id="rbGrid"></div>' +
    '<p class="rl-sub">Súčet bodov zo všetkých otvorení. Správny ťah na prvý pokus dá 3 body, na druhý 1 bod. Tá istá pozícia dá body raz za deň, bonus za sériu a šprint sa nerátajú.</p></main>';
  $('rbSeg').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b || b.disabled) return;
    skupina = b.dataset.v === '1';
    [].forEach.call($('rbSeg').children, function (x) { x.classList.toggle('on', x === b); });
    load();
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) load(); });
  load();

  function row(por, meno, body, ja) {
    return '<div class="rb-row' + (ja ? ' me' : '') + '"><span class="rb-por">' + (por ? MED[por - 1] || por + '.' : '–') + '</span><span class="rb-meno">' + esc(meno) + '</span><b>' + Number(body) + '</b></div>';
  }
  function card(nazov, d) {
    var h = (d.top || []).map(function (r) { return row(r.poradie, r.meno, r.body, r.ja); }).join('') || '<p class="rl-sub">Zatiaľ nikto nemá body.</p>';
    if (d.ja && !d.ja.v_top) h += '<div class="rb-sep">\u22EF</div>' + row(d.ja.poradie, d.ja.poradie ? 'Ty' : 'Ty (admin, mimo poradia)', d.ja.body, true);
    else if (!d.ja) h += '<p class="rl-sub">Ty zatiaľ body nemáš.</p>';
    return '<section class="panel"><h2>' + nazov + '<span class="count">' + (d.pocet ? pl(d.pocet, 'hráč', 'hráči', 'hráčov') : '') + '</span></h2>' + h + '</section>';
  }
  function load() {
    var moj = ++beh;
    if (!$('rbGrid').children.length) $('rbGrid').innerHTML = '<p class="hint">Načítavam\u2026</p>';
    sbFetch('rpc/otvorenia_rebricek', { method: 'POST', body: JSON.stringify({ p_skupina: skupina }) }).then(function (r) {
      if (moj !== beh) return;
      var b = $('rbSeg').children[1];
      b.disabled = !r.skupina; b.title = r.skupina ? '' : 'Nemáš pridelenú skupinu';
      var m = new Date().toLocaleDateString('sk-SK', { month: 'long', year: 'numeric' });
      $('rbGrid').innerHTML = card(m.charAt(0).toUpperCase() + m.slice(1), r.mesiac) + card('Celkovo', r.spolu);
    }, function (e) {
      if (moj !== beh) return;
      console.error('Rebríček sa nenačítal:', e);
      $('rbGrid').innerHTML = '<div class="panel"><p><b>Rebríček sa nenačítal.</b> ' + (/PGRST202|Could not find the function/.test(String(e.message)) ? 'V databáze chýba krok 33. Spusti skript 33-otvorenia-rebricek.sql.' : 'Skontroluj pripojenie na internet a skús to znova.') +
        '</p><p><button class="btn primary" id="rbAgain">Skúsiť znova</button></p></div>';
      $('rbAgain').onclick = load;
    });
  }
}
