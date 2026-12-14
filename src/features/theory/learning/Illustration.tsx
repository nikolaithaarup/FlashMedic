import React, { useState } from "react";
import { Image, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ColorTokens as C, Radii } from "../../../../constants/theme";
import { SetupDialog } from "../../../ui/primitives";
import { illustrations } from "./illustrations";
import type { IllustrationId } from "./types";

type Props = { id: IllustrationId; focus?: readonly string[]; maxHeight?: number; assessment?: boolean;
  selected?: string; revealed?: boolean; correct?: string; onSelect?: (region: string) => void; caption?: string };

/** Uses the original licensed image. Markers are a reversible UI overlay, never painted into its anatomy. */
export function Illustration({ id, focus, maxHeight = 280, assessment = false, selected, revealed, correct, onSelect, caption }: Props) {
  const asset = illustrations[id];
  const [dialog, setDialog] = useState<"image" | "credit" | null>(null);
  const [active, setActive] = useState<string | undefined>();
  const [failed, setFailed] = useState(false);
  const [linkError, setLinkError] = useState(false);
  const [availableWidth, setAvailableWidth] = useState(0);
  const regions = focus?.length ? focus.map(key => asset.regions.find(region => region.id === key)).filter(region => !!region) : asset.regions;
  const detail = regions.find(region => region.id === active);
  const imageWidth = Math.min(availableWidth || 320, maxHeight * asset.width / asset.height);
  const imageHeight = imageWidth * asset.height / asset.width;
  function picture(large = false) {
    const height = large ? Math.min(540, Math.max(320, maxHeight * 1.8)) : imageHeight;
    const width = large ? undefined : imageWidth;
    return <View style={[s.picture, large ? { width: "100%", aspectRatio: asset.width / asset.height } : { width, height }]}>
      <Image source={asset.image} accessibilityLabel={asset.alt} resizeMode="contain" onError={() => setFailed(true)}
        style={[StyleSheet.absoluteFill, { width: "100%", height: "100%" }]} testID={"theory-art-" + id} />
      {regions.map((region, index) => {
        const chosen = assessment ? selected === region.id : active === region.id;
        const isCorrect = revealed && correct === region.id;
        return <Pressable key={region.id} accessibilityRole="button" disabled={assessment && revealed}
          accessibilityLabel={assessment ? "Område " + String.fromCharCode(65 + index) + ": " + region.description : region.label}
          accessibilityState={{ selected: chosen, disabled: assessment && revealed }}
          testID={(large ? "anatomy-enlarged-marker-" : "anatomy-marker-") + region.id}
          onPress={() => { if (assessment) { onSelect?.(region.id); if (large) setDialog(null); } else setActive(region.id); }}
          style={[s.markerTouch, { left: `${region.x}%`, top: `${region.y}%` }, chosen && { zIndex: 2 }]}>
          <View style={[s.marker, chosen && s.chosen, isCorrect && s.correct]}><Text style={s.markerText}>{String.fromCharCode(65 + index)}</Text></View>
        </Pressable>;
      })}
    </View>;
  }
  return <View style={s.wrap} onLayout={event => setAvailableWidth(event.nativeEvent.layout.width)}>
    <View style={s.canvas}>{picture()}{failed && <Text accessibilityLiveRegion="polite" style={s.error}>Illustrationen kunne ikke indlæses. Åbn emnet online én gang for at hente den.</Text>}</View>
    <View style={s.tools}>
      <Text style={s.caption}>{caption ?? asset.title}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel="Forstør illustration" onPress={() => setDialog("image")} style={s.icon}><Feather name="maximize-2" size={17} color={C.accent.focus} /></Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Illustrationens kilde og licens" onPress={() => setDialog("credit")} style={s.icon}><Feather name="info" size={17} color={C.text.secondary} /></Pressable>
    </View>
    {regions.length > 0 && <View style={s.labels}>{regions.map((region, index) => <Pressable key={region.id} accessibilityRole="button"
      accessibilityLabel={assessment && !revealed ? "Vælg område " + String.fromCharCode(65 + index) + ": " + region.description : region.label}
      accessibilityState={{ selected: assessment ? selected === region.id : active === region.id, disabled: assessment && revealed }}
      disabled={assessment && revealed} onPress={() => assessment ? onSelect?.(region.id) : setActive(region.id)}
      style={[s.label, (assessment ? selected === region.id : active === region.id) && s.activeLabel]}>
      <Text style={s.labelText}>{String.fromCharCode(65 + index)}{!assessment || revealed ? " · " + region.label : ""}</Text>
    </Pressable>)}</View>}
    {!assessment && detail && <Text style={s.detail} testID="illustration-detail">{detail.detail}</Text>}
    {assessment && revealed && correct && <Text style={s.detail}>Korrekt: {asset.regions.find(region => region.id === correct)?.label}.</Text>}
    <Text style={s.credit}>{asset.attribution.creator} · {asset.attribution.license}</Text>
    <SetupDialog visible={dialog !== null} title={dialog === "image" ? asset.title : "Illustration og licens"} onClose={() => setDialog(null)} testID="theory-art-dialog">
      {dialog === "image" ? <>{picture(true)}<Text style={s.detail}>{asset.alt}</Text>{(!assessment || revealed) && regions.map(region => <Text key={region.id} style={s.detail}>{region.label}: {region.detail}</Text>)}</> : <>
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
  wrap: { gap: 3, minWidth: 0 }, canvas: { alignItems: "center", backgroundColor: "#E4E9E7", borderRadius: Radii.md, padding: 8 },
  picture: { alignSelf: "center", position: "relative", maxWidth: "100%" },
  markerTouch: { position: "absolute", width: 44, height: 44, marginLeft: -22, marginTop: -22, alignItems: "center", justifyContent: "center" },
  marker: { width: 23, height: 23, borderRadius: 12, backgroundColor: "#102F38", borderWidth: 1.5, borderColor: "#F8F9FA", alignItems: "center", justifyContent: "center" },
  chosen: { backgroundColor: "#075F66", borderColor: C.accent.focus, borderWidth: 2 }, correct: { backgroundColor: "#18694A", borderColor: "#A1F0C9" },
  markerText: { color: "#FFFFFF", fontSize: 11, fontWeight: "700" }, tools: { flexDirection: "row", alignItems: "center", gap: 2 },
  caption: { flex: 1, minWidth: 0, color: "#ACBDC8", fontSize: 12, lineHeight: 17 }, icon: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  labels: { flexDirection: "row", flexWrap: "wrap", gap: 4 }, label: { paddingHorizontal: 9, minHeight: 38, justifyContent: "center", borderRadius: 7 },
  activeLabel: { backgroundColor: C.accent.selected }, labelText: { color: C.accent.focus, fontSize: 13, lineHeight: 18 },
  detail: { color: "#BDCBD3", fontSize: 14, lineHeight: 21 }, credit: { color: "#A7B7C2", fontSize: 10, lineHeight: 14 },
  error: { fontSize: 14, color: "#633E08", lineHeight: 20 }, link: { minHeight: 44, justifyContent: "center" }, linkText: { color: C.accent.focus, fontSize: 14 },
});
