import { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import apiFetch from '../api/apiClient.js';
import TermsModal from '../components/TermsModal.jsx';
import PrivacyModal from '../components/PrivacyModal.jsx';
import './AuthPage.css';

// Lukee kutsukoodin osoitteen risuaidan jälkeisestä osasta (#kutsu=koodi)
// Tämä osa ei lähde palvelimelle, joten koodi ei päädy lokeihin
function lueKutsukoodi(hash) {
  return new URLSearchParams(hash.slice(1)).get('kutsu') || '';
}

function RegisterPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // Kumpi laki-ikkuna on auki, tai null jos molemmat kiinni
  const [avoinLaki, setAvoinLaki] = useState(null);
  // Tili on luotu, mutta automaattinen kirjautuminen ei onnistunut
  const [tiliLuotu, setTiliLuotu] = useState(false);
  const navigate = useNavigate();
  const { hash } = useLocation();

  // Koodi luetaan suoraan osoitteesta, sitä ei tallenneta mihinkään
  const kutsukoodi = lueKutsukoodi(hash);

  // Lomakkeen lähetys
  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Luodaan tili
      await apiFetch('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ username, password, inviteCode: kutsukoodi })
      });

      try {
        // Kirjataan käyttäjä heti sisään samoilla tunnuksilla
        await apiFetch('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ username, password })
        });
      } catch {
        // Kutsu on jo käytetty, joten lomaketta ei voi lähettää uudelleen
        setTiliLuotu(true);
        return;
      }

      // Siirrytään suoraan päiväkirjaan, käytetty kutsulinkki ei jää historiaan
      navigate('/paivakirja', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      {/* Taustan hehkut */}
      <div className="auth-glow auth-glow-1" />
      <div className="auth-glow auth-glow-2" />

      {/* Animoitu askelpolku taustalla */}
      <svg className="auth-path" viewBox="0 0 1200 800" preserveAspectRatio="none">
        <path
          className="auth-path-line"
          d="M-50,700 Q200,600 350,500 T650,350 T950,200 T1250,80"
          fill="none"
        />
      </svg>

      <div className="auth-card">
        <Link to="/" className="auth-logo">
          Kilsa<span className="auth-logo-accent">mittari</span>
        </Link>

        {tiliLuotu ? (
          <>
            <h1 className="auth-title">Tili on luotu</h1>
            <p className="auth-switch">
              <Link to="/kirjaudu" replace>Kirjaudu sisään</Link>
            </p>
          </>
        ) : !kutsukoodi ? (
          <>
            <h1 className="auth-title">Luo tili</h1>
            <p className="auth-subtitle">Rekisteröityminen vaatii kutsun</p>
            <p className="auth-switch">
              Onko sinulla jo tili? <Link to="/kirjaudu">Kirjaudu tästä</Link>
            </p>
          </>
        ) : (
          <>
            <h1 className="auth-title">Luo tili</h1>
            <p className="auth-subtitle">Aloita matkasi ja seuraa kävelyjäsi</p>

            {error && <div className="auth-error">{error}</div>}

            <form onSubmit={handleSubmit} className="auth-form">
              <label className="auth-label">
                Käyttäjätunnus
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="auth-input"
                  minLength={3}
                  maxLength={20}
                  autoComplete="username"
                  required
                />
              </label>

              <label className="auth-label">
                Salasana
                {/* Kentän ympärille kääre, jotta nappi saadaan sisälle */}
                <div className="auth-input-wrap">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="auth-input auth-input-password"
                    minLength={8}
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    className="auth-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Piilota salasana' : 'Näytä salasana'}
                    title={showPassword ? 'Piilota salasana' : 'Näytä salasana'}
                  >
                    {showPassword ? (
                      /* Silmä kiinni, viiva päällä */
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                        <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    ) : (
                      /* Silmä auki */
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </label>

              <p className="auth-hint">
                Vähintään 8 merkkiä, iso ja pieni kirjain sekä numero
              </p>

              <button type="submit" className="auth-submit" disabled={loading}>
                {loading ? 'Rekisteröidään...' : 'Rekisteröidy'}
              </button>
            </form>

            <p className="auth-switch">
              Onko sinulla jo tili? <Link to="/kirjaudu">Kirjaudu tästä</Link>
            </p>
          </>
        )}

        <p className="legal-links">
          <button type="button" onClick={() => setAvoinLaki('terms')}>
            Käyttöehdot
          </button>
          <span className="legal-links-erotin">·</span>
          <button type="button" onClick={() => setAvoinLaki('privacy')}>
            Tietosuojaseloste
          </button>
        </p>
      </div>

      {avoinLaki === 'terms' && <TermsModal onClose={() => setAvoinLaki(null)} />}
      {avoinLaki === 'privacy' && <PrivacyModal onClose={() => setAvoinLaki(null)} />}
    </div>
  );
}

export default RegisterPage;