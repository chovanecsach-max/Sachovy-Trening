// ============================================================================
//  zadania-druhy.js — zadania z matovania, základných koncoviek a kníh
// ----------------------------------------------------------------------------
//  Zadanie v tabuľke assignments (pozri 25-zadania-technika-knihy.sql):
//    zvládnuť stupeň:  target_type 'zvladnut', tema, stupen, target_value = 3
//    úspešne N-krát:   target_type 'pokusy',   tema, stupen, target_value = N
//    kapitoly knihy:   target_type 'kapitoly', kniha, kapitola, kapitola_do,
//                      target_value = počet úloh v týchto kapitolách
//    záverečný test:   target_type 'test',     kniha, target_value = aspoň bodov
//  Pokrok počíta databáza (funkcia pokrok_zadani) — rovnako pre trénera
//  aj hráča:
//    zvladnut — zvládnutý stupeň = target_value, inak aktuálna séria
//    pokusy   — úspešné pozície po zadaní
//    kapitoly — vyriešené úlohy v kapitolách
//    test     — najlepší pokus v teste (body)
//
//  Používa: zadavanie.html (tréner), zadania.html (hráč), index.html (odznak).
//  Potrebuje: js/player.js (sbFetch, escapeHtml). Názvy kníh berie z js/knihy.js,
//  ak je na stránke načítaný; inak zo zoznamu nižšie.
// ============================================================================

(window.VERZIE = window.VERZIE || {})['zadania-druhy.js'] = '2026-12-17';

const ZadaniaDruhy = (function () {
  'use strict';

  const pl = (n, one, few, many) => n === 1 ? one : (n >= 2 && n <= 4 ? few : many);
  const esc = s => (typeof escapeHtml === 'function') ? escapeHtml(s) : String(s == null ? '' : s);

  // Oblasti a ich témy (kľúče rovnaké ako v technika_pokus.tema).
  // nastavenie = riadok v tabuľke nastavenia, ktorý určuje, kto tréning vidí.
  const OBLASTI = {
    matovanie: { nazov: 'Matovanie', ikona: '♚', nastavenie: 'matovanie', stranka: 'matovanie.html' },
    koncovky:  { nazov: 'Základné koncovky', ikona: '♙', nastavenie: 'koncovky', stranka: 'zakladne-koncovky.html' }
  };
  const TEMY = {
    'mat-dv':      { oblast: 'matovanie', kluc: 'dv',      nazov: 'Mat dámou a vežou' },
    'mat-veze':    { oblast: 'matovanie', kluc: 'veze',    nazov: 'Mat dvomi vežami' },
    'mat-dama':    { oblast: 'matovanie', kluc: 'dama',    nazov: 'Mat dámou' },
    'mat-veza':    { oblast: 'matovanie', kluc: 'veza',    nazov: 'Mat vežou' },
    'mat-strelci': { oblast: 'matovanie', kluc: 'strelci', nazov: 'Mat dvomi strelcami' },
    'mat-sj':      { oblast: 'matovanie', kluc: 'sj',      nazov: 'Mat strelcom a jazdcom' },
    'konc-kpk':    { oblast: 'koncovky',  kluc: 'kpk',     nazov: 'Kráľ a pešiak proti kráľovi' },
    'konc-kpkp':   { oblast: 'koncovky',  kluc: 'kpkp',    nazov: 'Pešiak proti pešiakovi' },
    'konc-kqkp':   { oblast: 'koncovky',  kluc: 'kqkp',    nazov: 'Dáma proti pešiakovi' },
    'konc-krkp':   { oblast: 'koncovky',  kluc: 'krkp',    nazov: 'Veža proti pešiakovi' },
    'konc-kqkr':   { oblast: 'koncovky',  kluc: 'kqkr',    nazov: 'Dáma proti veži' },
    // pevné úlohy: namiesto stupňov čísla úloh
    'konc-krpkr':  { oblast: 'koncovky',  kluc: 'krpkr',   nazov: 'Veža a pešiak proti veži', ulohy: 10 },
    'konc-kbpkb':  { oblast: 'koncovky',  kluc: 'kbpkb',   nazov: 'Strelec a pešiak proti strelcovi', ulohy: 10 }
  };
  const SERIA = 3;     // koľko úspešných za sebou treba na zvládnutie (technika_seria_na_zvladnutie)

  // Názvy kníh, keď na stránke nie je knihy.js
  const KNIHY_NAZVY = { 'cesta-stratega-1': 'Cesta stratéga – 1. diel', 'cesta-stratega-2': 'Cesta stratéga – 2. diel',
                        'cesta-stratega-3': 'Cesta stratéga – 3. diel', 'cesta-stratega-4': 'Cesta stratéga – 4. diel' };

  const TYPY = ['zvladnut', 'pokusy', 'kapitoly', 'test'];
  const je         = a => !!a && TYPY.includes(a.target_type);
  const jeTechnika = a => !!a && (a.target_type === 'zvladnut' || a.target_type === 'pokusy');
  const jeKniha    = a => !!a && (a.target_type === 'kapitoly' || a.target_type === 'test');

  const temyOblasti = oblast => Object.keys(TEMY).filter(t => TEMY[t].oblast === oblast);
  const ulohove     = tema => !!(TEMY[tema] || {}).ulohy;
  const stupne      = tema => {
    const n = (TEMY[tema] || {}).ulohy || 3;
    return Array.from({ length: n }, (_, i) => i + 1);
  };
  const nazovStupna = (tema, s) => ulohove(tema) ? `úloha ${s}` : `${s}. stupeň`;
  const nazovStupnaAk = (tema, s) => ulohove(tema) ? `úlohu ${s}` : `${s}. stupeň`;   // „zvládni úlohu 7“

  function knihaInfo(kniha) {
    const K = (typeof Knihy !== 'undefined' && Knihy.KNIHY) ? Knihy.KNIHY[kniha] : null;
    return K || null;
  }
  function nazovKnihy(kniha) {
    const K = knihaInfo(kniha);
    return K ? `${K.nazov} – ${K.diel}` : (KNIHY_NAZVY[kniha] || kniha);
  }
  const kapitolyText = a => a.kapitola === a.kapitola_do ? `kapitola ${a.kapitola}` : `kapitoly ${a.kapitola}–${a.kapitola_do}`;

  // „♚ Mat vežou — 2. stupeň“, „📚 Cesta stratéga – 1. diel: kapitoly 1–3“
  function nazov(a) {
    if (jeTechnika(a)) {
      const t = TEMY[a.tema] || { nazov: a.tema, oblast: 'koncovky' };
      return `${OBLASTI[t.oblast].ikona} ${t.nazov} — ${nazovStupna(a.tema, a.stupen)}`;
    }
    if (a.target_type === 'kapitoly') return `📚 ${nazovKnihy(a.kniha)}: ${kapitolyText(a)}`;
    if (a.target_type === 'test')     return `📚 ${nazovKnihy(a.kniha)}: záverečný test`;
    return '';
  }

  // Kľúč pre filter v prehľade: všetky stupne jednej témy / jedna kniha spolu
  function kluc(a) {
    if (jeTechnika(a)) return 'tema:' + a.tema;
    if (jeKniha(a))    return 'kniha:' + a.kniha;
    return '';
  }
  function nazovKluca(a) {
    if (jeTechnika(a)) { const t = TEMY[a.tema] || { nazov: a.tema, oblast: 'koncovky' }; return `${OBLASTI[t.oblast].ikona} ${t.nazov}`; }
    if (jeKniha(a))    return `📚 ${nazovKnihy(a.kniha)}`;
    return '';
  }

  // Cieľ krátko (stĺpec Cieľ v prehľade)
  function ciel(a) {
    const n = Number(a.target_value);
    if (a.target_type === 'zvladnut') return `zvládnuť (${n} úspešné za sebou)`;
    if (a.target_type === 'pokusy')   return `${n}× úspešne`;
    if (a.target_type === 'kapitoly') return `všetkých ${n} ${pl(n, 'úlohu', 'úlohy', 'úloh')}`;
    if (a.target_type === 'test')     return `aspoň ${n} ${pl(n, 'bod', 'body', 'bodov')}`;
    return '';
  }

  // Pokrok z čísla, ktoré vrátila funkcia pokrok_zadani
  //   txt  — krátky text pre trénera, text — veta pre hráča (HTML)
  function pokrok(a, n) {
    const x = Math.max(1, Number(a.target_value) || 1);
    n = Math.max(0, Number(n) || 0);
    const done = n >= x;
    const pct = Math.max(0, Math.min(1, n / x));
    const num = v => `<span class="num">${v}</span>`;
    if (a.target_type === 'zvladnut') {
      return { pct, done,
        txt:  done ? 'zvládnuté' : `séria ${n} / ${x}`,
        text: done ? (ulohove(a.tema) ? `Úloha ${a.stupen} je zvládnutá ✓` : `${a.stupen}. stupeň je zvládnutý ✓`)
                   : `Zvládni ${esc(nazovStupnaAk(a.tema, a.stupen))}: ${x} úspešné pozície za sebou — teraz séria ${num(n)} z ${num(x)}` };
    }
    if (a.target_type === 'pokusy') {
      return { pct, done, txt: `${Math.min(n, x)} / ${x} úspešných`,
        text: `Úspešne vyrieš ${esc(nazovStupnaAk(a.tema, a.stupen))} ${x}-krát — zatiaľ ${num(Math.min(n, x))} z ${num(x)}` };
    }
    if (a.target_type === 'kapitoly') {
      return { pct, done, txt: `${Math.min(n, x)} / ${x} úloh`,
        text: `Vyrieš všetky úlohy (${esc(kapitolyText(a))}) — vyriešené ${num(Math.min(n, x))} z ${num(x)}` };
    }
    if (a.target_type === 'test') {
      return { pct, done, txt: n ? `najlepší test ${n} b., treba ${x}` : `test nerobil, treba ${x} b.`,
        text: `Urob záverečný test aspoň na ${num(x)} ${pl(x, 'bod', 'body', 'bodov')} — najlepší pokus ${num(n)}` };
    }
    return { pct: 0, done: false, txt: '', text: '' };
  }

  // Kam ísť trénovať
  function odkaz(a) {
    if (jeTechnika(a)) {
      const t = TEMY[a.tema];
      if (!t) return 'index.html';
      return t.oblast === 'matovanie'
        ? `matovanie.html?mat=${encodeURIComponent(t.kluc)}&stupen=${a.stupen}`
        : `zakladne-koncovky.html?k=${encodeURIComponent(t.kluc)}&st=${a.stupen}`;
    }
    if (a.target_type === 'kapitoly') return 'kniha.html?kniha=' + encodeURIComponent(a.kniha);
    if (a.target_type === 'test')     return 'kniha-test.html?kniha=' + encodeURIComponent(a.kniha);
    return 'index.html';
  }

  // Pokrok viacerých zadaní jednou požiadavkou: Map(id → číslo)
  async function nacitajPokrok(ids) {
    const m = new Map();
    if (!ids || !ids.length) return m;
    const r = await sbFetch('rpc/pokrok_zadani', { method: 'POST', body: JSON.stringify({ p_ids: ids }) }) || [];
    r.forEach(x => m.set(x.id, x.pocet));
    return m;
  }

  return { OBLASTI, TEMY, SERIA, TYPY, je, jeTechnika, jeKniha, temyOblasti, ulohove, stupne, nazovStupna,
           knihaInfo, nazovKnihy, nazov, kluc, nazovKluca, ciel, pokrok, odkaz, nacitajPokrok };
})();
