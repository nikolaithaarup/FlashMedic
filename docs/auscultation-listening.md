# Hvornår er et klip aflyttet?

I lydtræningen åbner svarmulighederne først, når man har lyttet til et sammenhængende udsnit fra begyndelsen. Samme regel gælder, når et lyttepunkt skal tælle med i en øvelse. Man kan altid stoppe, skifte punkt eller afspille igen.

Formålet er at høre indånding og udånding eller følge hjertets toner gennem systole og diastole. Se [Miami Dade College om auskultation af lungerne](https://www.mdc.edu/nursing/docs/Clinical-Nursing-Manual.pdf#page=35) og [Open RN om hjertelyde](https://www.ncbi.nlm.nih.gov/books/NBK596723/). Tidsgrænserne er valgt til undervisning i disse uddrag. De angiver hverken en anbefalet undersøgelsestid hos en patient eller præcise, klinisk validerede fasegrænser.

| Uddrag | Tid før svar | Grundlag |
| --- | --- | --- |
| L01–L06 · voksne | 3,2–5,8 s | Gentagelser og pauser i de enkelte respirationslyde. I L04 får man tid til at høre den korte pibelyd igen. |
| P01–P05 · børn | 2,7–6,1 s | De markerede lydhændelser i [SPRSound](https://github.com/SJTU-YONGFU-RESEARCH-GRP/SPRSound/tree/bca1e51422a42a042441010081519610ef3845d0/BioCAS2022) er omregnet til tid fra klippets begyndelse. I P04 høres både knitren og to pibelyde inden den næste serie af knitrelyde slutter ved 5,96 s. P05 er kun et eksempel. |
| H01–H03 · voksne og M01–M16 · træningsdukke | 2,4–3,0 s | Flere hjerteslag giver mulighed for at sammenligne tonerne og intervallerne mellem dem. |
| M21–M26, M31–M36 og M41–M48 · træningsdukke | 5,6–5,8 s | Lydmønstret gentager sig efter cirka 5,45 s i disse uddrag fra [HLS-CMDS](https://arxiv.org/abs/2410.03280). |

De [enkelte tider](../src/features/auscultation/listenThresholds.ts) bygger på [kildeoplysningerne](../src/features/auscultation/manifest.json), en gennemgang af lydstyrkens variation over tid i alle 50 filer og gennemlytning af udvalgte eksempler. Ved ændringer i klippene skal tiderne vurderes igen. Nye klip uden en tidsgrænse skal afspilles til ende.

Afspilleren kontrollerer både afspilningspositionen og [browserens registrerede afspilningsintervaller](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/played). Ventetid på data tæller ikke. Flere korte forsøg lægges ikke sammen. Ved afbrydelse eller spoling før grænsen skal klippet startes forfra. Appen kan ikke afgøre, om lyden kan høres gennem brugerens højttalere eller hovedtelefoner.
