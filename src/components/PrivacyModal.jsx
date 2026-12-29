import './LegalModal.css';

// Tietosuojaseloste-ikkuna, joka avautuu linkistä
// Sulkeutuu taustaa tai sulkupainiketta painamalla
function PrivacyModal({ onClose }) {
  // Estetään klikkauksen läpimeno sisällöstä taustalle
  function estaSulku(e) {
    e.stopPropagation();
  }

  return (
    <div className="legal-overlay" onClick={onClose}>
      <div className="legal-modal" onClick={estaSulku}>
        <button className="legal-close" onClick={onClose} aria-label="Sulje">
          ×
        </button>

        <h2 className="legal-title">Tietosuojaseloste</h2>
        <p className="legal-updated">Päivitetty 29.12.2026</p>

        <div className="legal-content">
          <p>
            Tämä seloste kertoo, miten henkilötietojasi käsitellään EU:n
            yleisen tietosuoja-asetuksen (GDPR) ja Suomen tietosuojalain
            mukaisesti.
          </p>

          <h3>Rekisterinpitäjä</h3>
          <p>
            Kilsamittari on opiskelijaprojekti. Rekisterinpitäjä on JariCode
            (jaricode.fi). Yhteyttä palveluun liittyvissä tietosuoja-asioissa voi ottaa osoitteeseen jaricode@elisanet.fi. {/*Tähän oma sähköpostiosoite */}
          </p>

          <h3>Mitä tietoja kerätään</h3>
          <p>
            Käyttäjätunnus ja salasana suojattuna, ei koskaan selkokielisenä.
            Kävelymerkinnät eli päivämäärät ja kilometrit. Jos otat käyttöön
            Terveys-tuonnin, Terveys-sovelluksesta tuodut kävelytiedot
            tallennetaan samalla tavalla, ja tuontiavain tallennetaan
            suojattuna. Tuoduista kävelyistä tallennetaan myös treenin tarkka
            alkuaika, jotta sama kävely ei tallennu kahdesti. Lisäksi
            tallennetaan tilisi luontiaika, roolisi (käyttäjä tai ylläpitäjä)
            ja viimeisin kirjautumisaikasi.
          </p>
          <p>
            Tilin voi luoda vain ylläpitäjän lähettämällä kutsulinkillä, joka
            toimii kerran ja on voimassa 24 tuntia. Kutsusta tallennetaan vain
            sen voimassaoloon ja käyttöön liittyvät tiedot, ei kutsutun nimeä
            tai sähköpostiosoitetta.
          </p>

          <h3>Käsittelyn peruste</h3>
          <p>
            Tietoja käsitellään käyttäjätilin luomiseksi ja palvelun
            tarjoamiseksi eli sopimuksen täytäntöönpanemiseksi. Tietoja
            käytetään ainoastaan kirjautumiseen ja kävelypäiväkirjan
            toimintaan.
          </p>
          <p>
            Tietoja ei käytetä mainontaan eikä niitä luovuteta ulkopuolisille
            heidän omiin tarkoituksiinsa. Palvelun toteutukseen käytetään
            palveluntarjoajia, jotka käsittelevät tietoja rekisterinpitäjän
            puolesta:
          </p>
          <ul>
            <li>Domainhotelli: verkkosivut, Suomi</li>
            <li>Render: taustapalvelu, yhdysvaltalainen palveluntarjoaja</li>
            <li>MongoDB Atlas: tietokanta, palvelimet Ruotsissa (EU)</li>
          </ul>
          <p>
            Palveluntarjoajat voivat käsitellä tietoja myös EU- ja ETA-alueen
            ulkopuolella. Silloin tiedot suojataan EU:n hyväksymillä tavoilla,
            kuten vakiosopimuslausekkeilla tai EU:n ja Yhdysvaltojen
            tietosuojakehyksellä.
          </p>

          <h3>Loki</h3>
          <p>
            Palvelu tallentaa lokiin tapahtumia, kuten rekisteröinnit,
            kirjautumiset, uloskirjautumiset ja ylläpidon tekemät muutokset.
            Myös kutsun luonti ja peruminen kirjataan lokiin ylläpitäjän
            käyttäjätunnuksella.
            Loki sisältää käyttäjänimiä ja tapahtuman ajankohdan, ja sitä
            käytetään palvelun turvallisuuden varmistamiseen. Käsittelyn
            peruste on rekisterinpitäjän oikeutettu etu eli palvelun
            suojaaminen väärinkäytöksiltä. Lokitiedot
            poistetaan automaattisesti, kun ne ovat 12 kuukautta vanhoja.
          </p>
          <p>
            Palvelun suojaamiseen väärinkäytöksiltä käytetään myös
            IP-osoitetta. Sitä ei tallenneta palvelun omaan lokiin, mutta se
            voi näkyä palveluntarjoajien lokeissa niiden omien säilytysaikojen
            ajan.
          </p>

          <h3>Evästeet</h3>
          <p>
            Palvelu käyttää vain välttämättömiä evästeitä, jotka pitävät sinut
            kirjautuneena ja suojaavat palvelua väärinkäytöksiltä. Ne ovat
            voimassa enintään 7 päivää. Evästeitä ei käytetä seurantaan tai
            mainontaan.
          </p>
          <p>
            Laitteellesi tallennetaan myös sovelluksen omia tiedostoja, kuten
            kuvakkeet, jotta sovellus avautuu nopeasti. Niissä ei ole
            henkilötietojasi eikä kävelymerkintöjäsi.
          </p>

          <h3>Tietojen säilytysaika</h3>
          <p>
            Käyttäjätietosi ja kävelymerkintäsi säilytetään niin kauan kuin
            käyttäjätilisi on olemassa. Kun poistat tilisi, käyttäjätietosi ja
            kävelymerkintäsi poistetaan pysyvästi. Pitkään käyttämättömät tilit
            voidaan poistaa, kun tiliin ei ole kirjauduttu neljään kuukauteen.
            Lokitiedot poistetaan automaattisesti 12 kuukauden kuluttua.
            Kutsujen tiedot poistetaan automaattisesti 30 päivän kuluttua
            kutsun vanhenemisesta.
          </p>

          <h3>Oikeutesi</h3>
          <p>
            Sinulla on oikeus tarkastaa itseäsi koskevat tiedot, oikaista
            virheelliset tiedot ja poistaa tilisi. Voit myös pyytää käsittelyn
            rajoittamista, saada antamasi tiedot koneellisesti luettavassa
            muodossa ja vastustaa lokitietojen käsittelyä. Voit poistaa tilisi
            ja kävelytietosi itse profiilisivulta. Lokitiedot poistuvat 12
            kuukauden kuluttua. Muut pyynnöt voit lähettää yllä olevaan
            sähköpostiosoitteeseen, ja niihin vastataan kuukauden kuluessa.
          </p>
          <p>
            Sinulla on myös oikeus tehdä
            valitus tietosuojavaltuutetun toimistolle, jos katsot että
            tietojasi käsitellään lainvastaisesti.
          </p>
        </div>
      </div>
    </div>
  );
}

export default PrivacyModal;
