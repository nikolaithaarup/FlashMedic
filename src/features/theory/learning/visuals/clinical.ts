import { painClinical } from "../painMedicines";
import { neuroClinical } from "../neuroMedicines";
import { airwayClinical } from "../airwayMedicines";
import { vascularClinical } from "../vascularMedicines";
import { fluidClinical } from "../infusionFluids";
import { metabolicClinical } from "../metabolicMedicines";
import type { Scene } from "./types";

type Pin = readonly [label: string, x: number, y: number];
type Reading = readonly [label: string, value: string];

// The same source can serve different learning goals. Prefer the original
// landmarks when available. Local pins use the full, uncropped image.
function plate(id: string | number, title: string, ...focus: string[]): Scene {
  const art = typeof id === "number" ? "@clinical-" + id : "@" + id;
  return focus.length ? { art, title, focus } : { art, title };
}

function detail(id: string | number, title: string, ...pins: Pin[]): Scene {
  return { ...plate(id, title), pins };
}

function observations(title: string, ...readings: Reading[]): Scene {
  return { art: "data", title, readings };
}

// Assessment pictures show the setting or supplied facts only. Measurements
// in a vignette always come from the question, never a stock monitor photo.
export const clinicalScenes: Record<string, Scene> = {
  ...painClinical,
  ...neuroClinical,
  ...airwayClinical,
  ...vascularClinical,
  ...metabolicClinical,
  ...fluidClinical,

  "cardiology-pe-clot-route": detail(1674, "Fra en vene gennem højre hjertehalvdel til lungekredsløbet",
    ["Trombe", 49, 161], ["Højre hjertehalvdel", 157, 96], ["Embolus", 253, 43]),
  "cardiology-pe-right-load": detail(1678, "En hindring i lungekredsløbet kan belaste højre ventrikel",
    ["Embolus", 170, 53], ["Gren af lungearterien", 241, 53]),
  "cardiology-aorta-wall": detail("clinical-dissection", "En normal arterie til venstre og en dissektion til højre",
    ["Intima", 122, 60], ["Media", 87, 47], ["Adventitia", 37, 54], ["Falsk lumen", 299, 83]),
  "cardiology-aorta-terms": detail("clinical-aneurysm", "Eksempler på udvidelse af aorta i brystkassen og i maven",
    ["Aorta", 173, 100], ["Aneurisme i brystkassen", 290, 55], ["Aneurisme i maven", 278, 148]),
  "ba-cuff-fit": detail("clinical-cuff", "Manchetten skal passe til overarmens omkreds",
    ["Manchet", 143, 71], ["Manometer", 225, 47.5]),
  "pharm-receptor-potency": detail(2661, "En receptor i cellemembranen. Figuren viser ikke størrelsen af et respons.",
    ["Receptor", 115, 112], ["Cellemembran", 44, 102]),
  "pharm-adr-alpha": detail("body-139", "Tværsnit af en arterie med tyk karvæg",
    ["Karvæg", 251, 57], ["Hulrum", 178, 98]),
  "pharm-tropic-excitability": detail("heart-internal", "Muskelvæv i venstre ventrikels væg",
    ["Hjertemuskel", 302, 165]),
  "pharm-tropic-relax": detail("body-1320", "Hjertets ventrikler i diastolen", ["Venstre ventrikel", 210, 34]),
  "pharm-tropic-digoxin": plate("heart-conduction", "Impulsens vej fra AV-knuden mod ventriklerne", "av", "branches"),
  "pharm-bb-selectivity": plate("renal-nephron", "Nyren kan frigive renin fra celler tæt ved glomerulus", "glomerulus"),
  "pharm-bb-glucose": detail("body-949", "Glukosemåler uden måleresultat", ["Glukosemåler", 180, 75]),
  "pharm-raas-chain": detail("pharm-raas", "Fra renin til aldosteron",
    ["Nyre", 15, 28], ["Angiotensin II", 122, 80], ["Aldosteron", 208, 79]),
  "pharm-raas-airway": plate("resp-airways", "En hævet tunge kan mindske pladsen i svælget", "tongue", "pharynx"),
  "pharm-ccb-channel": plate("body-membrane", "Calciumkanaler går gennem dette dobbeltlag. Kun fedtstofferne er vist.", "bilayer"),
  "pharm-cardiac-adenosine": plate("heart-conduction", "AV-knuden i hjertets ledningssystem", "av"),
  "pharm-cardiac-amiodarone": plate("heart-conduction", "To dele af hjertets ledningssystem", "av", "purkinje"),
  "pharm-fibrin-build": detail("pharm-platelet-aggregation", "Fibrin danner et net omkring blodplader",
    ["Blodplade", 102, 81], ["Fibrintråde", 230, 72]),
  "pharm-fibrin-breakdown": detail("pharm-clot-sem", "Fibrintråde mellem røde blodlegemer i et elektronmikroskop",
    ["Fibrin", 184, 115], ["Rødt blodlegeme", 173, 32]),
  "pharm-pain-different-goals": {
    ...plate("neuro-brain-sagittal", "Vurdér kontakt og vejrtrækning hver for sig", "cerebrum", "brainstem"),
    readings: [["Analgesi", "Smertelindring"], ["Sedation", "Mindre vågenhed"]],
  },
  "pharm-pain-observe": plate("resp-airways", "Svælg og strubehoved i snit", "pharynx", "larynx"),
  "pharm-airway-wall": detail("pharm-asthma", "En åben bronkie og en forsnævret bronkie ved astma",
    ["Glat muskulatur", 325, 48], ["Hævet slimhinde", 300, 71], ["Slim", 326, 84]),
  "pharm-airway-steroid": detail(1055, "En forsnævret bronkie i tværsnit",
    ["Slimhinde", 99, 92], ["Glat muskulatur", 314, 91]),
  "pharm-airway-allergy": detail("clinical-urticaria", "Nældefeber alene afgør ikke sværhedsgraden", ["Nældefeber", 216, 79]),
  "pharm-kidney-raas": detail("pharm-raas", "Fra renin til ændret karspænding og saltbalance",
    ["Renin fra nyren", 15, 28], ["Angiotensin II", 122, 80], ["Aldosteron", 208, 79], ["Nefron", 302, 70]),
  "pharm-kidney-acute-risk": detail("renal-nephron", "Blodets vej ved glomerulus",
    ["Tilførende kar", 62, 50.5], ["Fraførende kar", 64, 19], ["Glomerulus", 93.6, 30.6]),
  "pharm-clot-platelets": plate("blood-smear", "En blodplade mellem røde blodlegemer", "platelet", "rbc"),
  "pharm-clot-inr": detail("equipment-smart-blood-test", "En blodprøve til analyse", ["Prøveglas", 180, 85]),
  "pharm-diabetes-meal": detail("clinical-insulin", "En insulinpen. Virkningen afhænger af præparatet.",
    ["Insulinpen", 174, 80]),
  "pharm-diabetes-ages": {
    ...detail("body-949", "Lavt blodsukker efter sulfonylurinstof", ["Glukosemåler", 180, 75]),
    readings: [["Ældre patient", "Kan falde igen"], ["Lille barn", "Kan falde senere"]],
  },
  "pharm-diabetes-ketones": plate("renal-nephron", "SGLT2-hæmmere virker i den proksimale tubulus", "proximal"),
  "pharm-psych-serotonin": detail("clinical-sweat", "Sved er ét af flere mulige fund", ["Sveddråbe", 82, 91]),
  "pharm-psych-form": detail("equipment-syringe-ov", "Spørg også til depotindsprøjtninger", ["Sprøjte", 145, 88]),
  "pharm-psych-nms": plate("locomotor-muscle", "Vurdér muskelstivhed hos patienten", "muscle-belly"),
  "tox-alcohol-withdrawal-signs": detail("body-1684", "Hurtig puls er ét af flere mulige fund ved abstinens", ["Puls ved håndleddet", 170, 73]),
  "tox-chemical-normal-mouth": plate("gi-digestive", "En synlig mundhule og den videre passage", "mouth", "oesophagus", "stomach"),
  "child-shock-causes": plate("heart-internal", "Fyldning og pumpefunktion kan påvirkes ved shock", "ra", "rv", "lv"),
  "child-arrest-electricity": plate("heart-conduction", "Elektrisk aktivitet viser ikke i sig selv, om der er puls", "sa", "av", "branches"),
  "obs-comp-preeclampsia": plate("obstetric-placenta", "Moderens blod og moderkagens villi", "maternal-inflow", "fetal-villi"),
  "obs-preterm-infection": plate("obstetric-fetus", "Mulig vej for opadstigende infektion efter vandafgang", "vagina", "fetus"),
  "obs-vte-leg": plate("clinical-dvt", "En trombe i en dyb vene. Hævelse alene afgør ikke årsagen.", "clot"),

  // Patientvurdering
  "assessment-abcde-priority": plate("clinical-bedside", "Det første møde med patienten"),
  "assessment-abcde-repeat": plate("communication-blood-pressure", "Sammenlign med målingen før indsatsen"),
  "assessment-abcde-check": plate("resp-airways", "De øvre luftveje"),
  "assessment-history-background": detail("clinical-pharmacy", "Hvilken medicin bruger patienten til daglig?", ["Medicin", 264, 112]),
  "assessment-history-evidence": plate("communication-consultation", "Skeln mellem det fortalte og det observerede"),
  "assessment-history-check": observations("Tidslinjen", ["Kl. 22", "Som vanligt"], ["Kl. 07", "Nyt symptom"]),
  "assessment-monitoring-check": { ...plate("clinical-sensor", "Måling på en finger"), readings: [["SpO₂ på ilt", "98 %"]] },
  "assessment-oxygen-limits": detail(420, "Fordelingen af blod i de små kar", ["Kapillærnet", 181, 92]),
  "assessment-oxygen-check": {
    ...plate("equipment-erythrocyte-overview", "Et rødt blodlegeme i modellen"),
    readings: [["Hb", "50 %"], ["Minutvolumen", "50 %"], ["Saturation", "98 %"]],
  },
  "assessment-reasoning-check": plate("context-assessment", "Patientvurdering under en øvelse"),

  // Kardiologi
  "cardiology-acs-ecg": detail("body-698", "Et EKG viser ét øjeblik i forløbet", ["EKG", 104, 100.5]),
  "cardiology-acs-check": plate("body-1011", "Hjertets kranskar"),
  "cardiology-hf-course": detail(1673, "Væske i alveolerne ved lungeødem",
    ["Alveole", 224, 36], ["Væske", 143, 163]),
  "cardiology-hf-check": plate("body-1672", "Hjerte og lunger"),
  "cardiology-rhythm-danger": plate("clinical-rhythm", "Simuleret 12-aflednings-EKG med sinusrytme"),
  "cardiology-shock-check": plate("heart-internal", "Hjertets kamre i snit"),
  "cardiology-pe-check": plate(1674, "Blodets vej til lungekredsløbet"),
  "cardiology-aorta-check": plate("body-118", "Aorta fra brystkasse til bughule"),

  // Akut respiration
  "acute-airway-sounds": plate("resp-lungs", "Luftvejene fra svælget til lungerne"),
  "acute-airway-quiet": detail("pharm-asthma", "Eksempel på åben og forsnævret bronkie",
    ["Åben bronkie", 217, 139], ["Forsnævret bronkie", 321, 141]),
  "acute-airway-reassess": plate("resp-airways", "Når luft passerer svælg og strubehoved", "pharynx", "larynx", "trachea"),
  "acute-obstructive-fatigue": detail("clinical-stethoscope", "Lyt efter luftskifte, og se på vejrtrækningen",
    ["Stetoskop", 61, 110]),
  "acute-obstructive-fatigue-check": plate(1055, "En bronkie i tværsnit"),
  "acute-obstructive-broader": plate(1056, "Spørg til den vanlige vejrtrækning og brug af inhalationsmedicin"),
  "failure-gas-check": plate(920, "Ilt og kuldioxid mellem blod og væv"),
  "failure-signal": detail("clinical-sensor", "Sensoren bruger lys til at anslå iltmætning og puls",
    ["Sensor", 175, 113]),
  "acute-diff-mechanism-check": plate("resp-alveoli", "Alveoler og blodkar"),
  "acute-diff-clinical": plate("resp-pleura", "Lunge, lungehinder og brystvæg", "lung", "pleural-space"),
  "acute-anaphylaxis-skin": detail("clinical-urticaria", "Eksempel på nældefeber. Hudforandringer kan også mangle.",
    ["Nældefeber", 216, 79]),
  "acute-anaphylaxis-check": plate("skin-epidermis", "Et udsnit af huden"),
  "acute-anaphylaxis-treatment": plate("equipment-syringe", "Intramuskulær indgift. Figuren viser ingen dosis."),

  // Genoplivning
  "resuscitation-recognition-movement": detail("clinical-mannequin", "Undersøgelse af en træningsdukke efter et simuleret kollaps", ["Vejrtrækning hos øvelsesdukken", 226, 151]),
  "resuscitation-recognition-team": detail("clinical-aed", "Hjertestarter og dukke under holdtræning",
    ["Dukke", 126, 59], ["Hjertestarter", 202, 123]),
  "resuscitation-recognition-check": plate("clinical-dummy", "Øvelsesdukke til vurdering af reaktion og vejrtrækning"),
  "resuscitation-quality-compression": detail("clinical-compression", "Brystkompressioner på en voksen",
    ["Håndplacering", 165, 82]),
  "resuscitation-quality-recoil": detail("clinical-cpr", "Lad brystkassen vende tilbage mellem trykkene",
    ["Hænderne på brystkassen", 248, 140]),
  "resuscitation-quality-check": plate(1005, "Brystkompressioner under øvelse"),
  "resuscitation-rhythms-groups": plate("clinical-aed-trainer", "Træningsudstyr til vurdering af rytmen ved hjertestop"),
  "resuscitation-rhythms-causes": plate("body-1672", "Hjerte og lunger ved søgning efter mulige årsager"),
  "resuscitation-rhythms-check": observations("Under HLR", ["ETCO₂", "Stigende"], ["Andre tegn på ROSC", "Ikke set"]),
  "resuscitation-rosc-circulation": detail(1682, "Pulsen indgår i en ny vurdering af kredsløbet",
    ["Puls på halsen", 178, 101]),
  "resuscitation-rosc-handover": plate("context-receiving", "Modtagelse af patienter under en øvelse"),

  // Infektion
  "infection-microbes-resistance-check": plate(1209, "En bakteriekultur på en plade"),
  "infection-microbes-colonisation": detail("microbe-staphylococci", "Stafylokokker i et farvelagt mikroskopbillede. Fund skal fortolkes i sammenhæng.",
    ["Bakterier", 231, 74]),
  "infection-microbes-adaptive": detail("clinical-igg", "Et antistof af typen IgG1 i en molekylemodel", ["Antistof", 198, 108]),
  "infection-microbes-check": plate("locomotor-joint", "Et led i tværsnit"),
  "infection-control-hands": detail(1034, "Håndvask ved blandt andet synlig forurening",
    ["Håndvask", 213, 93]),
  "infection-control-clean": detail("clinical-gloves", "Handsker kan også overføre forurening", ["Handske", 206, 80]),
  "infection-control-check": plate("clinical-gloves", "Efter brug af handsker"),
  "infection-sepsis-definition": detail("microbe-phagocytosis", "En hvid blodcelle og stafylokokker. Billedet viser et immunrespons.",
    ["Bakterier", 277, 76], ["Hvid blodcelle", 108, 139]),
  "infection-sepsis-screening": plate("transport-monitor", "Eksempel på monitorering. Tallene er demonstrationsværdier.", "display"),
  "infection-sepsis-check": observations("Ændring fra det vanlige", ["Temperatur", "36,8 °C"], ["Kontakt", "Nykonfus"]),
  "meningitis-skin": detail("clinical-petechiae", "Eksempel på petekkier. Billedet viser hverken årsag eller tryktest.",
    ["Petekkier", 248, 52.7]),
  "meningitis-infant": plate(416, "Et spædbarn"),

  // Traumer og miljø
  "trauma-mechanism-check": observations("Efter en kraftig kollision", ["Fører", "Vågen"], ["Synlige skader", "Få"]),
  "trauma-bleed-trend-check": observations("Pulsen efter traumet", ["Først", "92/min"], ["Senere", "124/min"]),
  "trauma-thorax-check": plate("body-2042", "Lunger og luftveje"),
  "trauma-head-check": plate("neuro-brain-sagittal", "Hjernen i snit"),
  "trauma-spine-check": plate("body-orientation", "Rygsøjlen og resten af skelettet"),
  "trauma-limb-check": plate(607, "En oversigt over benets vener"),
  "trauma-abdomen-check": plate("clinical-abdomen", "Mavens fire områder set forfra"),
  "ba-uncertainty": plate("skin-servier", "Huden i snit"),
  "environment-burn-check": plate("skin-servier", "Hud og underhud i snit"),
  "environment-cold-check": plate("clinical-blanket", "Et sammenfoldet redningstæppe"),
  "environment-hot-check": plate("clinical-sweat", "Sveddråber på huden"),
  "environment-drown-check": plate("resp-alveolar-wall", "Overgangen mellem luft og blod"),
  "environment-electric-check": plate("body-967", "Håndens overflade"),
  "environment-crush-check": plate("locomotor-muscle", "Musklen og dens tilhæftninger"),

  // Farmakologi
  "pharm-journey-check": plate("equipment-perfusion-overview", "Udstyr til infusion"),
  "pharm-adr-check": plate("neuro-neuron", "En nervecelle og dens udløbere"),
  "pharm-bb-check": plate("resp-lungs", "Luftvejene fra luftrør til bronkier"),
  "pharm-raas-check": plate(2661, "En receptor i cellemembranen"),
  "pharm-ccb-check": plate("heart-conduction", "Hjertets ledningssystem"),
  "pharm-receptor-check": plate(2661, "En receptor i cellemembranen"),
  "pharm-half-effect": detail(1565, "Koncentration over tid. Kurven viser ikke virkningen.",
    ["Højere koncentration", 22, 41], ["Lavere koncentration", 154, 150]),
  "pharm-half-check": observations("Modellens udgangspunkt", ["Fra start", "100 %"], ["Tilført undervejs", "Intet"]),
  "pharm-safety-order": detail("clinical-pharmacy", "Sammenhold præparat, form og styrke med ordinationen", ["Præparat", 263, 115]),
  "pharm-safety-follow-up": plate("communication-blood-pressure", "Følg patientens respons efter indgift", "stethoscope"),
  "pharm-safety-check": observations("Kontrol før indgift", ["Beregning", "Stemmer"], ["Styrke", "Afviger"]),
  "pharm-groups-check": plate(2661, "En receptor i cellemembranen"),
  "pharm-clearance-limits": detail(1567, "Eksempel på et koncentrationsfald med flere faser",
    ["Stejlt fald", 24, 117], ["Fladere fald", 90, 170]),
  "pharm-clearance-check": plate("renal-kidney", "Et snit gennem nyren"),
  "pharm-cardiac-check": plate("heart-conduction", "Hjertets elektriske ledningssystem"),
  "pharm-fibrin-check": plate("clinical-fibrin", "Et blodudstryg fra en prøve, der er begyndt at størkne"),
  "pharm-pain-check": plate("neuro-brain-sagittal", "Et snit gennem hjernen"),
  "pharm-airway-check": plate(1055, "En bronkie i tværsnit"),
  "pharm-kidney-check": plate("renal-nephron", "Et nefron med blodkar"),
  "pharm-clot-check": plate("blood-smear", "Celler og blodplader i et blodudstryg"),
  "pharm-diabetes-check": plate("clinical-packets", "Eksempler på tabletter i emballage"),
  "pharm-psych-check": plate("context-medicines", "Eksempler på lægemidler"),

  // Forgiftninger
  "tox-assessment-history": detail("clinical-empty-pack", "En tom pakning kan ikke vise, hvor meget patienten har taget",
    ["Tom blister", 160, 56]),
  "tox-assessment-advice": plate("clinical-briefing", "Sammenhold patientens tilstand med oplysninger om eksponeringen"),
  "tox-assessment-check": plate("clinical-empty-pack", "En tom blisterpakning"),
  "tox-opioid-support": detail("clinical-bag-mask", "Ventilationspose med maske og reservoir",
    ["Maske", 164, 27], ["Ventilationspose", 182, 79], ["Reservoir", 204, 148]),
  "tox-opioid-check": observations("Målinger hos patienten", ["RF", "6/min"], ["SpO₂ på ilt", "98 %"]),
  "tox-co-care": detail("clinical-oxygen", "Eksempel på iltudstyr. Følg lokale instrukser.", ["Iltflaske", 260, 118], ["Trykmåler", 104, 112]),
  "tox-co-check": { ...plate("clinical-sensor", "Måling på en finger"), readings: [["SpO₂ hos begge", "99 %"]] },
  "tox-pattern-check": plate("clinical-sweat", "Eksempel på sveddråber på huden"),
  "tox-delayed-pattern": observations("Afklar tidsforløbet", ["Samlet indtag", "Ét tidspunkt"], ["Gentagne indtag", "Flere tidspunkter"]),
  "tox-delayed-whole-person": plate("communication-consultation", "Samtalen om baggrunden for indtaget"),
  "tox-delayed-check": plate("clinical-packets", "Tabletter og kapsler i blisterpakninger"),
  "tox-alcohol-check": plate("neuro-brain", "Hjernen set fra siden"),
  "tox-chemical-check": plate("resp-airways", "De øvre luftveje"),

  // Pædiatri
  "child-phys-age": plate("communication-child-bp", "Vurdér målinger i forhold til barnets alder"),
  "child-phys-check": plate("resp-lungs", "Luftvejene i oversigt"),
  "child-assess-look": detail(416, "Se på barnet, inden du rører det",
    ["Ansigtsudtryk", 226, 36], ["Brystkasse", 174, 81]),
  "child-assess-parent": detail("communication-child-bp", "Spørg den voksne, hvad der er anderledes", ["Barn", 267, 90], ["Voksen ved barnet", 231, 53]),
  "child-assess-check": observations("Barnets tilstand", ["Før", "Indtrækninger"], ["Nu", "Slapt og svært at vække"]),
  "child-fever-child": plate("clinical-thermometer", "Temperaturen er én del af vurderingen"),
  "child-fever-young": plate(250, "Vær særligt opmærksom på feber hos små spædbørn"),
  "child-fever-check": observations("Efter febernedsættende medicin", ["Temperatur", "Faldet"], ["Vejrtrækning", "Besværet"]),
  "child-seizure-fever": plate("clinical-thermometer", "Feber i forbindelse med kramper"),
  "child-seizure-record": plate("clinical-briefing", "Sammenhold egne fund med oplysninger fra vidner"),
  "child-seizure-check": observations("Anfaldets forløb", ["Start", "14.02"], ["Ankomst", "14.05"], ["Stadig kramper", "14.08"]),
  "child-fluid-weight": detail("clinical-scale", "Sammenlign en aktuel vægt med vægten før sygdom",
    ["Babyvægt", 160, 143]),
  "child-fluid-danger": detail(1681, "Vurdér blandt andet barnets puls", ["Puls", 133, 71]),
  "child-fluid-check": observations("To vejninger", ["Før", "8,0 kg"], ["Nu", "7,6 kg"]),
  "child-resp-alternatives": plate("resp-airways", "Strubelågets placering ved indgangen til strubehovedet", "epiglottis", "larynx"),
  "child-resp-check": plate("resp-lungs", "Luftvejene i oversigt"),
  "child-shock-check": {
    ...plate("heart-internal", "Hjertet i snit"),
    readings: [["Puls", "Uændret"], ["Slagvolumen", "Halveret"]],
  },
  "child-arrest-check": plate("body-1672", "Forbindelsen mellem hjertet og lungerne"),

  // Obstetrik
  "obs-maternal-check": plate(2657, "Livmoderen under graviditeten"),
  "obs-placenta-check": plate("obstetric-placenta", "Et udsnit af moderkagen"),
  "obs-comp-check": plate("obstetric-uterus", "Livmoder, æggeledere og æggestokke"),
  "obs-labour-check": plate("obstetric-fetus", "Fosterets placering i livmoderen"),
  "obs-pph-check": plate("obstetric-uterus", "Livmoderen i snit"),
  "obs-newborn-check": plate(1384, "Det nyfødte barn"),
  "obs-preterm-check": plate(2657, "Fosteret i livmoderen"),
  "obs-vte-check": plate(2157, "Veneklapper og muskler i benet"),
};
