// ─────────────────────────────────────────────────────────────────────────────
//  cas-treningu.js — meria čas tréningu na stránkach, ktoré ho inak neukladajú
//  (otvorenia, knihy a voľný tréning vizualizácie). Číslo potrebuje Časová mapa.
//
//  Použitie: <script src="js/cas-treningu.js" data-druh="otvorenia"></script>
//            (až za js/player.js; druh je 'otvorenia', 'knihy' alebo 'vizualizacia')
//
//  Stránka môže určiť, kedy sa má rátať, funkciou window.CAS_TRENINGU_PLATI.
//  Vizualizácia ňou vynecháva šprinty — tie majú svoj čas v databáze.
//
//  Čas sa ráta, len keď je karta viditeľná a hráč v posledných 3 minútach niečo
//  urobil (myš, dotyk, klávesnica, posun stránky). Odložený notebook s otvorenou
//  knihou teda čas nenazbiera, ale pokojné rozmýšľanie nad pozíciou áno.
//
//  Odosiela sa raz za minútu a pri odchode zo stránky. Keď odoslanie zlyhá, čas
//  počká na ďalší pokus. Hráča to nikdy nezdrží ani mu nič neukáže.
// ─────────────────────────────────────────────────────────────────────────────
(window.VERZIE = window.VERZIE || {})['cas-treningu.js'] = '2026-12-25';

(function () {
  const druh = document.currentScript && document.currentScript.dataset.druh;
  if (!druh || typeof sbFetch !== 'function') return;

  const NECINNOST_MS = 3 * 60 * 1000;   // po tomto čase bez pohybu sa prestane rátať
  const ODOSLAT_PO   = 60;              // sekúnd
  const NAJVIAC      = 900;             // najviac sekúnd v jednom zápise (ako na serveri)

  let nazbierane = 0;                   // sekundy, ktoré ešte neodišli
  let odosielaSa = false;
  let poslednaCinnost = Date.now();
  let poslednyTik = Date.now();

  const cinnost = () => { poslednaCinnost = Date.now(); };
  ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach(u =>
    window.addEventListener(u, cinnost, { passive: true, capture: true }));

  function tik() {
    const teraz = Date.now();
    // Strop 5 s: po uspaní počítača by inak pribudli celé hodiny naraz
    const krok = Math.min(5, Math.max(0, (teraz - poslednyTik) / 1000));
    poslednyTik = teraz;
    if (document.visibilityState !== 'visible') return;
    if (teraz - poslednaCinnost > NECINNOST_MS) return;
    if (typeof window.CAS_TRENINGU_PLATI === 'function' && !window.CAS_TRENINGU_PLATI()) return;
    nazbierane = Math.min(NAJVIAC, nazbierane + krok);
  }

  async function odosli() {
    const s = Math.floor(nazbierane);
    if (s < 1 || odosielaSa) return;
    odosielaSa = true;
    nazbierane -= s;
    try {
      await sbFetch('rpc/trening_cas_zapis', {
        method: 'POST',
        body: JSON.stringify({ p_druh: druh, p_sekund: s })
      });
    } catch (e) {
      nazbierane = Math.min(NAJVIAC, nazbierane + s);
      console.warn('Čas tréningu sa neodoslal, skúsim znova:', e);
    }
    odosielaSa = false;
  }

  // Pri odchode sa na odpoveď čakať nedá — zápis ide cez keepalive (player.js)
  function odosliPriOdchode() {
    tik();
    const s = Math.floor(nazbierane);
    if (s < 1 || odosielaSa || !_poslednyToken) return;
    nazbierane -= s;
    sbZapisPriOdchode('rpc/trening_cas_zapis', { p_druh: druh, p_sekund: s });
  }

  setInterval(() => { tik(); if (nazbierane >= ODOSLAT_PO) odosli(); }, 1000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') odosliPriOdchode();
    else { poslednyTik = Date.now(); cinnost(); }
  });
  window.addEventListener('pagehide', odosliPriOdchode);
})();
