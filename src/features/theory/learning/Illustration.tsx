import React, { useLayoutEffect, useState } from "react";
import { Image, Linking, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ColorTokens as C, Radii } from "../../../../constants/theme";
import { SetupDialog } from "../../../ui/primitives";
import { illustrations } from "./illustrations";
import { DanishImageTerms, danishImageTerms } from "./DanishImageTerms";
import type { IllustrationId } from "./types";

type Props = { id: IllustrationId; focus?: readonly string[]; maxHeight?: number; assessment?: boolean;
  selected?: string; revealed?: boolean; correct?: string; onSelect?: (region: string) => void; onClear?: () => void; caption?: string; teachingStepId?: string; narrationFocus?: readonly string[] };
const canvasPadding = 8;

/** Uses the original licensed image. Markers are a reversible UI overlay, never painted into its anatomy. */
export function Illustration({ id, focus, maxHeight = 280, assessment = false, selected, revealed, correct, onSelect, onClear, caption, teachingStepId, narrationFocus }: Props) {
  const asset = illustrations[id];
  const { height: viewportHeight } = useWindowDimensions();
  const [dialog, setDialog] = useState<"image" | "credit" | null>(null);
  const [active, setActive] = useState<string | undefined>();
  const [failed, setFailed] = useState(false);
  const [linkError, setLinkError] = useState(false);
  const [availableWidth, setAvailableWidth] = useState(0);
  const [dialogWidth, setDialogWidth] = useState(0);
  // Keep the loaded image node while moving between teaching steps, but close
  // any explanation/enlargement that belonged to the previous step.
  useLayoutEffect(() => { setActive(undefined); setDialog(null); setLinkError(false); }, [teachingStepId]);
  const regions = focus?.length ? focus.map(key => asset.regions.find(region => region.id === key)).filter(region => !!region) : asset.regions;
  const detail = regions.find(region => region.id === active);
  const selectedIndex = regions.findIndex(region => region.id === selected);
  const selectedLetter = selectedIndex >= 0 ? String.fromCharCode(65 + selectedIndex) : undefined;
  const selectedRegion = selectedIndex >= 0 ? regions[selectedIndex] : undefined;
  // Teaching descriptions may name structures and locate the answer. During a
  // question, the letter buttons supply the neutral spatial alternatives.
  const hasTerms = !!danishImageTerms[id] && (!assessment || revealed);
  const imageDescription = assessment && !revealed
    ? "Anatomisk illustration med bogstavmarkeringer. Vælg det område, spørgsmålet beskriver. Områdernes navne vises efter dit svar."
    : asset.alt;
  function picture(large = false) {
    // Measure the padded canvas, not the surrounding column. A contain image
    // inside a differently shaped frame would move the overlay off its anatomy.
    const available = Math.max(0, ((large ? dialogWidth : availableWidth) || 320) - canvasPadding * 2);
    const limit = large ? Math.min(540, Math.max(220, viewportHeight - 240)) : maxHeight;
    const width = Math.min(available, limit * asset.width / asset.height);
    const height = width * asset.height / asset.width;
    return <View testID={large ? "theory-art-frame-enlarged" : "theory-art-frame"} style={[s.picture, { width, height }]}>
      <Image source={asset.image} accessibilityLabel={imageDescription} resizeMode="contain" onError={() => setFailed(true)}
        style={[StyleSheet.absoluteFill, { width: "100%", height: "100%" }]} testID={"theory-art-" + id} />
      {regions.map((region, index) => {
        const chosen = assessment ? selected === region.id : active === region.id;
        const spoken = !assessment && narrationFocus?.includes(region.id);
        const isCorrect = revealed && correct === region.id;
        const isIncorrect = assessment && revealed && chosen && !isCorrect;
        return <Pressable key={region.id} accessibilityRole="button" disabled={assessment && revealed}
          accessibilityLabel={assessment ? "Område " + String.fromCharCode(65 + index) + ": " + region.description : region.label}
          accessibilityState={{ selected: chosen, disabled: assessment && revealed }}
          {...(Platform.OS === "web" ? { "aria-pressed": chosen } : {})}
          testID={(large ? "anatomy-enlarged-marker-" : "anatomy-marker-") + region.id}
          onPress={() => { if (assessment) { onSelect?.(region.id); if (large) setDialog(null); } else setActive(region.id); }}
          style={[s.markerTouch, { left: `${region.x}%`, top: `${region.y}%` }, spoken && { zIndex: 1 }, chosen && { zIndex: 2 }]}>
          <View pointerEvents="none" testID={spoken ? "anatomy-spoken-marker" : undefined} style={[s.keyline, spoken && s.spokenKeyline]}>
            <View style={[s.marker, chosen && s.chosen, spoken && s.spoken, isIncorrect && s.incorrect, isCorrect && s.correct]}>
              <Text style={s.markerText}>{String.fromCharCode(65 + index)}</Text>
            </View>
          </View>
        </Pressable>;
      })}
    </View>;
  }
  return <View style={s.wrap} onLayout={event => setAvailableWidth(event.nativeEvent.layout.width)}>
    {assessment && !revealed && <Text style={s.instruction}>Tryk på et bogstav i figuren eller nedenunder. Du kan ændre dit valg, før du tjekker svaret.</Text>}
    <View style={[s.canvas, asset.canvasColor ? { backgroundColor: asset.canvasColor } : undefined]}>{picture()}{failed && <Text accessibilityLiveRegion="polite" style={s.error}>Illustrationen kunne ikke indlæses. Åbn emnet online én gang for at hente den.</Text>}</View>
    <View style={s.tools}>
      <Text style={s.caption}>{caption ?? asset.title}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={hasTerms ? "Danske betegnelser" : "Forstør illustration"} accessibilityHint={hasTerms ? "Forstørrer illustrationen og viser oversættelser" : undefined} onPress={() => setDialog("image")} style={hasTerms ? s.termsLink : s.icon}>{hasTerms ? <Text style={s.termsText}>Danske betegnelser</Text> : <Feather name="maximize-2" size={17} color={C.accent.focus} />}</Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Illustrationens kilde og licens" onPress={() => setDialog("credit")} style={s.icon}><Feather name="info" size={17} color={C.text.secondary} /></Pressable>
    </View>
    {regions.length > 0 && <View style={s.labels}>{regions.map((region, index) => <Pressable key={region.id} accessibilityRole="button"
      testID={"anatomy-label-" + region.id}
      accessibilityLabel={assessment && !revealed ? "Vælg område " + String.fromCharCode(65 + index) + ": " + region.description : region.label}
      accessibilityState={{ selected: assessment ? selected === region.id : active === region.id, disabled: assessment && revealed }}
      {...(Platform.OS === "web" ? { "aria-pressed": assessment ? selected === region.id : active === region.id } : {})}
      disabled={assessment && revealed} onPress={() => assessment ? onSelect?.(region.id) : setActive(region.id)}
      style={[s.label, (assessment ? selected === region.id : active === region.id) && s.activeLabel, !assessment && narrationFocus?.includes(region.id) && s.activeLabel]}>
      <Text style={s.labelText}>{String.fromCharCode(65 + index)}{!assessment || revealed ? " · " + region.label : ""}</Text>
    </Pressable>)}</View>}
    {assessment && !revealed && <View style={s.selectionRow}>
      <Text testID="anatomy-selection" accessibilityLiveRegion="polite" style={s.selectionText}>{selectedLetter ? "Dit valg: område " + selectedLetter : "Intet område valgt"}</Text>
      {selectedLetter && onClear && <Pressable accessibilityRole="button" accessibilityLabel="Fjern valgt område" testID="anatomy-clear" onPress={onClear} style={s.clear}><Feather name="x" size={15} color={C.accent.focus} /><Text style={s.clearText}>Fjern valg</Text></Pressable>}
    </View>}
    {!assessment && detail && <Text style={s.detail} testID="illustration-detail">{detail.detail}</Text>}
    {assessment && revealed && correct && <Text style={s.detail}>{selectedRegion && selected !== correct ? "Du valgte " + selectedLetter + " · " + selectedRegion.label + ". " : ""}Korrekt: {asset.regions.find(region => region.id === correct)?.label}.</Text>}
    <Text style={s.credit}>{asset.attribution.creator} · {asset.attribution.license}</Text>
    <SetupDialog visible={dialog !== null} title={dialog === "image" ? asset.title : "Illustration og licens"} onClose={() => setDialog(null)} testID="theory-art-dialog" maxWidth={dialog === "image" ? 960 : 520}>
      {dialog === "image" ? <>{assessment && !revealed && <Text style={s.instruction}>Tryk på et bogstav for at vælge området og vende tilbage til spørgsmålet.</Text>}<View onLayout={event => setDialogWidth(event.nativeEvent.layout.width)} style={[s.canvas, asset.canvasColor ? { backgroundColor: asset.canvasColor } : undefined]}>{picture(true)}</View><Text style={s.detail}>{imageDescription}</Text>{(!assessment || revealed) && <><DanishImageTerms id={id} />{regions.map(region => <Text key={region.id} style={s.detail}>{region.label}: {region.detail}</Text>)}</>}</> : <>
        <Text style={s.detail}>{asset.attribution.title} · {asset.attribution.creator}</Text>
        <Text style={s.detail}>{asset.attribution.license}</Text><Text style={s.detail}>{asset.attribution.changes}</Text>
        <Pressable accessibilityRole="link" onPress={() => { setLinkError(false); void Linking.openURL(asset.attribution.sourceUrl).catch(() => setLinkError(true)); }} style={s.link}><Text style={s.linkText}>Original illustration ↗</Text></Pressable>
        <Pressable accessibilityRole="link" onPress={() => { setLinkError(false); void Linking.openURL(asset.attribution.licenseUrl).catch(() => setLinkError(true)); }} style={s.link}><Text style={s.linkText}>Læs licensen ↗</Text></Pressable>
        {linkError && <Text accessibilityLiveRegion="polite" style={s.detail}>Linket kunne ikke åbnes. Prøv igen, når der er forbindelse.</Text>}
      </>}
    </SetupDialog>
  </View>;
}
const s = StyleSheet.create({
  wrap: { gap: 3, minWidth: 0 }, canvas: { alignItems: "center", backgroundColor: "#E4E9E7", borderRadius: Radii.md, padding: canvasPadding },
  picture: { alignSelf: "center", position: "relative", maxWidth: "100%" },
  markerTouch: { position: "absolute", width: 44, height: 44, marginLeft: -22, marginTop: -22, alignItems: "center", justifyContent: "center" },
  marker: { width: 23, height: 23, borderRadius: 12, backgroundColor: "#102F38", borderWidth: 1.5, borderColor: "#F8F9FA", alignItems: "center", justifyContent: "center" },
  keyline: { backgroundColor: "#102631", borderRadius: 999, padding: 1 },
  spokenKeyline: { padding: 2 },
  spoken: { width: 26, height: 26, borderRadius: 13, backgroundColor: "#102631", borderColor: "#FFFFFF", borderWidth: 2 },
  chosen: { backgroundColor: "#075F66", borderColor: C.accent.focus, borderWidth: 2 }, correct: { backgroundColor: "#18694A", borderColor: "#A1F0C9" },
  incorrect: { backgroundColor: "#714E1E", borderColor: "#F8D398" },
  markerText: { color: "#FFFFFF", fontSize: 11, fontWeight: "700" }, tools: { flexDirection: "row", alignItems: "center", gap: 2 },
  caption: { flex: 1, minWidth: 0, color: "#ACBDC8", fontSize: 12, lineHeight: 17 }, icon: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  labels: { flexDirection: "row", flexWrap: "wrap", gap: 4 }, label: { paddingHorizontal: 9, minWidth: 44, minHeight: 44, justifyContent: "center", alignItems: "center", borderRadius: 7 },
  activeLabel: { backgroundColor: C.accent.selected }, labelText: { color: C.accent.focus, fontSize: 13, lineHeight: 18 },
  instruction: { color: "#A7BBC8", fontSize: 12, lineHeight: 18, marginBottom: 5 }, selectionRow: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: 8 }, selectionText: { flex: 1, color: "#C6D9E1", fontSize: 13, lineHeight: 19 }, clear: { minHeight: 44, paddingHorizontal: 8, flexDirection: "row", alignItems: "center", gap: 4 }, clearText: { color: C.accent.focus, fontSize: 13, lineHeight: 19 },
  detail: { color: "#BDCBD3", fontSize: 14, lineHeight: 21 }, credit: { color: "#A7B7C2", fontSize: 10, lineHeight: 14 },
  termsLink: { minHeight: 44, width: 82, justifyContent: "center", alignItems: "center", paddingHorizontal: 3 }, termsText: { color: C.accent.focus, fontSize: 12, textAlign: "center", lineHeight: 16 },
  error: { fontSize: 14, color: "#633E08", lineHeight: 20 }, link: { minHeight: 44, justifyContent: "center" }, linkText: { color: C.accent.focus, fontSize: 14 },
});
