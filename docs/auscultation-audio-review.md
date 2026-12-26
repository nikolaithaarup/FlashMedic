# Lydkilder og rettigheder · 26. december 2026

**Afvent offentlig udgivelse af de 36 klip fra træningsdukken.** Forskerne har udgivet deres optagelser under CC BY 4.0. Det er fortsat uafklaret, om de også kunne give andre ret til at videreudgive de lyde, som dukken afspillede. Det gælder både gratis og kommerciel brug.

## Hvad mangler der for træningsdukken?

Yasaman Torabi, Shahram Shirani og James P. Reilly angiver CC BY 4.0 for [HLS-CMDS v2 på Mendeley Data](https://data.mendeley.com/datasets/8972jxbpmp/2) og [udgivelsen på Zenodo](https://zenodo.org/records/15376628). Deres [metodebeskrivelse, afsnit II.A–B](https://arxiv.org/pdf/2410.03280#page=3), forklarer, at CAE Juno afspillede forudindspillede hjerte- og lungelyde styret med CAE Maestro. Forskerne optog dem gennem et digitalt stetoskop. Se også den [fagfællebedømte artikel](https://doi.org/10.1109/IEEEDATA.2025.3566012).

[CAE Healthcare](https://www.caehealthcare.com/legal/) hedder nu [Elevate Healthcare](https://elevatehealth.net/resources/media-releases/elevate-healthcare-emerges-as-healthcare-simulation-leader-following-acquisition-and-rebranding/). Producentens [offentlige standardvilkår](https://elevatehealth.net/legal/) begrænser brugen af software og data til produktet. Slutbrugerlicensens afsnit 1 og 2 giver ingen udtrykkelig tilladelse til at videreudgive lydklip i andre apps. Undtagelsen i salgsvilkårenes afsnit 8.3 gælder billeder. Vi har ikke set forskernes konkrete aftale eller en eventuel særskilt tilladelse. Det er derfor heller ikke fastslået, at forskerne manglede rettighederne.

Før udgivelse bør FlashMedic indhente dokumentation fra forskerne eller rettighedshaveren for, at tilladelsen omfatter de indbyggede lyde, optaget gennem et stetoskop, herunder beskæring, komprimering og videreudgivelse i en offentlig app og et offentligt kodelager. Bekræft også kommerciel brug. Hvis tilladelsen ikke kan dokumenteres, skal disse filer udelades af den offentlige version. Adgangskontrol til Vercel beskytter kun forhåndsvisningen. De eksisterende uddrag på den offentlige GitHub-gren er allerede tilgængelige og bør indgå i afklaringen.

## Kontrol af optagelserne

Alle 50 MP3-filer stemmer med SHA-256-værdierne i [lydmanifestet](../src/features/auscultation/manifest.json). Her findes ophav, kilde, filreference, tidsudsnit, bearbejdning og lydfund pr. klip. Alle 50 klip er sammenholdt med kildernes angivelser af lydfund. Kontrol af kildedata kan ikke erstatte klinisk gennemlytning.

| Klip | Kilde og kontrol | Klinisk afgrænsning |
| --- | --- | --- |
| M01–M16, M21–M26, M31–M36, M41–M48 | Alle 36 er simulationer. De tre CSV-filer i [forfatternes version 2](https://github.com/Torabiy/HLS-CMDS/tree/main/Dataset.v2) har samme SHA-256 som [Mendeleys filoversigt](https://data.mendeley.com/public-api/datasets/8972jxbpmp/files?folder_id=root&version=2). Lydtype og lyttepunkt stemmer for alle 36. | Alle lungelyde fra dukken er optaget fortil. På ryggen bruges tilsvarende niveauer som undervisningseksempler. Flere punkter kan gengive samme lydprogram. |
| P01–P05 | Q. Zhang m.fl., [SPRSound, BioCAS 2022](https://github.com/SJTU-YONGFU-RESEARCH-GRP/SPRSound/blob/bca1e51422a42a042441010081519610ef3845d0/BioCAS2022/README.md). De fem JSON-filer angivet i `annotationBlob` bekræfter alle 25 angivne hændelsers type, start og slutning. [Licensen i hovedmappen](https://github.com/SJTU-YONGFU-RESEARCH-GRP/SPRSound/blob/bca1e51422a42a042441010081519610ef3845d0/LICENSE) gælder ifølge udgivelsens README. | Patientoptagelser af børn. I P04 ligger fin krepitation og pibelyde på forskellige tidspunkter. P05 er mærket stridor, men respirationsfasen er usikker. Bruges kun som eksempel. |
| L01–L06 | M. Fraiwan, L. Fraiwan, B. Khassawneh og A. Ibnian, [lungelyde v3](https://data.mendeley.com/datasets/jwyy9np4gv/3). Lydfund og placering stemmer med række 32, 113, 39, 45, 24 og 35 i `Data annotation.xlsx` i den nævnte rækkefølge. | Patientoptagelser. To normale, to med eksspiratoriske pibelyde og to med krepitation uden sikker undertype. |
| H01–H03 | M. Fraiwan, A. Ibnian og N. Haider, [hjertelyde v1](https://data.mendeley.com/datasets/jfbdvjw6sf/1). Filnumrene i ZIP-arkivet svarer til række 154, 91 og 64 i `Heart Data_Annotation.xlsx`. Alle tre har N ved både stetoskopi og ekkokardiografi for det valgte område. | Patientoptagelser af S1 og S2. Fundet siger kun noget om det valgte område. H02 har kildekode P. Regnearkets forklaring i celle M4 bekræfter pulmonalområdet, selv om [metodeartiklen](https://pmc.ncbi.nlm.nih.gov/articles/PMC12504997/) kun opregner A, M og T i teksten. |

M13 svarer til den isolerede hjertelyd H0011 i `Mix.csv`. M34 har et indledende mellemrum i kildens id. For M41–M44 svarer filnavnenes CC og FC til G og C i `LS.csv`. M11 og M12 viser sene diastoliske mislyde. De illustrerer ikke den tidlige diastoliske mislyd ved aortainsufficiens.

De to regneark blev hentet som afgrænsede udsnit af Mendeleys offentlige ZIP-arkiver. SHA-256 for begge regneark stemmer med Mendeleys filoversigter for [lunger](https://data.mendeley.com/public-api/datasets/jwyy9np4gv/files?folder_id=root&version=3) og [hjerte](https://data.mendeley.com/public-api/datasets/jfbdvjw6sf/files?folder_id=root&version=1).

## Ved viderebrug

[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.da) tillader deling og bearbejdning, også kommercielt. Bevar kreditering, kildehenvisning, licenslink og oplysninger om ændringer. Pålæg ikke modtagerne yderligere begrænsninger på genbrug af klippene. [Licensens afsnit 1(g) og 5](https://creativecommons.org/licenses/by/4.0/legalcode.en) begrænser tilladelsen til rettigheder, som licensgiveren råder over, og giver ingen garanti for tredjemands rettigheder.

Artiklerne om [lungelyde](https://pmc.ncbi.nlm.nih.gov/articles/PMC7937981/), [hjertelyde](https://pmc.ncbi.nlm.nih.gov/articles/PMC12504997/) og [børns respiration](https://doi.org/10.1109/TBCAS.2022.3204910) beskriver samtykke og etisk godkendelse. De individuelle samtykkeerklæringer er ikke gennemgået. Bevar neutrale filnavne og undlad personoplysninger fra kildematerialet. Inden offentlig brug bør en kliniker gennemlytte uddragene uden at se facit og sammenholde egne fund med [den kliniske gennemgang](auscultation-clinical.md).
