import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Flatpickr from 'react-flatpickr';
import { Finnish } from 'flatpickr/dist/l10n/fi.js';
import 'flatpickr/dist/flatpickr.min.css';
import apiFetch from '../api/apiClient.js';
import Palkinto from '../components/Palkinto.jsx';
import './DiaryPage.css';

// Päivityshaun aikaraja, palvelin voi herätä lepotilasta hitaasti
const HAUN_AIKARAJA = 75000;
// Lyhin väli taustahakujen välillä, kun sovellukseen palataan
const PALUUN_VALI = 30000;
// Vedon suunta päätellään vasta tämän matkan jälkeen, jotta napautus ei häiriinny
const VEDON_ALKU = 5;
// Latausmerkin matka, josta haku käynnistyy, ja matkan yläraja
const VEDON_RAJA = 60;
const VEDON_ENIMMAIS = 80;

// Muotoilee päivämäärän muotoon VVVV-KK-PP paikallisesta ajasta
function muotoilePaiva(pvm) {
  const vuosi = pvm.getFullYear();
  const kuukausi = String(pvm.getMonth() + 1).padStart(2, '0');
  const paiva = String(pvm.getDate()).padStart(2, '0');
  return `${vuosi}-${kuukausi}-${paiva}`;
}

// Muotoilee kilometrit suomalaiseen muotoon pilkulla
function muotoileKm(luku) {
  return luku.toFixed(2).replace('.', ',');
}

// Kertoo, onko sivu auki asennettuna sovelluksena
function onAsennettu() {
  return window.matchMedia('(display-mode: standalone)').matches;
}

// Kertoo, voiko kosketuksesta alkaa sivun päivittävä veto
function voiVetaa(kohde) {
  return window.scrollY <= 0
    && !document.querySelector('.flatpickr-calendar.open')
    && !kohde.closest('input, textarea, select')
    && !(kohde.closest('.entry-list')?.scrollTop > 0);
}

// Päivittää tiedot, kun asennetussa sovelluksessa vedetään sivua alas
// Oma komponentti, jotta veto ei piirrä koko päiväkirjaa uudelleen
function VetoPaivitys({ alue, paivita }) {
  const [matka, setMatka] = useState(0);
  const [haetaan, setHaetaan] = useState(false);

  useEffect(() => {
    if (!onAsennettu()) {
      return undefined;
    }

    const elementti = alue.current;
    let alku = null;
    let vedetaan = false;
    let vedettyMatka = 0;
    let hakuKesken = false;

    function nollaa() {
      alku = null;
      vedetaan = false;
      vedettyMatka = 0;
      setMatka(0);
    }

    function aloita(e) {
      nollaa();

      if (!hakuKesken && e.touches.length === 1 && voiVetaa(e.target)) {
        alku = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    }

    function liiku(e) {
      if (!alku) {
        return;
      }

      const sivuun = Math.abs(e.touches[0].clientX - alku.x);
      const alas = e.touches[0].clientY - alku.y;

      if (!vedetaan) {
        if (Math.max(sivuun, Math.abs(alas)) < VEDON_ALKU) {
          return;
        }

        // Muu liike kuin veto alas jätetään tavalliseksi vieritykseksi
        if (alas <= sivuun || window.scrollY > 0 || !e.cancelable) {
          nollaa();
          return;
        }

        vedetaan = true;
      }

      if (e.cancelable) {
        e.preventDefault();
      }

      vedettyMatka = Math.min(VEDON_ENIMMAIS, Math.max(0, alas / 2));
      setMatka(vedettyMatka);
    }

    async function paata() {
      const haetaanNyt = vedetaan && vedettyMatka >= VEDON_RAJA;
      nollaa();

      if (!haetaanNyt) {
        return;
      }

      hakuKesken = true;
      setHaetaan(true);
      await paivita();
      hakuKesken = false;
      setHaetaan(false);
    }

    elementti.addEventListener('touchstart', aloita, { passive: true });
    // Ei passiivinen, jotta selaimen oma vieritys voidaan estää vedon ajaksi
    elementti.addEventListener('touchmove', liiku, { passive: false });
    elementti.addEventListener('touchend', paata);
    elementti.addEventListener('touchcancel', nollaa);

    return () => {
      elementti.removeEventListener('touchstart', aloita);
      elementti.removeEventListener('touchmove', liiku);
      elementti.removeEventListener('touchend', paata);
      elementti.removeEventListener('touchcancel', nollaa);
    };
  }, [alue, paivita]);

  if (!haetaan && matka === 0) {
    return null;
  }

  return (
    <div
      className={`diary-refresh${haetaan ? '' : ' diary-refresh-pull'}`}
      style={haetaan ? undefined : {
        opacity: Math.min(1, matka / VEDON_RAJA),
        transform: `translateY(${matka - VEDON_RAJA}px)`
      }}
      role="status"
      aria-label={haetaan ? 'Päivitetään tietoja' : undefined}
    >
      {/* Sama latausrengas kuin suojatuilla reiteillä */}
      <div className="route-spinner" />
    </div>
  );
}

function DiaryPage() {
  const [kayttaja, setKayttaja] = useState(null);
  const [valittuPaiva, setValittuPaiva] = useState(new Date());
  const [kmSyote, setKmSyote] = useState('');
  const [merkinnat, setMerkinnat] = useState([]);
  const [koonnit, setKoonnit] = useState(null);
  const [keskiarvot, setKeskiarvot] = useState(null);
  const [palkinnot, setPalkinnot] = useState([]);
  const [virhe, setVirhe] = useState('');
  const [ilmoitus, setIlmoitus] = useState('');
  const [tallennetaan, setTallennetaan] = useState(false);
  const [jakso, setJakso] = useState('nyt');
  const koontiRata = useRef(null);
  const sivuRef = useRef(null);
  // Hakujen järjestysnumerot, joilla vanhentunut vastaus tunnistetaan
  const viimeisinHaku = useRef(0);
  const naytettyHaku = useRef(0);
  // Kesken oleva päivityshaku, jotta samanaikaisia ei synny
  const paivitysHaku = useRef(null);
  const navigate = useNavigate();

  // Hakee tuoreet tiedot palvelimelta
  const paivitaTiedot = useCallback(async (asetukset) => {
    viimeisinHaku.current += 1;
    const numero = viimeisinHaku.current;
    let dataVastaus;

    try {
      dataVastaus = await apiFetch('/api/walks', asetukset);
    } catch (err) {
      // Virheellä ei ole väliä, jos uudempi haku on jo onnistunut
      if (numero < naytettyHaku.current) {
        return;
      }

      throw err;
    }

    // Vanhentunut vastaus ei saa korvata tallennuksen tai poiston jälkeen haettuja tietoja
    if (numero < naytettyHaku.current) {
      return;
    }

    naytettyHaku.current = numero;
    setMerkinnat(dataVastaus.merkinnat);
    setKoonnit(dataVastaus.koonnit);
    setKeskiarvot(dataVastaus.keskiarvot);
    setPalkinnot(dataVastaus.palkinnot);
  }, []);

  // Hakee tiedot aikarajalla, kesken olevaa hakua odotetaan uuden aloittamisen sijaan
  const haePaivitys = useCallback(() => {
    async function hae() {
      const keskeytys = new AbortController();
      const ajastin = setTimeout(() => keskeytys.abort(), HAUN_AIKARAJA);

      try {
        await paivitaTiedot({ signal: keskeytys.signal });
      } catch (err) {
        if (keskeytys.signal.aborted) {
          throw new Error('Palvelin ei vastannut ajoissa. Yritä uudelleen.', { cause: err });
        }

        throw err;
      } finally {
        clearTimeout(ajastin);
        paivitysHaku.current = null;
      }
    }

    if (!paivitysHaku.current) {
      paivitysHaku.current = hae();
    }

    return paivitysHaku.current;
  }, [paivitaTiedot]);

  // Hakee tiedot, kun sivua vedetään alas
  const paivitaVedolla = useCallback(async () => {
    setVirhe('');

    try {
      await haePaivitys();
    } catch (err) {
      setVirhe(err.message);
    }
  }, [haePaivitys]);

  // Haetaan käyttäjän tiedot ja merkinnät sivun latautuessa
  useEffect(() => {
    async function haeTiedot() {
      try {
        const kayttajaVastaus = await apiFetch('/api/auth/me');
        setKayttaja(kayttajaVastaus.user);

        await haePaivitys();
      } catch (err) {
        setVirhe(err.message);
      }
    }

    haeTiedot();
  }, [haePaivitys]);

  // Haetaan tiedot taustalla, kun asennettuun sovellukseen palataan
  useEffect(() => {
    if (!onAsennettu()) {
      return undefined;
    }

    let edellinenHaku = 0;

    function kasittelePaluu() {
      if (
        document.visibilityState !== 'visible'
        || !navigator.onLine
        || Date.now() - edellinenHaku < PALUUN_VALI
      ) {
        return;
      }

      edellinenHaku = Date.now();
      // Taustahaun virhettä ei näytetä, vanhat tiedot jäävät näkyviin
      haePaivitys().catch(() => {});
    }

    document.addEventListener('visibilitychange', kasittelePaluu);

    return () => document.removeEventListener('visibilitychange', kasittelePaluu);
  }, [haePaivitys]);

  // Päivittää syöttökentän arvon ja sallii vain numerot, pilkun ja pisteen
  function kasitteleKmMuutos(e) {
    const arvo = e.target.value;

    if (arvo === '' || /^\d{0,3}([,.]\d{0,2})?$/.test(arvo)) {
      setKmSyote(arvo);
    }
  }

  // Tallentaa merkinnän
  async function tallenna(e) {
    e.preventDefault();
    setVirhe('');
    setIlmoitus('');

    // Pilkku muutetaan pisteeksi jotta luku kelpaa
    const kilometrit = Number(kmSyote.replace(',', '.'));

    if (kmSyote === '' || Number.isNaN(kilometrit)) {
      setVirhe('Syötä kilometrit');
      return;
    }

    setTallennetaan(true);

    try {
      await apiFetch('/api/walks', {
        method: 'POST',
        body: JSON.stringify({
          date: muotoilePaiva(valittuPaiva),
          km: kilometrit
        })
      });

      await paivitaTiedot();

      setKmSyote('');
      setIlmoitus('Merkintä tallennettu');

      // Ilmoitus katoaa hetken kuluttua
      setTimeout(() => setIlmoitus(''), 2500);
    } catch (err) {
      setVirhe(err.message);
    } finally {
      setTallennetaan(false);
    }
  }

  // Poistaa päivän kaikki merkinnät
  async function poistaPaiva(paiva) {
    setVirhe('');

    try {
      await apiFetch(`/api/walks/${paiva}`, { method: 'DELETE' });
      await paivitaTiedot();
    } catch (err) {
      setVirhe(err.message);
    }
  }

  // Poistaa yksittäisen merkinnän
  async function poistaMerkinta(id) {
    setVirhe('');

    try {
      await apiFetch(`/api/walks/merkinta/${id}`, { method: 'DELETE' });
      await paivitaTiedot();
    } catch (err) {
      setVirhe(err.message);
    }
  }

  // Kirjaa käyttäjän ulos
  async function kirjauduUlos() {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
      navigate('/');
    } catch (err) {
      setVirhe(err.message);
    }
  }

  // Vierittää koonnin valittuun jaksoon
  function vaihdaJakso(uusiJakso) {
    const rata = koontiRata.current;

    rata.scrollTo({
      left: uusiJakso === 'edelliset' ? rata.scrollWidth : 0,
      behavior: 'smooth'
    });
  }

  // Päivittää valitun jakson vierityksen mukaan, toimii myös pyyhkäisyllä
  function kasitteleKoontiVieritys(e) {
    const { scrollLeft, clientWidth } = e.currentTarget;
    setJakso(scrollLeft > clientWidth / 2 ? 'edelliset' : 'nyt');
  }

  // Koonnin sivut, joiden välillä vaihdetaan valitsimella tai pyyhkäisemällä
  const koontiSivut = [];

  if (koonnit) {
    koontiSivut.push({
      jakso: 'nyt',
      ruudut: [
        { nimi: 'Tänään', km: koonnit.paiva },
        { nimi: 'Tämä viikko', km: koonnit.viikko },
        { nimi: 'Tämä kuukausi', km: koonnit.kuukausi },
        { nimi: 'Tämä vuosi', km: koonnit.vuosi }
      ]
    });
  }

  if (koonnit?.edelliset) {
    koontiSivut.push({
      jakso: 'edelliset',
      ruudut: [
        { nimi: 'Eilen', km: koonnit.edelliset.paiva },
        { nimi: 'Viime viikko', km: koonnit.edelliset.viikko },
        { nimi: 'Viime kuukausi', km: koonnit.edelliset.kuukausi },
        { nimi: 'Viime vuosi', km: koonnit.edelliset.vuosi }
      ]
    });
  }

  // Keskiarvot vaihtuvat saman valitsimen mukaan
  const naytettavatKeskiarvot = jakso === 'edelliset' ? keskiarvot?.edelliset : keskiarvot;
  const jaksonAlku = jakso === 'edelliset' ? 'Viime' : 'Tämä';

  // Seuraava avaamaton palkinto edistymispalkkia varten
  const seuraavaPalkinto = palkinnot.find((p) => !p.avattu);
  const edistyminen = seuraavaPalkinto && koonnit
    ? Math.min(100, (koonnit.yhteensa / seuraavaPalkinto.raja) * 100)
    : 100;

  // Suurin keskiarvo, jonka mukaan palkkien leveydet suhteutetaan
  const suurinKeskiarvo = naytettavatKeskiarvot
    ? Math.max(
      naytettavatKeskiarvot.viikko,
      naytettavatKeskiarvot.kuukausi,
      naytettavatKeskiarvot.vuosi,
      0.01
    )
    : 0.01;

  // Kalenteri luodaan uudelleen vain, kun valittu tai kuluva päivä vaihtuu
  // Muuten tietojen päivittyminen sulkisi avoimen kalenterin
  const tanaan = muotoilePaiva(new Date());
  const kalenteri = useMemo(() => (
    <Flatpickr
      key={tanaan}
      value={valittuPaiva}
      onChange={([pvm]) => setValittuPaiva(pvm)}
      options={{
        locale: Finnish,
        dateFormat: 'd.m.Y',
        maxDate: 'today',
        disableMobile: true
      }}
      className="entry-input"
      placeholder="Valitse päivä"
    />
  ), [valittuPaiva, tanaan]);

  return (
    <div className="diary" ref={sivuRef}>
      <VetoPaivitys alue={sivuRef} paivita={paivitaVedolla} />

      {/* Taustan hehkut */}
      <div className="diary-glow diary-glow-1" />
      <div className="diary-glow diary-glow-2" />

      <header className="diary-header">
        <span className="diary-logo">
          Kilsa<span className="diary-logo-accent">mittari</span>
        </span>

        <div className="diary-header-right">
          {kayttaja && kayttaja.role === 'admin' && (
            <Link to="/admin" className="diary-admin-link">
              Ylläpito
            </Link>
          )}
          {kayttaja && (
            <Link to="/profiili" className="diary-user-link">
              {kayttaja.username}
            </Link>
          )}
          <button className="diary-logout" onClick={kirjauduUlos}>
            Kirjaudu ulos
          </button>
        </div>
      </header>

      <main className="diary-main">
        {virhe && <div className="diary-error">{virhe}</div>}

        <div className="diary-grid">
          {/* Vasen palsta, syöttö ja merkinnät */}
          <section className="diary-column">
            <div className="diary-card">
              <h2 className="card-title">Merkitse kävely</h2>

              <form onSubmit={tallenna} className="entry-form">
                <label className="entry-label">
                Päivämäärä
                {kalenteri}
              </label>
                <label className="entry-label">
                  Kilometrit
                  <div className="entry-km-wrap">
                    <input
                      type="text"
                      inputMode="decimal"
                      value={kmSyote}
                      onChange={kasitteleKmMuutos}
                      className="entry-input entry-input-km"
                      placeholder="0,00"
                    />
                    <span className="entry-km-unit">km</span>
                  </div>
                </label>

                <button
                  type="submit"
                  className="entry-submit"
                  disabled={tallennetaan}
                >
                  {tallennetaan ? 'Tallennetaan...' : 'Tallenna'}
                </button>

                {ilmoitus && <p className="entry-success">{ilmoitus}</p>}
              </form>
            </div>

            <div className="diary-card">
              <h2 className="card-title">Merkinnät</h2>

              {merkinnat.length === 0 ? (
                <p className="empty-text">
                  Ei vielä merkintöjä. Aloita ensimmäisestä kävelystäsi.
                </p>
              ) : (
                <ul className="entry-list">
                  {merkinnat.map((merkinta) => (
                    <li key={merkinta.date} className="entry-item">
                      <div className="entry-row">
                        <span className="entry-date">
                          {merkinta.date.split('-').reverse().join('.')}
                        </span>
                        <span className="entry-km">
                          {muotoileKm(merkinta.km)} km
                        </span>
                        <button
                          className="entry-delete"
                          onClick={() => poistaPaiva(merkinta.date)}
                          aria-label="Poista päivän merkinnät"
                          title="Poista päivän merkinnät"
                        >
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M3 6h18" />
                            <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
                            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                          </svg>
                        </button>
                      </div>

                      {/* Päivän osamerkinnät näkyvät jos niitä on useampi */}
                      {merkinta.osat.length > 1 && (
                        <ul className="entry-parts">
                          {merkinta.osat.map((osa) => (
                            <li key={osa._id} className="entry-part">
                              <span className="entry-part-km">
                                {muotoileKm(osa.km)} km
                              </span>
                              <button
                                className="entry-part-delete"
                                onClick={() => poistaMerkinta(osa._id)}
                                aria-label="Poista merkintä"
                                title="Poista tämä merkintä"
                              >
                                ×
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          {/* Oikea palsta, koonnit, keskiarvot ja palkinnot */}
          <section className="diary-column">
            <div className="diary-card diary-card-highlight">
              <div className="card-head">
                <h2 className="card-title">Koonti</h2>

                {koonnit?.edelliset && (
                  <div className="period-switch" role="group" aria-label="Koonnin jakso">
                    <button
                      type="button"
                      className="period-button"
                      aria-pressed={jakso === 'nyt'}
                      onClick={() => vaihdaJakso('nyt')}
                    >
                      Nyt
                    </button>
                    <button
                      type="button"
                      className="period-button"
                      aria-pressed={jakso === 'edelliset'}
                      onClick={() => vaihdaJakso('edelliset')}
                    >
                      Edelliset
                    </button>
                  </div>
                )}
              </div>

              {koonnit && (
                <>
                  {/* Iso kokonaislukema */}
                  <div className="total-hero">
                    <span className="total-hero-label">Kilometrejä yhteensä</span>
                    <span className="total-hero-value">
                      {muotoileKm(koonnit.yhteensa)}
                      <span className="total-hero-unit">km</span>
                    </span>
                  </div>

                  {/* Kokonaislukema pysyy paikallaan, vain ruudukko vierii sivusuunnassa */}
                  <div
                    className="summary-track"
                    ref={koontiRata}
                    onScroll={kasitteleKoontiVieritys}
                  >
                    {koontiSivut.map((sivu) => (
                      <div key={sivu.jakso} className="summary-grid">
                        {sivu.ruudut.map((ruutu) => (
                          <div key={ruutu.nimi} className="summary-item">
                            <span className="summary-label">{ruutu.nimi}</span>
                            <span className="summary-value">
                              {muotoileKm(ruutu.km)}
                              <span className="summary-unit">km</span>
                            </span>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="diary-card">
              <h2 className="card-title">Päivittäinen keskiarvo</h2>

              {naytettavatKeskiarvot && (
                <div className="average-list">
                  <div className="average-row">
                    <span className="average-label">{jaksonAlku} viikko</span>
                    <div className="average-bar">
                      <div
                        className="average-fill average-fill-week"
                        style={{
                          width: `${(naytettavatKeskiarvot.viikko / suurinKeskiarvo) * 100}%`
                        }}
                      />
                    </div>
                    <span className="average-value">
                      {muotoileKm(naytettavatKeskiarvot.viikko)} km
                    </span>
                  </div>

                  <div className="average-row">
                    <span className="average-label">{jaksonAlku} kuukausi</span>
                    <div className="average-bar">
                      <div
                        className="average-fill average-fill-month"
                        style={{
                          width: `${(naytettavatKeskiarvot.kuukausi / suurinKeskiarvo) * 100}%`
                        }}
                      />
                    </div>
                    <span className="average-value">
                      {muotoileKm(naytettavatKeskiarvot.kuukausi)} km
                    </span>
                  </div>

                  <div className="average-row">
                    <span className="average-label">{jaksonAlku} vuosi</span>
                    <div className="average-bar">
                      <div
                        className="average-fill average-fill-year"
                        style={{
                          width: `${(naytettavatKeskiarvot.vuosi / suurinKeskiarvo) * 100}%`
                        }}
                      />
                    </div>
                    <span className="average-value">
                      {muotoileKm(naytettavatKeskiarvot.vuosi)} km
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="diary-card">
              <div className="card-head">
                <h2 className="card-title">Palkinnot</h2>

                {seuraavaPalkinto && koonnit && (
                  <span className="progress-text">
                    Seuraava {seuraavaPalkinto.raja} km, vielä{' '}
                    {muotoileKm(
                      Math.max(0, seuraavaPalkinto.raja - koonnit.yhteensa)
                    )}{' '}
                    km
                  </span>
                )}
              </div>

              {seuraavaPalkinto && koonnit && (
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${edistyminen}%` }}
                  />
                </div>
              )}

              <div className="trophy-grid">
                {palkinnot.map((palkinto) => (
                  <Palkinto
                    key={palkinto.raja}
                    raja={palkinto.raja}
                    avattu={palkinto.avattu}
                  />
                ))}
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default DiaryPage;