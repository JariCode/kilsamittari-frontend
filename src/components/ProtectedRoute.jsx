import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import apiFetch from '../api/apiClient.js';

// Suojaa reitit joihin pääsee vain kirjautuneena
function ProtectedRoute({ children }) {
  const [tila, setTila] = useState('ladataan');
  // Kasvaa jokaisella uudella yrityksellä, jolloin tarkistus tehdään uudelleen
  const [yritys, setYritys] = useState(0);

  useEffect(() => {
    // Tarkistetaan onko käyttäjä kirjautunut
    async function tarkistaKirjautuminen() {
      try {
        await apiFetch('/api/auth/me');
        setTila('kirjautunut');
      } catch (err) {
        // Vain verkkovirhe näyttää ilmoituksen, muut virheet ohjaavat kirjautumiseen
        setTila(err.verkkovirhe ? 'ei-yhteytta' : 'ei-kirjautunut');
      }
    }

    tarkistaKirjautuminen();
  }, [yritys]);

  // Tekee kirjautumisen tarkistuksen uudelleen
  function yritaUudelleen() {
    setTila('ladataan');
    setYritys((nykyinen) => nykyinen + 1);
  }

  if (tila === 'ladataan') {
    return (
      <div className="route-loading">
        <div className="route-spinner" />
      </div>
    );
  }

  // Suojattua sisältöä ei näytetä, koska kirjautumista ei voitu tarkistaa
  if (tila === 'ei-yhteytta') {
    return (
      <div className="route-loading route-offline">
        <h1 className="route-offline-title">Ei verkkoyhteyttä</h1>
        <button
          type="button"
          className="route-offline-button"
          onClick={yritaUudelleen}
        >
          Yritä uudelleen
        </button>
      </div>
    );
  }

  if (tila === 'ei-kirjautunut') {
    return <Navigate to="/kirjaudu" replace />;
  }

  return children;
}

export default ProtectedRoute;
