# Manuel gennemgang: EKG

Dato: 2026-07-13

| Kort | Uafklaret forhold | Nødvendig kontrol |
| --- | --- | --- |
| Alle 67 billedkort med id-præfikset `ekg_img_` i emnet `Billeder` | Diagnoseetiketterne er sprogligt normaliseret og matcher filernes eksisterende navngivning, men selve kurvernes morfologi er ikke verificeret mod en dokumenteret facitkilde i repositoryet. | Klinisk EKG-fagperson bør bekræfte hvert billede mod etiketten og registrere billedkilde/licens. |

Disse kort står som `reviewStatus: draft`, indtil billed-facit-kontrollen er afsluttet. Feltet er alene internt redaktionelt workflow og er ikke klinisk godkendelse eller certificering.

## Efterkontrol 30. december 2026

Den lange II-afledning viser uregelmæssigt uregelmæssige R-R-intervaller uden sikre, ensartede P-takker. De brede komplekser er overvejende negative i V1 og har brede R-takker lateralt, især i V5–V6. Vurderingen er forenelig med atrieflimren og venstresidigt grenblok. Se [Lægehåndbogens EKG-afsnit](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hjerte-kar/tilstande-og-sygdomme/arytmier/atrieflimren-og-flagren/) og [EKG-tjekliste](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hjerte-kar/undersoegelser/ekg-tjekliste/).

Både `ekg_img_lbbb_2` og `ekg_img_lbbb_af` er byteidentiske med [originalen](https://litfl.com/wp-content/uploads/2021/01/ECG-LBBB-AF-3.jpg) fra [Ed Burns og Robert Buttner, litfl.com, eksempel 2](https://litfl.com/left-bundle-branch-block-lbbb-ecg-library/) med SHA-256 `f736f44dbde41d1e46f7a6f222e069999ffe826f33fceb9515ce0e6933f64bdd`. Originalens tolkning stemmer med de observerede fund. Begge id'er bevares for historikken. De har nu samme svar i alle tre lokale datakilder. Kun det sidstnævnte id indgår i den interaktive billedanalyse. Der er ikke skrevet til en fjernbase.

**Åben kontrol inden udgivelse**. Begge kort er fortsat udkast. Den redaktionelle kontrol er ikke en uafhængig klinisk godkendelse. [LITFL kræver kreditering og ikke-kommerciel undervisning](https://litfl.com/ecg-library/) og undtager tredjepartsbilleder. Materialet er angivet som [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Før en kommerciel udgivelse kræves dokumenteret tilladelse eller et andet billede med korrekt licens og ny vurdering. Resten af billedbanken kræver en tilsvarende kontrol.

## Billedanalyse uden point

De 32 interaktive billedanalyser kan fortsat bruges til at beskrive og sammenligne fund. Forslagene er foreløbige og giver ingen karakter, markering som rigtig eller forkert eller registrering i statistik. Før en billedanalyse kan bedømmes, kræves både et gennemgået billedkort og en særskilt faglig gennemgang af de syv vurderingstrin på selve optagelsen. Det gælder også de to ens billeder, hvor kilden bekræfter rytmen, men ikke alle syv trin.
