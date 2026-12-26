# Lydkilder og rettigheder · 26. december 2026

[Manifestet](../src/features/auscultation/manifest.json) knytter hvert af de 50 klip til en kildefil og en klinisk betegnelse. Det angiver ophav, kilde, licens, det præcise udsnit i sekunder, behandling, lyttevejledning, lyttegrænse og SHA-256 for både original og resultat. De offentlige referencer bruger filnummer eller et entydigt suffiks, hvor hele filnavnet indeholder deltageroplysninger. Tider for lydhændelser er målt i millisekunder fra originalens begyndelse.

| Kilde | Antal | Kontrol |
| --- | ---: | --- |
| [Fraiwan m.fl., lunger v3](https://data.mendeley.com/datasets/jwyy9np4gv/3) | 12 | Voksne. Fund og sted i regnearket sammenholdt med den enkelte WAV. |
| [Zhang m.fl., SPRSound](https://github.com/SJTU-YONGFU-RESEARCH-GRP/SPRSound/tree/bca1e51422a42a042441010081519610ef3845d0/BioCAS2022) | 17 | Børn. Hændelser og placering i træningsfiler fra BioCAS 2022. |
| [HF_Lung_V1](auscultation-hf.md) | 2 | Voksen. Kun originaludgaven, ingen tillægspakker. To samtidige kanaler, alene til sammenligning. |
| [Fraiwan m.fl., hjerte v1](auscultation-heart.md) | 7 | Voksne. Sammenholdt med det lokale fund ved stetoskopi. Ingen lydklassifikation ud fra ekkokardiografi alene. |
| [University of Michigan](auscultation-michigan.md) | 12 | Undervisningseksempler uden påstand om patientoprindelse. De tolv enkeltfiler er verificeret mod det oprindelige ZIP-arkiv. |

**Genbrug.** De 38 patientklip er udgivet under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). De 12 selvstændige Michigan-uddrag distribueres under samme [CC BY-SA 3.0 Unported](https://creativecommons.org/licenses/by-sa/3.0/) som originalerne. Begge licenser giver adgang til deling, bearbejdning og kommerciel anvendelse. Bevar kreditering, originaltitler, kilder, licenslinks, meddelelser om rettigheder og oplysninger om ændringer. Del bearbejdelser af Michigan-klippene under samme vilkår. Undgå yderligere brugsbegrænsninger. Se også vilkårene i de tre kildenotater ovenfor. Ingen af udgiverne har godkendt FlashMedic.

## Kontrol af lungekilder

- M. Fraiwan, L. Fraiwan, B. Khassawneh og A. Ibnian (2021), DOI 10.17632/jwyy9np4gv.3. Både `Audio Files.zip` og `Data annotation.xlsx` stemmer med [udgiverens SHA-256-værdier](https://data.mendeley.com/public-api/datasets/jwyy9np4gv/files?folder_id=root&version=3). Filnummer og regnearksrække tælles fra 1, inklusive overskriftsrækken. Kun original lyd i D-serien. Placering og lydkode er bevaret. N er normal respirationslyd, E W er eksspiratorisk piben, og Crep angiver krepitation uden undertype. Alle valgte deltagere er voksne. [Artiklen](https://pmc.ncbi.nlm.nih.gov/articles/PMC7937981/) beskriver skriftligt samtykke til deltagelse og datadeling.
- Q. Zhang m.fl. (2022), DOI 10.1109/TBCAS.2022.3204910. [BioCAS 2022](https://github.com/SJTU-YONGFU-RESEARCH-GRP/SPRSound/blob/bca1e51422a42a042441010081519610ef3845d0/BioCAS2022/README.md) henviser til [CC BY 4.0 i hovedmappen](https://github.com/SJTU-YONGFU-RESEARCH-GRP/SPRSound/blob/bca1e51422a42a042441010081519610ef3845d0/LICENSE). WAV-filen og den tilhørende JSON er parret efter filnavn. Hver JSON kan identificeres via Git-objektet `annotationBlob`. Alle hændelser i udsnittet er sammenholdt med originalen. P1 er venstre side bagtil, P2 venstre side lateralt, P3 højre side bagtil og P4 højre side lateralt. Studiet beskriver samtykke fra forældre eller værger og godkendelse SCMCIRB-K2019056-1. Der bruges kun optagelser af børn.
- Der er ingen supplerende lyd fra en træningsdukke, stemmetjeneste eller generativ model. Den tidligere serie på 36 simulatorfiler er helt udeladt. Det samme gælder L04 med mulig baggrundstale. 13 gamle patientklip er bevaret byte for byte. 37 uddrag er nye. Den tidligere gennemgangsgrens historik er uændret og er ikke del af udgivelsesgrenens ophav.

## Privatliv og lydkvalitet

Kildeartiklernes oplysninger om samtykke er gennemgået. De enkelte samtykkeerklæringer er ikke tilgængelige. CC-licenser afgør ikke selvstændigt spørgsmål om personoplysninger. Der er ikke medtaget navn, patientnummer, køn, præcis alder, optagelsesdato eller hele kliniske journaloplysninger. Gruppebetegnelser som `spr-a` forbinder kun klip i undervisningen.

Lydudsnittene er gennemlyttet med AI-assisteret kontrol af hørbare fund, forstyrrelser og mulig tale. Filer med mistanke om tale er fravalgt. Ingen støjreduktion, ændring af hastighed eller sammenklipning af cyklusser. Der er ingen indlejrede tags, og ingen fil indeholder andre spor. Alle 50 MP3-filer giver forskellige signaler ved afkodning til mono ved 16 kHz. Maksimal absolut amplitude er under 0,75 af fuldt niveau. Alle optagelser er til undervisning. Se [faglig gennemgang og forbehold](auscultation-clinical.md) og [lyttegrænser](auscultation-listening.md).
