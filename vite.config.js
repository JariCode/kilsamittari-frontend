import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// Sovellus on juuressa sekä kehityksessä että tuotannossa (kilsamittari.jaricode.fi)
const base = '/'

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      // Uusi versio otetaan käyttöön vasta, kun käyttäjä painaa Päivitä
      registerType: 'prompt',
      // Rekisteröinti tehdään komponentissa PwaIlmoitukset
      injectRegister: false,
      manifest: {
        // Pysyvä tunniste, ei saa muuttaa julkaisun jälkeen
        id: '/',
        name: 'Kilsamittari',
        short_name: 'Kilsamittari',
        description: 'Kävelypäiväkirja, johon kirjaat kilometrit ja seuraat edistymistäsi.',
        lang: 'fi',
        display: 'standalone',
        start_url: `${base}paivakirja`,
        scope: base,
        theme_color: '#0b1120',
        background_color: '#0b1120',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        // Välimuistiin vain sovelluksen omat staattiset tiedostot
        // Backendille ei ole sääntöä, joten sen vastauksia ei tallenneta
        globPatterns: ['**/*.{js,css,html,svg,png}'],
        // Somekuvaa käyttävät vain muut palvelut, ei sovellus itse
        globIgnores: ['KilsamittariSome.png'],
        // Sivunavigointi palauttaa sovelluksen, jotta reitit ja kutsulinkit toimivat
        navigateFallback: 'index.html',
        // Rajapinta ja suorat tiedosto-osoitteet haetaan aina verkosta
        navigateFallbackDenylist: [/^\/api(\/|$)/, /\/[^/?]+\.[^/?]+(\?.*)?$/],
        cleanupOutdatedCaches: true,
        // Kaikki yhteen tiedostoon, jolloin palvelimella riittää yksi välimuistisääntö
        inlineWorkboxRuntime: true
      }
    })
  ],
})
