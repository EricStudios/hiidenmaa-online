# Hiidenmaa Online – aloitusohje (ei vaadi IT-taitoja)

## Kerran tehtävä: pelin julkaisu omaan osoitteeseen

Repo on julkinen, joten GitHub voi julkaista pelin ilmaiseksi (GitHub Pages). Tee tämä kerran GitHubin
verkkosivulla, kirjautuneena:

1. Avaa https://github.com/EricStudios/hiidenmaa-online/settings/pages
2. Kohdassa **Build and deployment**: Source = **Deploy from a branch**, Branch = **main**, kansio **/ (root)** → **Save**.
3. Odota pari minuuttia. Peli aukeaa osoitteesta **https://ericstudios.github.io/hiidenmaa-online/**

Tämän jälkeen peli päivittyy itsestään noin minuutissa aina, kun hyväksyt (Merge) uuden PR:n.

> Tee tämä vasta, kun vaihe 0 on yhdistetty. Siihen asti online-versio jakaisi tallennukset yksinpelin
> kanssa (sama osoite `ericstudios.github.io`), ja vaihe 0 erottaa ne.

## Pelaaminen kaverin kanssa (m0.08: yhteinen maailma, jokaisella oma hahmo)

1. Molemmat avaavat osoitteen https://ericstudios.github.io/hiidenmaa-online/ (tietokone tai puhelin).
2. **Isäntä:** Moninpeli → **Uusi moninpelimaailma** tai valitse maailma ja **Isännöi**. Ruudulle tulee 6-merkkinen koodi
   (näkyy myös taukovalikossa ja Moninpeli-näkymässä).
   - Vanhan yksinpelimaailman saa moninpeliin: Moninpeli → **Tuo yksinpelistä** → Siirrä tai Kopioi. Kesken pelin: Esc → Moninpeli →
     **Avaa tämä maailma moninpeliin**.
   - **Liittymislinkki ja QR-koodi (v4.57):** isännän Moninpeli-näkymässä on QR-koodi ja nappi **Kopioi liittymislinkki** (puhelimella jakovalikko).
     Kaveri skannaa koodin puhelimen kameralla tai avaa linkin → peli aukeaa ja liittyy suoraan (jos nimi puuttuu, peli pyytää sen ensin).
     Jos puhelin ei lue koodia, napauta sitä: se vaihtuu mustavalkoiseksi. Linkki toimii vain, kun isäntä on pelissä.
3. **Kaveri:** Moninpeli → kirjoita nimi ja koodi → **Liity peliin** (tai avaa isännän linkki / skannaa QR-koodi).
4. Pelatkaa. Puut, kivet, marjat, maassa olevat tavarat, rakennukset, arkut, nuotiot, maanmuokkaus, taimet, pihka ja leirit ovat yhteisiä,
   samoin kellonaika, sää ja salamat. Arkkua voi käyttää yksi kerrallaan. Hautakumpu, ulottuvuudet ja pomot toimivat kaikilla; yö kuluu, kun kaikki ulkona olevat ovat sängyssä.
   Pomoilla on enemmän terveyttä useammalla pelaajalla, ja pomon saalis arvotaan jokaiselle omakseen (varattu omistajalleen 2 min).
   Kummallakin on omat grafiikka-asetukset – ne eivät vaikuta toiseen. **Chat:** paina Enter, kirjoita, Enter lähettää (puhelimella Lisää › Chat). Nimen voi vaihtaa kesken pelin (Esc → Moninpeli → Nimesi).
   Isäntä voi Moninpeli-valikossa **lukita** pelin (uudet eivät pääse mukaan) tai arpoa **uuden koodin**. Vain isäntä voi pysäyttää pelin – silloin se pysähtyy kaikilla; kaveri voi pyytää taukoa (Esc → **Pyydä taukoa**), ja isäntä saa ilmoituksen. Isännän maailma tallentuu isännän laitteelle (Moninpeli-listaan). Kaverin omat maailmat eivät muutu.
   **Oma hahmo:** jokaisella on oma reppu, varusteet, taso ja saavutukset. Kaverin hahmo tallentuu kaverin omalle laitteelle ja isännän maailmaan, ja kun hän liittyy samaan
   maailmaan uudelleen, hän jatkaa siitä mihin jäi (ensimmäisellä kerralla tyhjästä aloituspaikasta). Kuollessa tavarat jäävät hautakasaan, jonka vain
   omistaja voi kerätä. Tavaran voi antaa kaverille pudottamalla sen maahan.

**Varmuuskopio ja toinen laite (v4.61):**
- **Maailma mukaan toiselle laitteelle:** Asetukset › Tallennus › **Tallenna .txt-tiedostoon** (tai Kopioi koodi). Toisella laitteella Asetukset › Tallennus ›
  **Lataa .txt-tiedostosta** (tai liitä koodi → Lataa koodista) → **Jatka tätä maailmaa**. Peli jatkuu täsmälleen siitä, mihin jäit. Kun palaat takaisin, tee sama
  toiseen suuntaan – peli tunnistaa saman maailman ja varoittaa, jos laitteella on uudempi tallennus. **Tuo kopiona** tekee erillisen kopion.
- Moninpelimaailman varmuuskopiossa ovat kaikkien pelaajien hahmot. Vain isäntä saa sen; isäntä voi antaa oikeuden kaverille: Moninpeli › **Pelaajat ja oikeudet**.
- **Kaveri vaihtaa laitetta:** isäntä antaa Pelaajat-valikosta **Siirtokoodin** (tai kaveri tekee sen itse pelissä: Moninpeli › Jatka toisella laitteella). Uudella
  laitteella Moninpeli › "Jatkatko hahmoasi toiselta laitteelta?" → koodi → Liity peliin. Koodi toimii kerran, 24 h.

Yksinpelin maailmat (Hiidenmaa 1.0) saa kerran tuotua: Yksinpeli → **Tuo yksinpelin maailmat**. Alkuperäiset jäävät yksinpeliin.

Ei asennuksia, ei maksuja, ei palvelinta. Toimii samassa wifissä ja eri paikoista internetin yli.

## Jos ei toimi

| Ongelma | Kokeile |
| --- | --- |
| Koodi ei toimi | Tarkista, että isäntä on vielä pelissä ja koodi on kirjoitettu oikein. Luo uusi peli. |
| "Eri versio" | Molemmat päivittävät sivun (vedä alas puhelimella / F5 tietokoneella). |
| "Yhteys ei auennut" | Kokeilkaa samaa wifiä. Osa mobiili- ja koulu-/työverkoista estää suoran yhteyden. |
| Peli on vanha versio | Päivitä sivu. Uusi versio näkyy noin minuutin päästä Mergestä. |
| Kaikki muu | Yksinpeli toimii aina: https://ericstudios.github.io/hiidenmaa/ |

## Uuden Claude-session aloitus

Avaa uusi Claude Code -sessio, valitse repoksi **EricStudios/hiidenmaa-online** ja liitä siihen viimeksi saamasi
prompt. Claude lukee `CLAUDE.md`:n ja `docs/MONINPELI.md`:n, joissa on koko suunnitelma.
