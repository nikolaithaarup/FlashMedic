import React from "react";
import { StyleSheet, Text, View } from "react-native";
import type { IllustrationId } from "./types";

/** Exact source labels, translated without modifying the licensed image pixels. */
export const danishImageTerms: Partial<Record<IllustrationId, readonly (readonly [string, string])[]>> = {
  "body-cell": [
    ["Membrane cellulaire", "Cellemembran"], ["Noyau", "Cellekerne"], ["Nucléole", "Kernelegeme"],
    ["Cytoplasme", "Cytoplasma"], ["Mitochondrie", "Mitokondrie"], ["Appareil de Golgi", "Golgiapparat"],
    ["Réticulum endoplasmique rugueux", "Ru endoplasmatisk retikulum"], ["Réticulum endoplasmique lisse", "Glat endoplasmatisk retikulum"],
    ["Ribosome", "Ribosom"], ["Lysosome", "Lysosom"], ["Microtubule", "Mikrotubulus"], ["Centrosome", "Centrosom"], ["Vacuole", "Vakuole"],
  ],
  "resp-pleura": [
    ["Lung", "Lunge"], ["Pleural sac", "Lungehindesæk"], ["Parietal pleura", "Ydre lungehinde (pleura parietalis)"],
    ["Visceral pleura", "Indre lungehinde (pleura visceralis)"], ["Pleural cavity", "Lungehindehulen"],
    ["Intercostal muscle(s)", "Muskler mellem ribbenene"], ["Diaphragm", "Mellemgulvet (diafragma)"], ["Chest wall", "Brystvæg"],
  ],
  "gi-peritoneum": [
    ["Parietal peritoneum", "Ydre bughinde"], ["Visceral peritoneum", "Bughinden på organerne"], ["Peritoneal cavity", "Bughindehulen"],
    ["Vertebra", "Ryghvirvel"], ["Spinal cord", "Rygmarv"], ["Kidney", "Nyre"], ["Liver", "Lever"], ["Pancreas", "Bugspytkirtel"],
    ["Spleen", "Milt"], ["Gallbladder", "Galdeblære"], ["Stomach", "Mavesæk"], ["Small intestine", "Tyndtarm"], ["Large intestine", "Tyktarm"],
  ],
  "pharm-portal": [
    ["Hepatic portal", "Portåren til leveren"], ["Cystic", "Galdeblærens vene"], ["Gall bladder", "Galdeblære"], ["Splenic", "Miltvenen"],
    ["Superior mesenteric", "Øvre tarmkrøsvene"], ["Inferior mesenteric", "Nedre tarmkrøsvene"], ["Right gastric", "Højre mavevene"],
    ["Gastro-omental / Gastroepiploic", "Vener langs mavesækkens store kurvatur"], ["Pancreaticoduodenal", "Vene fra bugspytkirtel og tolvfingertarm"],
    ["Pancreatic", "Vene fra bugspytkirtlen"], ["Middle / Right / Left colic", "Midterste / højre / venstre tyktarmsvene"],
    ["Ileocolic", "Vene fra nedre tyndtarm og tyktarmens begyndelse"], ["Intestinal", "Tarmvene"], ["Sigmoid", "Vene fra sigmoideum"], ["Superior rectal", "Øvre endetarmsvene"],
  ],
  "pharm-raas": [
    ["Kidney releases renin into blood", "Nyren frigiver renin til blodet"], ["Liver releases angiotensinogen into blood", "Leveren frigiver angiotensinogen til blodet"],
    ["Angiotensin-converting enzyme (ACE)", "Angiotensinkonverterende enzym (ACE)"], ["In pulmonary blood", "I lungekredsløbet"],
    ["Angiotensin II stimulates aldosterone secretion by adrenal cortex", "Angiotensin II stimulerer binyrebarkens frigivelse af aldosteron"],
    ["Aldosterone stimulates Na⁺ and H₂O reabsorption in the nephrons", "Aldosteron fremmer natriumgenoptagelse i nyrerne; vand kan følge med"],
  ],
  "pharm-asthma": [
    ["Airways / Lungs", "Luftveje / lunger"], ["Normal airway", "Normal luftvej"], ["During asthma symptoms", "Luftvej ved astmasymptomer"],
    ["Muscle", "Glat muskulatur"], ["Airway wall", "Luftvejsvæg"], ["Narrowed airway", "Forsnævret luftvej"],
    ["Tightened muscles constrict airway", "Sammentrukne muskler indsnævrer luftvejen"], ["Inflamed / thickened airway wall", "Inflammeret, fortykket luftvejsvæg"],
    ["Mucus", "Slim"], ["Airway x-section", "Tværsnit af luftvej"],
  ],
  "pdb-angiotensin": [
    ["Angiotensinogen", "Angiotensinogen"], ["Renin", "Renin"], ["ACE", "Angiotensinkonverterende enzym"], ["Angiotensin I / II", "Angiotensin I / II"], ["Receptor", "Receptor for angiotensin II"],
  ],
  "renal-bladder": [
    ["Peritoneum", "Bughinde"], ["M. detrusor vesicae", "Blæremusklen"], ["Ostium ureteris", "Urinlederens åbning i blæren"],
    ["M. sphincter urethrae internus", "Indre lukkemuskel"], ["M. sphincter urethrae externus", "Ydre lukkemuskel"],
    ["Lamina propria", "Bindevæv under epitelet"], ["Submucosa", "Væv under slimhinden"],
  ],
  "clinical-pulseox": [["SpO₂", "Iltmætning"], ["PR bpm", "Puls i slag pr. minut"]],
};

export function DanishImageTerms({ id }: { id: IllustrationId }) {
  const terms = danishImageTerms[id];
  if (!terms?.length) return null;
  return <View style={styles.list} testID="danish-image-terms">
    <Text style={styles.heading}>Danske betegnelser</Text>
    {terms.map(([original, danish]) => <View key={original} style={styles.row}>
      <Text style={styles.danish}>{danish}</Text>
      <Text style={styles.original}>{original}</Text>
    </View>)}
  </View>;
}

const styles = StyleSheet.create({
  list: { gap: 7, marginVertical: 6 },
  heading: { color: "#AFECE2", fontSize: 15, fontWeight: "700" },
  row: { gap: 2 },
  danish: { color: "#E5F6F1", fontSize: 14, lineHeight: 20, fontWeight: "600" },
  original: { color: "#AEC4CF", fontSize: 12, lineHeight: 17 },
});
