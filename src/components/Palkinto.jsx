// Viisisakaraisen tähden ääriviiva
const TAHTI = 'M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z';

// Jokaisella rajalla on oma muoto, koko ja väri
// Ensimmäinen väri on vaalea tekstiväri, viimeinen on kehyksen väri
const KUVAKKEET = {
  // Pronssimitali
  100: {
    koko: 22,
    varit: ['#f0b48a', '#a85a2a'],
    piirra: (tayte) => (
      <>
        <circle cx="12" cy="12" r="9" fill={tayte} />
        <circle cx="12" cy="12" r="6.2" fill="none" stroke="#fff" strokeOpacity="0.45" />
      </>
    )
  },
  // Hopeamitali nauhalla
  200: {
    koko: 25,
    varit: ['#f1f5f9', '#8593a8'],
    piirra: (tayte) => (
      <>
        <path d="M7 1h4l2 7H9zM17 1h-4l-2 7h4z" fill="#38bdf8" />
        <circle cx="12" cy="15" r="7.5" fill={tayte} />
        <circle cx="12" cy="15" r="5" fill="none" stroke="#fff" strokeOpacity="0.6" />
      </>
    )
  },
  // Kultatähti
  500: {
    koko: 28,
    varit: ['#fde68a', '#eab308'],
    piirra: (tayte) => (
      <path d={TAHTI} fill={tayte} stroke={tayte} strokeWidth="1.6" strokeLinejoin="round" />
    )
  },
  // Kultapokaali
  1000: {
    koko: 30,
    varit: ['#fde047', '#d97706'],
    piirra: (tayte) => (
      <>
        <path
          d="M6.5 5H3.2c0 4 1.4 6.4 4.6 6.8M17.5 5h3.3c0 4-1.4 6.4-4.6 6.8"
          fill="none"
          stroke={tayte}
          strokeWidth="1.8"
        />
        <path d="M6 2.5h12V9a6 6 0 0 1-12 0zM10.8 14h2.4v4h-2.4zM7 18h10v3.5H7z" fill={tayte} />
      </>
    )
  },
  // Vihreä kilpi
  1500: {
    koko: 30,
    varit: ['#86efac', '#15803d'],
    piirra: (tayte) => (
      <>
        <path d="M12 1.5l9 3v7c0 5.6-3.8 9.3-9 11-5.2-1.7-9-5.4-9-11v-7z" fill={tayte} />
        <path
          d="M7.8 12l3 3 5.4-6"
          fill="none"
          stroke="#fff"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    )
  },
  // Timantti
  2000: {
    koko: 32,
    varit: ['#bae6fd', '#0284c7'],
    piirra: (tayte) => (
      <>
        <path d="M6 3h12l5 6.5L12 22 1 9.5z" fill={tayte} />
        <path
          d="M1 9.5h22M6 3l3 6.5L12 22l3-12.5L18 3M9 9.5L12 3l3 6.5"
          fill="none"
          stroke="#fff"
          strokeOpacity="0.6"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
      </>
    )
  },
  // Kruunu
  3000: {
    koko: 34,
    varit: ['#ddd6fe', '#7c3aed'],
    piirra: (tayte) => (
      <>
        <path d="M2 6.5l5 4.5L12 3l5 8 5-4.5L20 17H4zM4 18.5h16V21H4z" fill={tayte} />
        <circle cx="2" cy="5.5" r="1.5" fill={tayte} />
        <circle cx="12" cy="2.5" r="1.5" fill={tayte} />
        <circle cx="22" cy="5.5" r="1.5" fill={tayte} />
        <circle cx="12" cy="13.5" r="1.7" fill="#fff" fillOpacity="0.85" />
      </>
    )
  },
  // Monivärinen pokaali seppeleellä
  5000: {
    koko: 38,
    varit: ['#4ade80', '#38bdf8', '#e879f9'],
    piirra: (tayte) => (
      <>
        <path
          d="M5.5 5C1.5 9 1.5 16 7.5 20.5M18.5 5c4 4 4 11-2 15.5"
          fill="none"
          stroke={tayte}
          strokeWidth="1.3"
        />
        <path
          d="M3.7 8L.8 6.5M2.8 11.5L0 11.2M3.3 15L.8 16.3M20.3 8l2.9-1.5M21.2 11.5l2.8-.3M20.7 15l2.5 1.3"
          fill="none"
          stroke={tayte}
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <path d="M6.5 4h11v5.5a5.5 5.5 0 0 1-11 0zM11 14.5h2V18h-2zM8 18h8v3H8z" fill={tayte} />
        <path
          d="M12 5.6l1.1 2.2 2.4.3-1.8 1.7.4 2.4-2.1-1.1-2.1 1.1.4-2.4-1.8-1.7 2.4-.3z"
          fill="#fff"
        />
      </>
    )
  }
};

// Yksittäinen palkinto, lukittuna näkyy vain lukko jotta palkinto paljastuu vasta avattaessa
function Palkinto({ raja, avattu }) {
  // Tuntematon raja saa pokaalin, jotta sivu ei kaadu jos backendiin lisätään raja
  const { koko, varit, piirra } = KUVAKKEET[raja] ?? KUVAKKEET[1000];
  const liukuvariId = `palkinto-${raja}`;

  // Lukko varaa saman korkeuden kuin palkinto, jotta kortti ei kasva avattaessa
  if (!avattu) {
    return (
      <div className="trophy-item">
        <span className="trophy-icon" style={{ minHeight: koko }}>
          <svg width="26" height="26" viewBox="0 0 24 24" role="img" aria-label="Lukittu">
            <defs>
              <linearGradient
                id={liukuvariId}
                gradientUnits="userSpaceOnUse"
                x1="5"
                y1="3"
                x2="19"
                y2="21"
              >
                <stop offset="0" stopColor="#4ade80" />
                <stop offset="1" stopColor="#38bdf8" />
              </linearGradient>
            </defs>
            <g
              fill="none"
              stroke={`url(#${liukuvariId})`}
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" />
              <rect
                x="4.75"
                y="10.5"
                width="14.5"
                height="10.5"
                rx="3.25"
                fill={`url(#${liukuvariId})`}
                fillOpacity="0.14"
              />
              <path d="M12 14.75v2" strokeWidth="2" />
            </g>
          </svg>
        </span>
        <span className="trophy-value">{raja} km</span>
      </div>
    );
  }

  return (
    <div
      className="trophy-item trophy-item-unlocked"
      style={{
        '--palkinto-vari': varit[varit.length - 1],
        '--palkinto-vaalea': varit[0]
      }}
    >
      <span className="trophy-icon">
        <svg width={koko} height={koko} viewBox="0 0 24 24" aria-hidden="true">
          <defs>
            <linearGradient
              id={liukuvariId}
              gradientUnits="userSpaceOnUse"
              x1="3"
              y1="2"
              x2="21"
              y2="22"
            >
              {varit.map((vari, i) => (
                <stop key={vari} offset={i / (varit.length - 1)} stopColor={vari} />
              ))}
            </linearGradient>
          </defs>
          {piirra(`url(#${liukuvariId})`)}
        </svg>
      </span>

      <span className="trophy-value">{raja} km</span>
    </div>
  );
}

export default Palkinto;
