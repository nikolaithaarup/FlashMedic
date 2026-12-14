# Akut hjertesygdom: kilder og faglig afgrænsning

Kontrolleret **14. december 2026**. Status: **independent-review-required**.

Den guidede udgave dækker fire eksisterende lektioner uden at ændre deres niveau eller ID. Tekst, scenarier og svarforklaringer er originalt formuleret på dansk. Materialet er undervisning i mekanismer og klinisk vurdering; det udgør ikke en lokal behandlingsinstruks.

| Guidet emne | Bevaret lektion | Niveau | Fokus |
| --- | --- | --- | --- |
| `cardiology-acs` | `clinical-acs` | Elev | Iskæmi, ACS-mistanke og begrænsninger ved EKG, SpO₂ og troponin |
| `cardiology-heart-failure` | `clinical-heart-failure` | Elev | Stase, væskeomfordeling og organperfusion |
| `cardiology-rhythm` | `clinical-rhythm` | Elev | Elektrisk beskrivelse, klinisk tolerance og årsag versus kompensation |
| `cardiology-shock` | `clinical-shock-mechanisms` | Behandler | Hypovolæmisk, kardiogen, distributiv og obstruktiv mekanisme |

Hvert emne har fem korte trin, ét indlejret kontrolspørgsmål og fire afsluttende opgaver inklusive en mundtlig opgave med tre vurderingspunkter. I alt: **20 trin og 20 spørgsmål**. Svar og trin har eksplicitte kildehenvisninger; forkert svar fører til et relevant trin i samme emne.

## Verificerede primærkilder

| Kilde i indholdet | Verificeret materiale og anvendelse |
| --- | --- |
| `cardiology-esc-acs-2023` | [ESC ACS 2023](https://academic.oup.com/eurheartj/article/44/38/3720/7243210), især §3.1–3.2: klinisk kontekst, tidligt EKG og mulighed for ACS ved normalt første EKG. [ESC's officielle guidelineindgang](https://www.escardio.org/guidelines/clinical-practice-guidelines/all-esc-practice-guidelines/acute-coronary-syndromes/) blev også kontrolleret. |
| `cardiology-universal-mi-2026` | [Fifth Universal Definition of Myocardial Infarction 2026](https://academic.oup.com/eurheartj/article/47/40/5911/8766309), indledning og §6.1: myokardieskade og forholdet til iskæmi. [Officiel ESC-indgang](https://www.escardio.org/guidelines/clinical-practice-guidelines/all-esc-practice-guidelines/universal-definition-myocardial-infarction/) bekræfter den nye udgave. [Rettelsen](https://academic.oup.com/eurheartj/article/47/45/6763/8965093) vedrører godkendelsesorganer i appendikset, ikke de kliniske udsagn anvendt her. |
| `cardiology-esc-hf-2026` | [ESC hjertesvigt 2026](https://academic.oup.com/eurheartj/article/47/38/5346/8766302), §7.3 og underafsnit: stase, hypoperfusion, lungeødem, væskeomfordeling og blandingsmekanismer. [ESC's officielle side](https://www.escardio.org/guidelines/clinical-practice-guidelines/all-esc-practice-guidelines/heart-failure) bekræfter, at 2026-udgaven erstatter tidligere vejledning. |
| `cardiology-rcuk-als-2025` | [RCUK ALS 2025](https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/adult-advanced-life-support-guidelines), især peri-arrest-arytmier: klinisk stabilitet, synkope, shock, iskæmi og hjertesvigt. Siden har også en opdateret takykardialgoritme fra marts 2026; energier og medicin fra denne er ikke gengivet. |
| `cardiology-rcuk-abcde` | [RCUK ABCDE](https://www.resus.org.uk/library/abcde-approach), opdateret juli 2024: gentagen vurdering, tidlig hjælp og mulighed for shock trods bevaret blodtryk. Behandlingsdoser fra siden bruges ikke. |
| `cardiology-who-bec-shock` | [WHO/ICRC Basic Emergency Care](https://hlh.who.int/docs/librariesprovider4/clinical-care/who-icrc-basic-emergency-care.pdf), modul 4, særligt trykside 97: volumenmangel, karudvidelse, hæmmet fyldning og primært pumpesvigt. Anvendes til mekanismer; ældre behandlingsanvisninger overføres ikke til dansk præhospital praksis. |
| `cardiology-os-electrical` | [OpenStax 19.2](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-2-cardiac-muscle-and-electrical-activity): elektriske signaler, ledningssystem og EKG-komponenter. |
| `cardiology-os-output` | [OpenStax 19.4](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-4-cardiac-physiology): minutvolumen som frekvens × slagvolumen og påvirkning af frekvens. |
| `cardiology-os-gas` | [OpenStax 22.4](https://openstax.org/books/anatomy-and-physiology-2e/pages/22-4-gas-exchange): ventilation, perfusion og gasudveksling. |

Oxford-teksterne fra 2026 blev verificeret gennem indekserede uddrag af selve de primære publikationer samt de officielle ESC-indgange, da direkte HTML-åbning var ustabil. Ingen sekundære blogreferater er brugt til svarnøglerne.

## Opdateringer og redaktionelle valg

Den første kildekontrol fandt, at ESC **2026** havde afløst hjertesvigtdokumenterne fra 2021/2023. Den opdaterede definition af myokardieinfarkt fra 2026 erstatter desuden den tidligere numeriske typeinddeling. Indholdet henviser derfor til de nye primære dokumenter og bruger ikke type 1/type 2 som aktuel undervisningsklassifikation. De detaljerede kriterier for primært, sekundært og procedurerelateret infarkt samt den nye EF-klassifikation ligger uden for disse fire introducerende emner.

De kliniske spørgsmål prøver især fejlslutninger: normalt EKG udelukker ikke ACS; troponin alene beviser ikke koronartrombose; stase er ikke automatisk shock; normal trykmåling eller varm hud udelukker ikke hypoperfusion; regelmæssig elektrisk aktivitet beviser ikke puls. Beregningen 100/min × 35 ml = 3,5 L/min er en afgrænset modelopgave, ikke en klinisk tærskel.

Shock sammenlignes på to små sorteringsfelter med to rækker hver. Opgaverne angiver mekanismen på forhånd, så eleven ikke skal stille en sikker diagnose ud fra et isoleret symptom. De mundtlige opgaver er tydeligt selvvurderede.

## Illustrationer og model

| Emne | Eksisterende licenserede perspektiver |
| --- | --- |
| ACS | `heart-internal`, `resp-lungs`, `resp-alveolar-wall` |
| Hjertesvigt | `heart-internal`, `resp-alveolar-wall`, `neuro-brain` |
| Rytme og klinik | `heart-internal`, `heart-conduction`; eksisterende sinuskomponentskitse og `cardiac`-model |
| Shock | `neuro-brain`, `heart-internal`, `skin-servier`, `resp-pleura` |

Der er ikke tilføjet, tegnet eller ændret billedfiler. Kilder, licenser, kreditering og koordinater ligger fortsat i de fælles illustrationsregistre. Normal anatomi bruges til orientering og mekanisme; den viser ikke koronartrombose, patologisk EKG, ødemvæske eller en konkret patients perfusion. Der stilles ingen anatomisk identifikationsopgave på skjulte strukturer. Det labelholdige pleurabillede bruges kun til undervisning.

## Uafhængig gennemgang, som fortsat kræves

En kliniker og underviser skal gennemgå formuleringer og svarnøgler, kontrollere dansk anvendelse af 2026-kilderne og vurdere niveauet. De bør især efterprøve troponin/iskæmi-distinktionen, stase versus hypoperfusion, overlap mellem shockmekanismer og rytmens kliniske betydning. Ingen regional ordination, behandlingskompetence, kardioversionsenergi, medicindosis eller invasiv procedure gives af dette kursus.

`scripts/testTheoryCardiacResuscitationContent.ts` bruger direkte kursusimport og eksplicitte positive/negative kliniske fixtures. Den kontrollerer blandt andet bevarede ID/niveauer, kilde- og repetitionslinks, billedvariation, korte sorteringsfelter, enhedskonvertering og de angivne fejlslutninger. Fælles katalogvalidering og browserkontrol af mobil/desktop udføres ved integration. Tests er ikke uafhængig klinisk godkendelse.
