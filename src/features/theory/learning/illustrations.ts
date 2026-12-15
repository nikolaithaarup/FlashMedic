import type { ImageSourcePropType } from "react-native";
import type { IllustrationId } from "./types";
import { foundationIllustrations } from "./foundationIllustrations";
import { maternalChildIllustrations } from "./maternalChildIllustrations";
import { traumaEnvironmentIllustrations } from "./traumaEnvironmentIllustrations";
import { clinicalPhotoIllustrations } from "./clinicalPhotoIllustrations";
import { abdominalIllustrations } from "./abdominalIllustrations";

export type MedicalIllustration = {
  id: string;
  title: string;
  image: ImageSourcePropType;
  width: number;
  height: number;
  alt: string;
  /** Source labels may be useful for teaching but would reveal identification answers. */
  assessmentUse?: "exploration-only";
  /** Display background only; source pixels and their transparency stay unchanged. */
  canvasColor?: string;
  attribution: {
    creator: string;
    title: string;
    sourceUrl: string;
    license: string;
    licenseUrl: string;
    changes: string;
  };
  /** Coordinates are percentages of the complete, uncropped original image. */
  regions: readonly {
    id: string;
    label: string;
    x: number;
    y: number;
    /** A spatial alternative that does not reveal the answer in identification questions. */
    description: string;
    /** Shown during exploration and after assessment submission, never as the answer label. */
    detail: string;
  }[];
};

const servierCredit = (title: string, sourceUrl: string) => ({
  creator: "Servier Medical Art / Les Laboratoires Servier",
  title,
  sourceUrl,
  license: "CC BY 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
  changes: "Originalillustrationen er uændret. Danske markeringer og forklaringer er tilføjet i FlashMedic.",
});

/**
 * Exact original PNGs, bundled locally for the PWA and native builds.
 * Individual licences, original hashes, limits and review requirements:
 * docs/THEORY_ILLUSTRATIONS.md. Never use these locations to infer clinical injury depth.
 */
export const illustrations: Record<IllustrationId, MedicalIllustration> = {
  ...foundationIllustrations,
  ...maternalChildIllustrations,
  ...traumaEnvironmentIllustrations,
  ...clinicalPhotoIllustrations,
  ...abdominalIllustrations,
  "skin-servier": {
    id: "skin-servier",
    title: "Hudens lag og strukturer",
    image: require("../../../../assets/theory/skin-servier.png"),
    width: 1282,
    height: 1248,
    alt: "Snit gennem hud med et tyndt yderlag, et tykkere bindevævslag og fedtvæv nedenunder. I snittet ses hårsæk, kirtler, blodkar og flere typer nerveender. Farverne adskiller strukturerne; de viser ikke vævets naturlige farver eller lagenes præcise tykkelse.",
    attribution: servierCredit("Skin", "https://smart.servier.com/smart_image/skin/"),
    regions: [
      { id: "epidermis", label: "Epidermis · overhud", x: 65, y: 22, description: "Det tynde, brunlige lag øverst, over den bølgede grænse.", detail: "Tætliggende epitelceller danner hudens ydre barriere. Epidermis har ingen egne blodkar; næring kommer fra kar i dermis nedenunder." },
      { id: "dermis", label: "Dermis · læderhud", x: 64, y: 55, description: "Det brede, blå lag mellem yderlaget og det gule væv i bunden.", detail: "Bindevæv med blandt andet kollagen giver huden styrke. Her findes blodkar, nerver, hårsække og kirtler. Den blå farve er valgt for at gøre laget tydeligt." },
      { id: "subcutis", label: "Subcutis · underhud", x: 64, y: 83, description: "Det gule væv nederst i snittet, under det brede blå lag.", detail: "Fedtvæv og løst bindevæv ligger under selve huden. Det bidrager til isolering, energilager og polstring og forbinder huden med dybere væv." },
      { id: "capillaries", label: "Små blodkar", x: 35, y: 32, description: "Den smalle røde og blå karslynge til venstre i det blå lag.", detail: "Små kar i dermis bringer ilt og næringsstoffer tæt på overhuden. Stofferne diffunderer videre til de levende epidermisceller; karrene går ikke op i epidermis." },
      { id: "nerve-endings", label: "Frie nerveender", x: 46, y: 20, description: "De fine, gule forgreninger tæt på overfladen, lidt til venstre for midten.", detail: "Frie nerveender bidrager blandt andet til registrering af smerte og temperatur. Følesans kræver både fungerende nerveender og en intakt ledningsvej til nervesystemet." },
      { id: "pressure-receptor", label: "Lamellært sanselegeme", x: 20, y: 43, description: "Den store, løgformede struktur med koncentriske lag til venstre i snittet.", detail: "Et lamellært sanselegeme, også kaldet et Pacini-legeme, reagerer især på vibration og hurtige ændringer i tryk. Figuren viser princippet og ikke alle receptorers præcise dybde." },
      { id: "sweat-gland", label: "Svedkirtel", x: 75, y: 72, description: "Det grønne, sammenrullede rør nederst til højre for midten.", detail: "Kirtlen producerer sved, som føres til overfladen gennem en udførselsgang. Fordampning af sved kan afgive varme; sveden køler først effektivt, når den fordamper." },
      { id: "sweat-duct", label: "Svedkirtlens udførselsgang", x: 76, y: 38, description: "Det snoede, grønne rør, der fortsætter fra kirtlen op mod overfladen.", detail: "Udførselsgangen forbinder kirtlens sekretoriske del med en åbning i hudoverfladen." },
      { id: "hair-follicle", label: "Hårsæk", x: 88, y: 50, description: "Den aflange struktur til højre, som omslutter håret ned gennem snittet.", detail: "Hårsækken er en indfoldning af epidermis ned i det underliggende væv. Hårets vækstområde ligger dybt, og talgkirtlen tømmer sit sekret ind ved hårsækken." },
    ],
  },
  "skin-epidermis": {
    id: "skin-epidermis",
    title: "Fra epidermisceller til hudbarriere",
    image: require("../../../../assets/theory/skin-epidermis.png"),
    width: 2084,
    height: 2084,
    alt: "Detaljeret skematisk hudsnit med flade celler yderst og flere lag tætliggende celler nedenunder. En bølget række basalceller afgrænser epidermis mod dermis. Et hår og en svedkirtel ses længere nede; fedtvæv ligger nederst.",
    attribution: {
      creator: "Ryan Kissinger · NIAID Visual & Medical Arts",
      title: "Skin Cross-Section · BIOART-000677",
      sourceUrl: "https://bioart.niaid.nih.gov/bioart/677",
      license: "Public domain",
      licenseUrl: "https://bioart.niaid.nih.gov/faqs",
      changes: "Originalillustrationen er uændret. Danske markeringer og forklaringer er tilføjet i FlashMedic.",
    },
    regions: [
      { id: "epidermis", label: "Epidermis", x: 50, y: 25, description: "Båndet af tætliggende, lyserøde celler nær toppen af snittet.", detail: "Epidermis består af flere lag epitelceller. De levende celler nær bunden får næring ved diffusion fra dermis og erstattes løbende, mens celler bevæger sig mod overfladen." },
      { id: "stratum-corneum", label: "Hornlaget", x: 45, y: 17, description: "De mange flade lag helt yderst, over cellerne med synlige kerner.", detail: "Hornlagets døde, keratinholdige celler og lipider mellem cellerne begrænser vandtab og indtrængen udefra. Barrieren er mere end blot ét lag døde celler." },
      { id: "basal-layer", label: "Basallaget", x: 45, y: 31, description: "Den bølgede, nederste række aflange celler langs grænsen til det mere ensartede væv.", detail: "Her dannes nye keratinocytter. Basalmembranen ligger ved overgangen til dermis og er en anden struktur end selve laget af basalceller." },
      { id: "dermis", label: "Dermis", x: 45, y: 60, description: "Det lyserøde område under den bølgede cellegrænse, omkring kirtel og hårsæk.", detail: "Dermis rummer bindevæv, kar og hudens tilknyttede strukturer. Tegningen viser kun enkelte kar og udelader blandt andet nerveender og størstedelen af bindevævsfibrene." },
      { id: "subcutis", label: "Subcutis", x: 55, y: 95, description: "Det gule, afrundede væv ved figurens nederste kant.", detail: "Fedtvæv ligger under dermis. Det viste udsnit viser kun toppen af subcutis og kan derfor ikke bruges til at sammenligne lagenes faktiske tykkelse." },
    ],
  },
  "heart-internal": {
    id: "heart-internal",
    title: "Hjertets kamre, klapper og store kar",
    image: require("../../../../assets/theory/heart-internal.png"),
    width: 383,
    height: 460,
    alt: "Åbnet hjerte set forfra. Patientens højre side ligger til venstre i tegningen. To forkamre ligger over to hjertekamre; hjertekammeret til højre i tegningen har den tykkeste muskelvæg. Store kar tilsluttes øverst, og klapper og senetråde er synlige inde i hjertet.",
    attribution: servierCredit("Heart", "https://smart.servier.com/smart_image/smart-heart-sagittal-overview/"),
    regions: [
      { id: "ra", label: "Højre atrium", x: 20, y: 54, description: "Det øverste hulrum til venstre i tegningen, under det lodrette blå kar.", detail: "Højre forkammer modtager venøst blod fra kroppen. Blodet passerer videre gennem trikuspidalklappen til højre ventrikel." },
      { id: "rv", label: "Højre ventrikel", x: 36, y: 78, description: "Det nederste hulrum til venstre i tegningen, med en tyndere ydre muskelvæg end hulrummet til højre.", detail: "Højre hjertekammer pumper blod gennem pulmonalklappen til lungekredsløbet. Den normale trykbelastning er lavere end i det systemiske kredsløb." },
      { id: "la", label: "Venstre atrium", x: 68, y: 45, description: "Det øverste hulrum til højre i tegningen, hvor små røde kar kommer ind fra siden.", detail: "Venstre forkammer modtager blod fra lungerne gennem lungevenerne. Herfra løber blodet gennem mitralklappen til venstre ventrikel." },
      { id: "lv", label: "Venstre ventrikel", x: 78, y: 78, description: "Det nederste hulrum til højre i tegningen, omgivet af den tykkeste muskelvæg.", detail: "Venstre hjertekammer pumper blod gennem aortaklappen til kroppen. Den kraftige muskelvæg kan udvikle det højere tryk, som det systemiske kredsløb kræver." },
      { id: "septum", label: "Ventrikelseptum", x: 62, y: 79, description: "Muskelvæggen mellem de to nederste hulrum, skråt ned gennem figurens midte.", detail: "Skillevæggen adskiller højre og venstre ventrikel. Den er en del af hjertemuskulaturen og indeholder også dele af hjertets ledningssystem." },
      { id: "tricuspid", label: "Trikuspidalklappen", x: 26, y: 64, description: "De lyse klapflige mellem de øverste og nederste hulrum til venstre i tegningen.", detail: "Klapfligene mellem højre atrium og højre ventrikel åbner og lukker med trykforskellen. Senetråde og papillærmuskler hindrer klappen i at slå op i atriet under ventriklens kontraktion." },
      { id: "mitral", label: "Mitralklappen", x: 71, y: 59, description: "De lyse klapflige under det øverste hulrum til højre, med tynde tråde ind i kammeret nedenunder.", detail: "Mitralklappen ligger mellem venstre atrium og venstre ventrikel. Den lukker, når trykket i ventriklen bliver højere end i atriet." },
      { id: "aortic", label: "Aortaklappen", x: 44, y: 51, description: "Klapåbningen i det røde kar nær midten, lige over skillevæggen mellem de nederste hulrum.", detail: "Aortaklappen ligger mellem venstre ventrikel og aorta. Den modvirker tilbageløb fra aorta til ventriklen under diastolen." },
      { id: "cava", label: "Vena cava superior", x: 21, y: 25, description: "Det store, lodrette blå kar øverst til venstre i tegningen.", detail: "Den øvre hulvene fører venøst blod fra blandt andet hoved, hals og arme til højre atrium. Den nedre hulvene kommer ind nedefra." },
      { id: "aorta", label: "Aorta", x: 41, y: 26, description: "Det store røde kar, som stiger op og danner en bue øverst i tegningen.", detail: "Aorta leder blod fra venstre ventrikel til det systemiske kredsløb. Kranspulsårerne afgår tæt ved aortas rod." },
      { id: "pulmonary-artery", label: "Truncus pulmonalis", x: 64, y: 25, description: "Det store, blå kar, der ligger foran det røde kar og fortsætter mod højre i tegningen.", detail: "Lungearteriestammen fører blod fra højre ventrikel mod lungerne og deler sig i højre og venstre lungearterie. En arterie leder blod væk fra hjertet, også når blodet er relativt iltfattigt." },
      { id: "pulmonary-veins", label: "Lungevener", x: 84, y: 43, description: "De korte røde kar, som kommer ind fra figurens højre side ved det øverste hulrum.", detail: "Lungevenerne fører iltet blod fra lungerne til venstre atrium. En vene leder blod mod hjertet; betegnelsen siger ikke i sig selv noget om iltindholdet." },
    ],
  },
  "heart-conduction": {
    id: "heart-conduction",
    title: "Hjertets elektriske ledningssystem",
    image: require("../../../../assets/theory/heart-conduction.png"),
    width: 383,
    height: 460,
    alt: "Åbnet hjerte set forfra med ledningssystemet fremhævet i gult. En knude højt i forkammeret til venstre i tegningen forbindes med en knude nær kamrenes overgang. Herfra går et ledningsbundt ned i skillevæggen og forgrener sig mod begge hjertekamre.",
    attribution: servierCredit("Heart conduction", "https://smart.servier.com/smart_image/heart-conduction/"),
    regions: [
      { id: "sa", label: "Sinusknuden", x: 19, y: 46, description: "Den gule knude højt i forkammeret til venstre i tegningen, tæt på indmundingen af det store blå kar.", detail: "Sinusknuden består af specialiserede hjertemuskelceller, som normalt starter impulsen. Den ligger i højre atrium nær indmundingen af vena cava superior." },
      { id: "av", label: "AV-knuden", x: 32, y: 56, description: "Den gule knude nær figurens midte, hvor de øvre forbindelser møder bundtet mod de nedre kamre.", detail: "AV-knuden leder impulsen langsommere end det efterfølgende His-Purkinje-system. Forsinkelsen bidrager til, at atrierne kan afslutte deres kontraktion før ventriklernes aktivering." },
      { id: "his", label: "His' bundt", x: 39, y: 59, description: "Det korte gule ledningsstykke efter den centrale knude, før det deler sig ned langs skillevæggen.", detail: "His' bundt fører impulsen fra AV-knuden videre til højre og venstre ledningsgren i ventrikelseptum." },
      { id: "branches", label: "Højre og venstre ledningsgren", x: 56, y: 70, description: "De gule forløb, som deler sig og fortsætter ned langs skillevæggen mellem de to nederste kamre.", detail: "Ledningsgrenene fordeler impulsen mod hver sin ventrikel. Tegningen viser forløbet skematisk; den viser ikke ledningstid eller et EKG-signal." },
      { id: "purkinje", label: "Purkinjefibre", x: 78, y: 88, description: "De fine, gule forgreninger langs den indvendige væg i de nederste kamre.", detail: "Purkinjefibrene leder hurtigt og fordeler impulsen til ventrikelmuskulaturen. De er specialiserede hjertemuskelceller, ikke perifere nerver." },
    ],
  },
};
