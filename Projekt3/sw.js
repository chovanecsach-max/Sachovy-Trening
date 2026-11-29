// ─────────────────────────────────────────────────────────────────────────────
//  sw.js — service worker pre Šachový tréning
//
//  ÚČEL: bez service workera prehliadač aplikáciu nenainštaluje ako ikonu.
//  Nič viac od neho nechceme.
//
//  STRATÉGIA JE ZÁMERNE „NAJPRV SIEŤ".  Bežné PWA odpovedajú z cache, aby boli
//  rýchle — tu by to ale spôsobilo, že po nahraní nových súborov na GitHub by
//  hráči ešte dni dostávali starú verziu a ty by si hľadal chybu, ktorá je už
//  dávno opravená. Preto sa vždy najprv skúša sieť a cache slúži len ako
//  záloha, keď je hráč offline.
//
//  Do cache sa ukladajú LEN vlastné súbory stránky (rovnaká adresa) a len
//  požiadavky typu GET. Dotazy do Supabase sa neukladajú nikdy — obsahujú
//  osobné údaje a musia byť vždy aktuálne.
//
//  ZÁPISY IDÚ MIMO SERVICE WORKERA (úprava 28. 11. 2026).  Keď hráč stránku
//  opúšťa uprostred úlohy (F5, odkaz, tlačidlo Späť), stránka ešte pošle
//  zápis o neúspechu. Kým všetky požiadavky prechádzali cez service worker,
//  tento posledný zápis sa v prehliadači Chrome takmer vždy stratil: do
//  training_log nepribudlo nič a hráč sa pomocou F5 vyhol strate ELO.
//  Pravidlá v časti „install“ preto prehliadaču vopred povedia, že zápisy
//  (POST, PATCH, PUT, DELETE) má posielať rovno na sieť. Service worker ich
//  aj doteraz len prepúšťal, takže sa nič iné nemení.
// ─────────────────────────────────────────────────────────────────────────────

const CACHE = 'sachovytrening-v1';

self.addEventListener('install', event => {
  // Zápisy rovno na sieť, mimo service workera (vysvetlenie je v hlavičke).
  // Prehliadače, ktoré tieto pravidlá nepoznajú, časť preskočia a správajú
  // sa ako doteraz. Názvy metód musia byť VEĽKÝMI písmenami — pravidlo
  // s 'patch' napísaným malými na skutočné zápisy PATCH neplatí.
  if (event.addRoutes) {
    try {
      const pravidla = ['POST', 'PATCH', 'PUT', 'DELETE'].map(metoda => (
        { condition: { requestMethod: metoda }, source: 'network' }
      ));
      Promise.resolve(event.addRoutes(pravidla)).catch(() => {});
    } catch (e) { /* pravidlá sa nepodarilo nastaviť — service worker funguje ďalej */ }
  }
  self.skipWaiting();          // nová verzia sa ujme hneď, nečaká na zatvorenie
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(nazvy => Promise.all(
        nazvy.filter(n => n !== CACHE).map(n => caches.delete(n))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;

  // Neriešime nič okrem obyčajného čítania vlastných súborov
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return;

  event.respondWith(
    fetch(req)
      .then(odpoved => {
        // Ulož kópiu pre prípad, že hráč bude offline
        if (odpoved && odpoved.ok) {
          const kopia = odpoved.clone();
          caches.open(CACHE).then(c => c.put(req, kopia)).catch(() => {});
        }
        return odpoved;
      })
      .catch(() => caches.match(req))   // sieť nejde → skús zálohu
  );
});
