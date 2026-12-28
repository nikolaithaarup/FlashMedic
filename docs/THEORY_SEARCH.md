# Søgning i Faglig teori

**28. december 2026**

Fra faglisten og kategorierne søger eleven på tværs af hele kataloget. Fra et fag er **I dette fag** valgt fra start. **Alle fag** udvider søgningen uden at slette teksten. Et søgeord kan finde en lektion uden for de valgte filtre. Resultatet viser fag, emne og niveau. Det åbner det samme emne som faglisten med det samme bogmærke og den samme fremgang.

Når man kommer tilbage fra et resultat, kan man åbne søgningen igen med den tidligere tekst og afgrænsning. Valg af kategori, niveau, gruppe og side hører til visningen. Vi gemmer hverken søgetekst eller disse filtre på elevens konto. Ved genindlæsning bruges den almindelige adresse med fag og emne.

## Hvad får en lektion til at ligge øverst?

- [Søgeindekset](../src/features/theory/learning/search.ts) bruger overskrifter, læringsmål, fagord, undervisningstekst, diagrammer, billedtekster, modeltrin og markørnavne. Svarnøgler, brugersvar og patientdata indgår ikke.
- Hele, redaktionelt valgte [søgeudtryk](../src/features/theory/learning/searchAliases.ts) får forrang. En søgning på glukagon går til behandlingslektionen. Den beslægtede hormonfysiologi er fortsat søgbar. RAAS går til nyrefysiologi, mens den afgrænsede søgning i Farmakologi finder renin-angiotensin-systemets lægemidler.
- Flere ord skal alle kunne findes i samme emne. Hele ord i titlen vejer tungere end en omtale i brødteksten. Korte udtryk som KOL skal matche et helt ord, så fx kollagen ikke kommer med. Fra fire tegn kan begyndelsen af et ord også give et resultat.
- Store og små bogstaver, accenter og bløde bindestreger ændrer ikke resultatet. Æ kan skrives ae, ø som o og å som a. De græske bogstaver α og β kan skrives alfa og beta. Bindestreger i sammensatte navne tillader kompakt stavning. Vi slår ikke vilkårlige naboord sammen og retter ikke automatisk til et lægemiddel med et lignende navn.
- Et søgeudtryk angiver, hvor man kan lære om stoffet eller gruppen. En oversigt over en gruppe kan være mere generel end det produkt, man søger på. Søgeord er hverken produktanvisninger, oplysning om tilgængelighed, dosisforslag eller tilladelse til at give medicin.

## Kontrol af navne

Kilderne er brugt til at kontrollere navn og stof. Ældre produktlister og forsyningsmeddelelser kan belyse et kendt handelsnavn uden at afgøre, om præparatet aktuelt markedsføres. Se også [den faglige afgrænsning](PHARMACOLOGY_REVIEW.md).

| Navn og kilde | Stof |
| --- | --- |
| [Brilique](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=6258) | ticagrelor |
| [Buccolam](https://www.ema.europa.eu/da/medicines/human/EPAR/buccolam) | midazolam |
| [Cordarone](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=5081) | amiodaron |
| [Cyklokapron](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=6308) | tranexamsyre (oral formulering i kilden) |
| [Durogesic](https://www.ema.europa.eu/da/documents/referral/durogesic-article-30-referral-questions-and-answers-durogesic-and-associated-names-fentanyl-transdermal-patches_da.pdf#page=1) | fentanyl |
| [Eliquis](https://www.ema.europa.eu/da/documents/product-information/eliquis-epar-product-information_da.pdf#page=37) | apixaban |
| [EpiPen](https://laegemiddelstyrelsen.dk/da/godkendelse/kontrol-og-inspektion/mangel-paa-medicin/meddelelser-om-forsyning-af-medicin/human-2026/epipen-300-mikrogram-forsyningsvanskelighed/?desktop-css-only=false) | adrenalin |
| [Forxiga](https://www.ema.europa.eu/da/documents/product-information/forxiga-epar-product-information_da.pdf#page=2) | dapagliflozin |
| [Furix](https://laegemiddelstyrelsen.dk/ftp-upload/recept_lm_gen_uklaus_til.pdf#page=14) | furosemid |
| [GlucaGen](https://laegemiddelstyrelsen.dk/da/godkendelse/kontrol-og-inspektion/mangel-paa-medicin/meddelelser-om-forsyning-af-medicin/human-2026/glucagen-forsyningsvanskelighed/~/media/85764368C9A442488BA7277D46B85FE0.ashx#page=2) | glukagon |
| [Hjertemagnyl](https://laegemiddelstyrelsen.dk/ftp-upload/Recept_lm_klaus_til.pdf#page=5) | acetylsalicylsyre |
| [Ipren](https://www.ema.europa.eu/en/documents/referral/ibuprofen-and-dexibuprofen-article-31-referral-annex-i_en.pdf#page=52) | ibuprofen |
| [Jardiance](https://www.ema.europa.eu/da/documents/product-information/jardiance-epar-product-information_da.pdf#page=2) | empagliflozin |
| [Marevan](https://laegemiddelstyrelsen.dk/ftp-upload/recept_lm_gen_uklaus_til.pdf#page=8) | warfarin |
| [Nyxoid](https://www.ema.europa.eu/da/documents/product-information/nyxoid-epar-product-information_da.pdf#page=2) | naloxon |
| [Ozempic](https://www.ema.europa.eu/en/medicines/human/EPAR/ozempic) | semaglutid |
| [Panodil](https://laegemiddelstyrelsen.dk/da/nyheder/2018/depotformuleret-paracetamol-forbliver-paa-markedet-i-danmark/) | paracetamol |
| [Plavix](https://www.ema.europa.eu/da/documents/overview/plavix-epar-medicine-overview_da.pdf#page=1) | clopidogrel |
| [Pradaxa](https://laegemiddelstyrelsen.dk/da/godkendelse/kontrol-og-inspektion/mangel-paa-medicin/meddelelser-om-forsyning-af-medicin/human-2026/pradaxa-150-milligram-overtrukket-granulat-forsyningsvanskelighed/) | dabigatran |
| [Solu-Medrol](https://www.ema.europa.eu/da/documents/referral/lactose-bovine-origin-article-31-referral-annex-i_da.pdf#page=3) | methylprednisolon |
| [Stesolid](https://laegemiddelstyrelsen.dk/ftp-upload/Recept_lm_klaus_til.pdf#page=39) | diazepam |
| [Xarelto](https://www.ema.europa.eu/da/documents/overview/xarelto-epar-medicine-overview_da.pdf#page=1) | rivaroxaban |
| [Zofran](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=5872) | ondansetron |
| [Nitrolingual](https://www.sundhed.dk/content/cms/89/80389_aca-positivliste-praksismedicin-16-januar-2025.pdf#page=6) | glyceryltrinitrat |

[Region Hovedstadens inhalationsoversigt](https://www.sundhed.dk/content/cms/50/148850_inhalationsoversigt.pdf#page=2) og [den tidligere oversigt](https://www.sundhed.dk/content/cms/44/100544_inhalationsoversigt.pdf#page=2) dækker bl.a. Ventoline og Airomir (salbutamol), Atrovent (ipratropium), Combivent og Ipramol (ipratropium og salbutamol), Spiriva (tiotropium), Serevent (salmeterol) og Symbicort (budesonid og formoterol). Kombinationsprodukterne peger på undervisning i de relevante stofgrupper. Formulering, indikation og inhalator skal vurderes særskilt.

## Vedligeholdelse

Knyt et nyt udtryk til det emne, hvor eleven kan lære det relevante stof. Kontrollér både den ønskede førsteplads og et nærliggende udtryk, der skal holdes adskilt. [Søgetesten](../scripts/testLearningSearch.ts) skelner fx mellem adrenalin og noradrenalin samt mellem Solu-Medrol og [Solu-Cortef](https://www.ema.europa.eu/en/documents/psusa/hydrocortisone-systemic-formulations-list-nationally-authorised-medicinal-products-psusa-00010855-202408_en.pdf#page=3). [Kategoritesten](../scripts/testTheoryCategories.ts) kontrollerer gyldige emne-id'er. Begge indgår i `npm run validate:learning`. Browserprøven går via forsiden, fag, kategorier og de oprindelige links.
