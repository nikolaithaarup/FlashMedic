# Farmakologi: luftveje, nyreperfusion og akut sygdom

Kontrolleret **15. december 2026**. To nye Elev-emner, 14 læringstrin og 10 spørgsmål (8 deterministiske, 2 mundtlige). Emnerne uddyber eksisterende receptor-, sikkerheds- og lægemiddelgruppecourses; tidligere ID'er, facit og lokale fremskridt er bevaret.

## Afgrænsning og LUP

Tematisk tilknytning til U/NORD Ambulancebehandler LUP 01.08.2024 v1.0: Farmakologi 1–4, s. 29, 33, 37, 40–41, med baggrund i Sundheds- og sygdomslære 3–4. Begge emner beholder de eksisterende `clinical-drug-receptors` og `clinical-drug-safety`-koblinger. Nyrernes hormonelle regulering er en eksplicit forudsætning frem for en ny udgave af nyrekurset.

Indholdet forklarer mekanismer og vurdering. Det giver ingen doser, administrationsalgoritmer, seponeringsordre eller selvstændige behandlingsbeføjelser. Internationale produktresumeer er kilder til virkning og risici, ikke danske kompetencebeskrivelser. Sundhedsstyrelsens seponeringsliste begrunder en risikokobling; appen omdanner den ikke til en præhospital ordination.

## Kontrollerede sammenhænge

| Emne | Påstande og afgrænsning | Kilder |
| --- | --- | --- |
| Bronkodilatation | β₂-agonisme og muskarin antagonisme kan begge give bronkodilatation via forskellige signaler. Salbutamol er ikke en muskarin antagonist. | [Ventolin, produktinformation](https://dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=d92c5d6b-ff10-4087-36a2-1cfc464cb967&type=display), [ipratropium, produktinformation](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=133cc2ed-f018-4295-b84e-b24382299360) |
| Inflammation og inhalation | Glukokortikoid dæmper inflammation; det er ikke en direkte bronkodilatator. Kombinationer og inhalationsteknik betyder noget. Ingen fælles præcis virkningstid påstås. | [OpenStax 25.2](https://openstax.org/books/pharmacology/pages/25-2-corticosteroids), [Lægehåndbogen: astma](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/lunger/tilstande-og-sygdomme/obstruktive-lungesygdomme/astma/), [akut astma](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/lunger/tilstande-og-sygdomme/obstruktive-lungesygdomme/astma-akut-hos-unge-og-voksne/) |
| Respons og kalium | β₂-agonist kan påvirke puls og flytte kalium ind i celler. Klinisk bedring kræver samlet revurdering. | Ventolin og Lægehåndbogen ovenfor |
| Anafylaksi | Antihistamin kan lindre hudgener, men erstatter ikke adrenalin. ERC 2025 fraråder rutinemæssigt glukokortikoid ved anafylaksi. | [ERC 2025, Special Circumstances](https://www.erc.edu/media/wwufbysp/gl2025-06-spec-circ-e.pdf), afsnittet om anafylaksi, især rollen for antihistaminer og steroider |
| Loop-diuretika | Furosemid påvirker salttransport i tykke ascenderende Henle; væske- og elektrolyttab kan forekomme. Mere urin er ikke bevis for forbedret filtration. | [OpenStax 34.2](https://openstax.org/books/pharmacology/pages/34-2-loop-diuretics), [furosemid, produktinformation](https://www.dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=dba00759-87b4-4ecf-998e-ba03ed3d2f1a) |
| RAAS og blokade | ACE omdanner I til II; angiotensin II og aldosteron påvirker tryk og salt. ACE-hæmmer og AT₁-blokker rammer forskellige led. Kalium kan stige. | [OpenStax 25.8](https://openstax.org/books/anatomy-and-physiology-2e/pages/25-8-endocrine-regulation-of-kidney-function), [lisinopril](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=764d51bf-731f-4a37-8e30-e79328cf5a12), [candesartan](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=4621249c-1f44-4d95-8513-a1a2b1859e41) |
| Akut sygdom og nyreperfusion | Væskemangel, NSAID, RAS-blokade og diuretika kan mødes i øget risiko. Tilførende/fraførende kar er en forenklet forklaring på hæmodynamik, ikke en diagnose eller beregning af GFR. | [NICE NG148 anbefalinger](https://www.nice.org.uk/guidance/ng148/chapter/Recommendations), [evidensgrundlag §6.4](https://www.nice.org.uk/guidance/ng148/evidence/full-guideline-pdf-7019266862), [Sundhedsstyrelsens Seponeringsliste 2025](https://www.sst.dk/media/ipgbrqtn/seponeringslisten-2025-onlineversion-med-referencer-magicapp.pdf) |

## Case, visuelle modeller og facit

`pharm-case-illness-medicines` er en fiktiv 79-årig med akut diarré, lavt indtag, kredsløbsfund og vanlig medicin. Tre valgtrin giver otte mulige forløb. Valgene viser forfattede oplysninger og forklaringer; de beregner ikke patientreaktioner, giver ikke behandlingspoint og ændrer ikke den eksisterende progressionsmodel. Eleven kan ændre valg, gå tilbage og nulstille. Caseslutningen kræver fortsat konkret vurdering og skelner mistanke fra diagnose.

Otte nye korte mekanismediagrammer kombineres med eksisterende, lokalt lagrede illustrationer af bronkietræ, bronkioler og nefron. Ingen af figurerne udgiver sig for at vise en patients partikelaflejring, kalium eller filtration.

`scripts/testTheoryMedicineBreadth.ts` indeholder 16 eksplicitte facit-/misforståelsesforventninger for alle otte deterministiske spørgsmål, otte komplette caseforløb, navigation/fortryd/nulstil og faste forventninger til centrale grene. Facitforventninger hentes ikke fra indholdets `correct`-felter. De mundtlige spørgsmål er selvvurdering, ikke automatisk klinisk godkendelse.

Uafhængig klinisk, farmakologisk og didaktisk gennemgang udestår. Kildekontrol og AI-assisteret krydslæsning er ikke professionel godkendelse. Offentlig teori forbliver tilbageholdt.
