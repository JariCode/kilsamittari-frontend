import { useEffect, useRef, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import './PwaIlmoitukset.css';

// Tarkistaa uuden version, kun sovellukseen palataan
// Asennettu sovellus voi olla auki pitkään ilman sivun latausta
function seuraaPaluuta(rekisterointi) {
  if (!rekisterointi) {
    return;
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && navigator.onLine) {
      // Epäonnistunut tarkistus ei haittaa, seuraava paluu yrittää uudelleen
      rekisterointi.update().catch(() => {});
    }
  });
}

// Ilmoittaa verkon puuttumisesta ja uudesta versiosta
function PwaIlmoitukset() {
  const [eiVerkkoa, setEiVerkkoa] = useState(() => navigator.onLine === false);
  const [paivitetaan, setPaivitetaan] = useState(false);
  // Onko päivitystä pyydetty juuri tässä välilehdessä
  const paivitysPyydetty = useRef(false);

  const {
    needRefresh: [uusiVersio, setUusiVersio],
    updateServiceWorker
  } = useRegisterSW({
    onRegisteredSW: (osoite, rekisterointi) => seuraaPaluuta(rekisterointi),
    // Kutsutaan kaikissa välilehdissä, kun uusi versio on otettu käyttöön
    // Vain päivitystä pyytänyt välilehti ladataan, muissa voi olla kirjaus kesken
    onNeedReload: () => {
      if (paivitysPyydetty.current) {
        window.location.reload();
      }
    }
  });

  // Seurataan verkkoyhteyden tilaa
  useEffect(() => {
    const verkkoPalasi = () => setEiVerkkoa(false);
    const verkkoKatkesi = () => setEiVerkkoa(true);

    window.addEventListener('online', verkkoPalasi);
    window.addEventListener('offline', verkkoKatkesi);

    return () => {
      window.removeEventListener('online', verkkoPalasi);
      window.removeEventListener('offline', verkkoKatkesi);
    };
  }, []);

  // Ottaa uuden version käyttöön ja lataa sivun
  function paivita() {
    paivitysPyydetty.current = true;
    setPaivitetaan(true);
    updateServiceWorker();

    // Varmistus, jos versio on jo vaihdettu toisessa välilehdessä
    // tai selain ei ilmoita vaihdosta
    setTimeout(() => window.location.reload(), 3000);
  }

  if (!eiVerkkoa && !uusiVersio) {
    return null;
  }

  return (
    <div className="pwa-ilmoitukset" role="status">
      {eiVerkkoa && (
        <div className="pwa-ilmoitus pwa-ilmoitus-verkko">
          <p>Ei verkkoyhteyttä. Kirjauksia ei voi tallentaa.</p>
        </div>
      )}

      {uusiVersio && (
        <div className="pwa-ilmoitus">
          <p>
            Uusi versio on saatavilla. Tallenna keskeneräinen kirjaus ennen
            päivitystä.
          </p>
          <div className="pwa-toiminnot">
            <button
              type="button"
              className="pwa-myohemmin"
              onClick={() => setUusiVersio(false)}
              disabled={paivitetaan}
            >
              Myöhemmin
            </button>
            <button
              type="button"
              className="pwa-paivita"
              onClick={paivita}
              disabled={paivitetaan}
            >
              {paivitetaan ? 'Päivitetään...' : 'Päivitä'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default PwaIlmoitukset;
