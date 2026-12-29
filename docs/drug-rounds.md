# Lægemiddelregning · fra lektion til selvstændig øvelse

[Faglige kilder og uddannelsesmål](guided-module-sources.md) gælder også for øvelserne. Alle ordinationer, prøvesituationer og etiketter er konstrueret til undervisning. Opgaverne kræver ingen oplysninger om virkelige patienter.

## Fra lektionen

De [13 lektioner](../src/features/drugCalc/guidedDrug.ts) har hver en [runde med tre opgaver](../src/features/drugCalc/drugRounds.ts). Først får eleven hjælp til at sætte regnestykket op. Derefter skal eleven typisk aflæse en etiket, en skala eller en oversigt. Den sidste opgave kræver en selvstændig beregning.

- Efter **Træk op i sprøjten** arbejder eleven direkte med stemplet i alle tre opgaver.
- Efter **Infusionshastighed** handler alle tre opgaver om mL/time. Modificeret Parkland har sin egen lektion sidst i forløbet.
- I **Find regnefejlen** skal eleven først finde den første fejl i en række beregninger og dernæst efterprøve to andre beregninger.
- Indgangen **Træn beregninger** går fortsat til den frie opgavebank. Alle 13 emner, også tabletter, er tilgængelige. Blandet infusionstræning indeholder fortsat de fem opgavetyper om modificeret Parkland.

Hver opgave har seks sæt tal. En ny runde skifter til næste sæt, og efter seks runder starter rækken forfra. Ved genoptagelse af samme runde bruges samme tal. Opgavernes id'er er stabile, så eleven kan gentage bestemte færdigheder. Valgene ændrer ikke rækkefølgen i den frie opgavebank.

## Modificeret Parkland

Den særskilte lektion bruger den model, der blev efterspurgt til regnetræningen. For en fiktiv voksen beregnes døgnestimatet som **3 mL × vægt i kg × den forbrændte andel af kropsoverfladen i procent**. Opgaven angiver allerede procenttallet. Ved 25 % bruges 25. I øvelsen fordeles halvdelen over de første 8 timer fra skadestidspunktet og resten over de næste 16 timer. Ved beregning af en restmængde indgår både forløbet tid og det allerede givne volumen. Alle hastigheder er regneeksempler.

| Kilde | Hvad den bruges til |
| --- | --- |
| [Rigshospitalet, ITA 4131, s. 5](https://vip.regionh.dk/VIP/Redaktoer/1301X6.nsf/vLookupUpload/ATTACH-RHAP-CX6CD9/%24FILE/Brands%C3%A5rsvip%20sygeplejeinstruks%20161023.pdf#page=5) | Omtaler den modificerede formel med faktor 3. Instruksen gælder en intensivafdeling. |
| [Rigshospitalet, bilag 7, s. 2](https://vip.regionh.dk/VIP/Redaktoer/RH.nsf/vLookupUpload/ATTACH-RHAP-D52ECV/%24FILE/Bilag%207%20Brands%C3%A5r.pdf#page=2) | Det oplyste areal i øvelsen omfatter kun 2. og 3. grad. |
| [NSW Agency for Clinical Innovation, Transfer and retrieval of burn patients, s. 15](https://aci.health.nsw.gov.au/__data/assets/pdf_file/0004/162634/ACI-Transfer-and-retrieval-of-burn-patients.pdf#page=15) | Modificeret Parkland med faktor 3, 8 timer fra skadestidspunktet og de efterfølgende 16 timer. |
| [Royal Adelaide Hospital, 2023, bilag H](https://www.calhn.sa.gov.au/assets/documents/RAH/Services-and-Clinics/Adult-Burns-Service/2023-09-26-CALHN-RAH-Burns-Unit_First-aid-and-emergency-management-of-adult-burns_2023-Practice-Guidelines.pdf?v=1742337416#page=22) | Selvstændig kontrol af samme model for voksne. |

Kilderne er kontrolleret 19. december 2026. Den [lokale uddannelsesplan](https://unord.dk/files/media/document/LUP%20Ambulancebehandler%20af%2001.08.2024%20vers%201.0.pdf#page=33) beskriver sikker lægemiddelberegning. Valget af regnemodel bygger på undervisningsønsket og de nævnte fagkilder. Den konkrete præhospitale instruks og kliniske anvendelse kræver lokal afklaring. En underviser bør kontrollere formuleringer og eksempler inden frigivelse.

## Afsluttende simulation

I **Gør medicinen klar** sammenholder eleven en fiktiv ordination med tre etiketter, beregner dosis og vælger den mindste af de viste øvelsessprøjter, der kan rumme og måle hele volumen. Derefter indstiller eleven stemplet og kontrollerer en anden sprøjte med samme volumen og en ændret styrke. Efter en fejl viser næste trin de korrekte caseoplysninger, så fejlen ikke automatisk tæller flere gange. Den valgte skala og opgaven om den mindste sprøjte gælder kun for de viste modeller.

## Kontrol

- `npx tsx scripts/testDrugRounds.ts` regner på de synlige tal og enheder for alle 234 opgavevarianter og seks simulationer med hver fem trin. Testen aflæser selv etiketterne, finder den egnede sprøjte ud fra skalaerne og kontrollerer både rigtige og forkerte svar.
- `npx tsx scripts/testGuidedDrug.ts` kontrollerer teoriens 16 spørgsmål, herunder den tidskorrigerede Parkland-beregning.
- `npx tsx scripts/testDrugChecks.ts` og `npm run validate:drug-calc` kontrollerer den eksisterende frie opgavebank, fire sprøjteskalaer, decimaltegn, enheder, afrunding og svargrænser.
