# Hvornår er et klip aflyttet?

I lydtræningen åbner svarmulighederne først, når man har lyttet til et sammenhængende udsnit fra begyndelsen. Samme regel gælder, når et lyttepunkt skal tælle med i en øvelse. Man kan altid stoppe, skifte punkt eller afspille igen.

Formålet er at høre indånding og udånding eller følge hjertets toner gennem systole og diastole. Se [Miami Dade College om auskultation af lungerne](https://www.mdc.edu/nursing/docs/Clinical-Nursing-Manual.pdf#page=35) og [Open RN om hjertelyde](https://www.ncbi.nlm.nih.gov/books/NBK596723/). Tidsgrænserne er valgt til undervisning i disse uddrag. De angiver hverken en anbefalet undersøgelsestid hos en patient eller præcise, klinisk validerede fasegrænser.

| Uddrag | Tid før svar | Grundlag |
| --- | --- | --- |
| L · voksne | 3,2–5,2 s | Åndedrag, pauser og gentagne fund i hvert udsnit. L13 har korte serier af knitrende lyde. I L14 ligger de længere fra hinanden. |
| P · børn | 2,7–6,1 s | De oprindelige hændelser i SPRSound er omregnet til tid fra klippets begyndelse. I P04 høres både knitren og to pibelyde inden den næste serie af knitrelyde slutter ved 5,96 s. |
| H · voksne | 2,4–2,9 s | Flere tonepar gennem systole og diastole ved det valgte område. |
| U · undervisning | 2,4–3,3 s | Flere slag til at lokalisere S1, S2 og eventuelle ekstratoner eller mislyde. U16 giver 3,2 s til at følge suset efter S2. |
| F · samtidige optagelser | 5,2 s | De to første markerede åndedrag. Kun til sammenligning. |

De [enkelte tider](../src/features/auscultation/manifest.json) ligger i feltet `listenSeconds`. Tiderne er fastsat ud fra gennemlytning og tilgængelige kildeannotationer. Ved ændringer i klippene skal tiderne vurderes igen. Nye klip uden en tidsgrænse skal afspilles til ende.

Afspilleren kontrollerer både afspilningspositionen og [browserens registrerede afspilningsintervaller](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/played). Ventetid på data tæller ikke. Flere korte forsøg lægges ikke sammen. Ved afbrydelse eller spoling før grænsen skal klippet startes forfra. Appen kan ikke afgøre, om lyden kan høres gennem brugerens højttalere eller hovedtelefoner.
