# Nervesystemet: mekanismer ved stroke, anfald og synkope

Kildekontrol for denne udvidelse: **15. december 2026**. Tekst, eksempler og opgaver er nyformuleret på dansk. Dette er et redaktionelt kilderegnskab og en dokumentation af automatiske regressionskontroller; det er **ikke uafhængig klinisk godkendelse**.

## Omfang og sammenhæng

| Nyt emne | Niveau | Trin | Spørgsmål inklusive mundtlig opgave | Hvad tilføjes? |
| --- | --- | ---: | ---: | --- |
| `neuro-stroke-networks` | Elev | 5 | 5 | Energi- og ionbalance, truet levedygtigt væv, afasi/dysartri og bageste kredsløbs symptomkombinationer |
| `neuro-seizures` | Elev | 6 | 5 | Netværksaktivitet, observeret start/spredning, akut årsag versus epilepsi, varighed og restitution |
| `neuro-transient-consciousness` | Elev | 6 | 5 | Globalt perfusionssvigt, refleks-/ortostatisk-/kardial mekanisme og tidsordnet vidneanamnese |
| **Tilføjet** | | **17** | **15** | **12 bedømte opgaver og 3 selvvurderede mundtlige opgaver** |

De fem eksisterende neuroemner bevares uændret med deres ID'er, spørgsmål og kildecheckdato. Udvidelsen bruger eksisterende undervisning som forudsætning frem for at genfortælle CNS/PNS, aktionspotentialet, ABCDE/GCS, krydsede motoriske baner og sidste kendte symptomfri tidspunkt.

Legacy-koblingerne er tematiske: `neuro-stroke`, `neuro-awareness`, `neuro-signals` og `neuro-autonomic`. De er hverken nye legacy-lektioner eller dokumentation af ny formel uddannelseskompetence. Alle forudsætninger er på Elev-niveau. Børns feberkramper, eklampsi og traumatisk sekundær hjerneskade har egne kurser og duplikeres ikke her.

## Kilder og præcis anvendelse

| Kilde | Kontrolleret indhold | Anvendelse og afgrænsning |
| --- | --- | --- |
| [OpenStax Anatomy and Physiology 2e, 12.4](https://openstax.org/books/anatomy-and-physiology-2e/pages/12-4-the-action-potential) | Membranpotentiale, Na⁺/K⁺-pumpe og energikrævende opretholdelse af iongradienter | `neuro-stroke-energy`; kæden fra iskæmi til funktionstab er en forenklet fysiologisk forklaring, ikke en komplet iskæmisk kaskade. |
| [NINDS, Stroke Overview](https://www.ninds.nih.gov/health-information/stroke/stroke-overview) | Afbrudt blodforsyning; irreversibelt skadet kerne og levedygtigt truet væv; betydningen af reperfusion | `neuro-stroke-energy`, `neuro-stroke-penumbra`. Der gives ingen individuel tidsgrænse eller præhospital afgørelse af vævets levedygtighed. |
| [Lægehåndbogen, Sprog- og taleforstyrrelser](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/neurologi/symptomer-og-tegn/sprog-og-taleforstyrrelser/) | Afasi som sproglig formulering/forståelse; dysartri som artikulationsproblem | `neuro-stroke-language`. Opgaverne kræver ikke sikker kortikal lokalisation eller differentialdiagnose fra ét fund. |
| [Canadian Stroke Best Practices, akut TIA/stroke-vurdering](https://www.strokebestpractices.ca/recommendations/acute-stroke-management/triage-and-initial-diagnostic-evaluation-of-transient-ischemic-attack-and-non-disabling-stroke) | Vertebrobasilær iskæmi kan give kombinationer af dobbeltsyn, dysartri, dysfagi, ataksi og vertigo; kræver akut vurdering | `neuro-stroke-posterior`. Normal armkraft/ansigtsmotorik er ingen udelukkelse. Svimmelhed alene præsenteres ikke som en sikker strokediagnose. Canadiske visitationsniveauer og transportregler overføres ikke. |
| [OpenStax Anatomy and Physiology 2e, 12.5](https://openstax.org/books/anatomy-and-physiology-2e/pages/12-5-communication-between-neurons) | Fremmende og hæmmende synaptiske signaler | `neuro-seizure-networks`; introduktion til regulerbar netværksaktivitet. Ingen enkelt neurotransmitter fremstilles som hele årsagen til epilepsi. |
| [NINDS, Epilepsy and Seizures](https://www.ninds.nih.gov/health-information/disorders/epilepsy-and-seizures) | Unormal netværksaktivitet, forskellige manifestationer, akut udløsning, variation i restitution, status med og uden store motoriske tegn | Anfaldsmekanisme, akut årsagsvurdering og begrænsningen ved betegnelsen postiktal. Der gives ingen EEG-diagnose eller sikker forventet restitutionstid. |
| [ILAE, Updated classification of epileptic seizures, 2025](https://www.ilae.org/guidelines/definition-and-classification/updated-classification-of-epileptic-seizures-2025) ([positionspapir](https://www.ilae.org/files/dmfile/updated-classification-of-epileptic-seizures-2025.pdf), DOI 10.1111/epi.18338) | Publiceret 23. april 2025; fokal, generaliseret, ukendt og uklassificeret hovedklasse; bevidsthed og kronologisk beskrivelse | `neuro-seizure-spread` og opgaver om bevaret kontakt/ukendt start. Kurset introducerer de anvendelige forskelle uden at kræve hele taksonomien. Generaliseret betyder ikke hele hjernen eller alle neuroner. |
| [NICE NG217, kapitel 7](https://www.nice.org.uk/guidance/ng217/chapter/treating-status-epilepticus-repeated-or-cluster-seizures-and-prolonged-seizures) | Opdateret 30. januar 2025; konvulsivt status ved anfald på mindst fem minutter og akut håndtering | `neuro-seizure-duration`. Fem minutter er et konvulsivt alarmsignal, ikke en ventetid ved ABC-problemer eller en universel definition af alle statusformer. Ingen britisk medicinordination er kopieret. |
| [Lægehåndbogen, Epilepsi](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/neurologi/tilstande-og-sygdomme/kramper/epilepsi/) | Opdateret 14. juli 2025; epilepsi kræver samlet diagnostisk vurdering, anfaldsforløb, efterfase og gentagne anfald uden fuld restitution | Understøtter dansk terminologi og skellet mellem et anfald og sygdomsdiagnosen. Der påstås ikke, at der altid kræves to anfald for diagnosen. Doseringer, kørekortregler og konkrete indlæggelsesbeslutninger er udeladt. |
| [ESC, Practical Instructions for the 2018 Syncope Guidelines](https://academic.oup.com/eurheartj/article/39/21/e43/4939242) | Global cerebral hypoperfusion, refleksmekanismer, ortostatisk tilbageløb/kompensation og hjerteårsager | Synkopeemnets mekanismer. [ESC's aktuelle guidelineoversigt](https://www.escardio.org/guidelines/clinical-practice-guidelines/all-esc-practice-guidelines/syncope/) viser fortsat 2018-vejledningen med senere undervisningsopdateringer; den er ikke omdøbt til en 2026-vejledning. |
| [NICE CG109, Recommendations](https://www.nice.org.uk/guidance/cg109/chapter/Recommendations) | Tidsordnet vidneanamnese, kortvarige ryk ved synkope, kardiale farespor og videre udredning | `neuro-syncope-witness`, `neuro-syncope-cardiac` og relaterede opgaver. Gælder personer over 16 år; britiske henvisningsfrister, transport og specialistforløb er ikke indført som dansk praksis. |
| [Lægehåndbogen, Ortostatisk hypotension](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hjerte-kar/symptomer-og-tegn/ortostatisk-hypotension/) | Opdateret 9. april 2025; tyngdebetinget blodfordeling, regulering og påvirkning fra medicin/væskestatus | `neuro-syncope-standing`; fysiologi og sammenhæng med symptomer. Kurset opstiller ingen provokationstest, numerisk diagnosegrænse eller medicinændring. |

Der blev søgt i udgivernes egne sider med fokus på de konkrete udsagn. Nogle primære sider var kun tilgængelige som søgbare, indekserede udgiveruddrag gennem værktøjet. Kildereferencerne er derfor sporbar dokumentation af de gennemgåede udsagn, ikke en påstand om læsning af alle dele af hver fuld vejledning.

## Redaktionelle valg med klinisk betydning

- **Screening er genkendelse.** Ingen normal kraftprøve, FAST-lignende screening eller enkeltstående observation bruges til at udelukke stroke. HINTS og destination/treatment selection undervises ikke her.
- **Penumbramodellen er skematisk.** Figuren viser to vævstilstande og kan ikke afgøre den enkelte patients væv, prognose eller behandlingsmulighed. Ingen regel om et fast antal minutter før irreversibel skade indgår.
- **Anfald beskrives før de klassificeres.** Bilaterale kramper ved ankomst dokumenterer ikke anfaldets begyndelse. Bevaret kontakt udelukker ikke fokalt anfald. Kendt epilepsi ophæver ikke behovet for at undersøge akut årsag.
- **Krampeophør er ikke en stabilitetsvurdering.** Der er ingen automatisk slutning fra ophørte bevægelser til ophørt cerebral anfaldsaktivitet eller normal respiration.
- **Synkope er ikke alle blackouts.** Globale perfusionsmekanismer skilles fra metaboliske og epileptiske årsager. Refleks-, ortostatisk og kardial mekanisme skilles, selv om kliniske bidrag kan overlappe.
- **Et senere normalt EKG beskriver et senere tidspunkt.** Sporadiske rytmeforstyrrelser eller farlig årsag udelukkes ikke af normal rytme efter opvågning. Der gives ingen udskrivnings- eller transportundladelsesregel.

## Visualer og spørgsmål

Udvidelsen bruger **9 nye originale tekstdiagrammer** med sekvenser/sammenligninger og **5 billedvisninger fordelt på 3 eksisterende lokale illustrationer**: `neuro-brain-sagittal`, `neuro-neuron` og `heart-conduction`. Der tilføjes ingen eksterne billeddownloads eller ændringer til licenser. Anatomifigurernes billedtekster afgrænser, hvad de ikke viser, fx EEG, perfusion eller en faktisk læsion. De originale diagrammer udtrykker mekanismer med ord og kræver ikke farvesyn.

De 15 opgaver bruger valg, flere valg, rækkefølge, parring, klassifikation og mundtlig forberedelse. De retter sig mod årsagskæder, præcis observation og fejlslutninger. Alle svar har kilder, forklaring og et konkret trin til repetition.

## Verifikation og resterende review

`scripts/testTheoryNeuroCardiacDepth.ts` dækker de tre neuroemner sammen med de to nye kardiologiske emner. Forventede svar og komplette forkerte svar er skrevet direkte fra de kliniske principper og læses ikke fra implementeringens facitfelter. Testen kontrollerer også stabile gamle emne-ID'er, Elev-forudsætninger, kildecheckdatoer, korte undervisningsblokke og links til repetition.

Den første lokale kørsel bestod: **40 eksplicitte rigtigt/forkert-bedømmelser for de 20 bedømte spørgsmål på tværs af fem emner**, samt kontrol af de fem mundtlige opgavers tydelige selvvurdering. Globale validatorer, browserlayout, PWA og releasekontroller køres af den samlede integration og fremgår af batchens globale rapport.

Før offentlig frigivelse kræves fortsat faglig gennemgang af dansk neurologisk terminologi, posterior-stroke-eksempler, femminuttersgrænsens konvulsive afgrænsning, postiktale forbehold og synkopedifferentialer. AI-assisteret krydslæsning og automatiske tests må ikke betegnes som professionel godkendelse. Den eksisterende offentlige release hold og lokal, kontoopdelt fremskridtslagring ændres ikke af disse indholdstilføjelser.
