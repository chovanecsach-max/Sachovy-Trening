// ============================================================================
//  technika-pristup.js — kto vidí tréning techniky (matovanie, neskôr koncovky)
// ----------------------------------------------------------------------------
//  Určuje to riadok v tabuľke nastavenia. Každý tréning má svoj kľúč
//  (matovanie má 'matovanie'), takže sa dajú otvárať postupne:
//
//      'admin'    — len admin (kým sa tréning pripravuje)
//      'personal' — admin, hlavný tréner a tréneri (na vyskúšanie)
//      'vsetci'   — všetci vrátane hráčov
//
//  Keď riadok chýba, vidí ho len admin. Okrem toho ho vždy vidia vybraní
//  testeri hier (admin panel → políčko „Testuje hry“), rovnako ako vizualizáciu.
//
//  Otvorenie matovania trénerom (SQL):
//      update public.nastavenia set hodnota = 'personal', zmenene = now() where kluc = 'matovanie';
//  Otvorenie všetkým:
//      update public.nastavenia set hodnota = 'vsetci', zmenene = now() where kluc = 'matovanie';
//
//  Použitie:
//      TechPristup.ma('matovanie').then(ok => { ... })             // menu: ukázať tlačidlo?
//      if (!await TechPristup.vyzaduj('matovanie', 'Tréning matovania')) return;   // stránka
//
//  Vyžaduje: sbFetch() z player.js. Stránka matovanie.html má tú istú kontrolu
//  napísanú priamo v sebe.
// ============================================================================
// ZNAČKA VERZIE — pri každej úprave tohto súboru prepíš dátum.
(window.VERZIE = window.VERZIE || {})['technika-pristup.js'] = '2026-11-29';

const TechPristup = (function () {
  'use strict';
  const PERSONAL = ['admin', 'hlavny_trener', 'trener'];
  const _urovne = {};                    // kluc → 'admin' | 'personal' | 'vsetci'
  let _tester = null;

  async function uroven(kluc) {
    if (!(kluc in _urovne)) {
      try {
        const rows = await sbFetch('nastavenia?kluc=eq.' + encodeURIComponent(kluc) + '&select=hodnota&limit=1') || [];
        _urovne[kluc] = (rows[0] && rows[0].hodnota) || 'admin';
      } catch (e) {
        _urovne[kluc] = 'admin';         // pri chybe radšej zatvorené
      }
    }
    return _urovne[kluc];
  }

  async function jeTester() {
    if (_tester !== null) return _tester;
    const userId = sessionStorage.getItem('user_id') || '';
    if (!userId) return false;
    try {
      const rows = await sbFetch('hry_testeri?user_id=eq.' + encodeURIComponent(userId) + '&select=user_id&limit=1');
      _tester = !!(rows && rows.length);
    } catch (e) {
      _tester = false;
    }
    return _tester;
  }

  // Smie tréning s daným kľúčom vidieť prihlásený používateľ?
  async function ma(kluc, rola) {
    rola = rola || sessionStorage.getItem('user_role') || '';
    if (rola === 'admin') return true;
    const u = await uroven(kluc);
    if (u === 'vsetci') return true;
    if (u === 'personal' && PERSONAL.includes(rola)) return true;
    return jeTester();
  }

  // Pre stránku: keď používateľ prístup nemá, ukáže oznam a vráti false.
  async function vyzaduj(kluc, nazov) {
    if (await ma(kluc)) return true;
    document.body.innerHTML =
      '<div style="max-width:520px;margin:60px auto;padding:26px;background:#fff;' +
      'border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.08);' +
      'font-family:Arial,sans-serif;text-align:center;color:#111827;">' +
      '<div style="font-size:40px;margin-bottom:10px;">♚</div>' +
      '<h2 style="margin:0 0 10px;color:#b45309;">' + (nazov || 'Tréning') + ' sa pripravuje</h2>' +
      '<p style="color:#475569;font-size:15px;line-height:1.5;">' +
      'Ešte na tom pracujeme. Čoskoro to nájdeš v hlavnom menu.</p>' +
      '<button onclick="location.href=\'index.html\'" style="margin-top:14px;padding:11px 20px;' +
      'border:none;border-radius:10px;background:#1e3a5f;color:#fff;font-size:14px;' +
      'font-weight:bold;cursor:pointer;">Späť na úvod</button></div>';
    return false;
  }

  return { ma: ma, vyzaduj: vyzaduj, uroven: uroven };
})();
