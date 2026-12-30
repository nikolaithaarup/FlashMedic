import React, { useLayoutEffect, useMemo, useState } from "react";
import { Image, Linking, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions, type DimensionValue } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ColorTokens as C, Radii } from "../../../../constants/theme";
import { SetupDialog } from "../../../ui/primitives";
import { illustrations } from "./illustrations";
import { DanishImageTerms, danishImageTerms } from "./DanishImageTerms";
import { focusImage, imageBox, imageFrame, markerSize, maxZoom, panImage, placePins, wholeImage, type ImageView, type Point } from "./imageViewport";
import type { IllustrationId } from "./types";

type Props = {
  id: IllustrationId; focus?: readonly string[]; maxHeight?: number; assessment?: boolean;
  selected?: string; revealed?: boolean; correct?: string; onSelect?: (region: string) => void; onClear?: () => void;
  caption?: string; teachingStepId?: string; narrationFocus?: readonly string[]; compactDetails?:boolean;
  /** A preferred teaching magnification. We keep all indicated points in view. */
  initialZoom?: number;
};

const canvasPadding = 6;
const letter = (index: number) => String.fromCharCode(65 + index);
const pressedState = (chosen: boolean) => Platform.OS === "web" ? { "aria-pressed": chosen } : {};

function Tool({ icon, label, onPress, disabled, testID }: {
  icon: keyof typeof Feather.glyphMap; label: string; onPress: () => void; disabled?: boolean; testID?: string;
}) {
  return <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={label} disabled={disabled}
    accessibilityState={{ disabled }} onPress={onPress} style={[s.icon, disabled && s.disabled]}>
    <Feather name={icon} size={19} color={C.accent.focus} />
  </Pressable>;
}

type LayerProps = {
  box: ReturnType<typeof imageBox>; frame: ReturnType<typeof imageFrame>;
  regions: readonly { id: string; x: number; y: number; description: string; label?: string; number?: string; tipDiameter?: number }[];
  selected?: string; revealed?: boolean; correct?: string; onSelect?: (region: string) => void;
  /** Already projected learner tap to keep clear of the answer badge. */
  avoid?: readonly Point[];
  spokenRegions?: readonly string[]; showNames?: boolean; testIDPrefix?: string; tipPrefix?: string;
};

/** Leave the detail itself clear. The outline grows outwards so the ring
 * still has a useful opening on a small phone. */
export function FocusRing({ left, top, width, testID, innerID }: {
  left: DimensionValue; top: DimensionValue; width: DimensionValue; testID: string; innerID?: string;
}) {
  return <View pointerEvents="none" accessible={false} testID={testID}
    style={[s.focus, { left, top, width }]}>
    <View style={s.focusOuter}><View testID={innerID} style={s.focusGold} /></View>
  </View>;
}

/** A read-only layer lets a pin-placement exercise receive touches through it. */
export function MarkerLayer({ box, frame, regions, onSelect, selected, revealed, correct, spokenRegions, avoid,
  showNames = false, testIDPrefix = "anatomy-marker-", tipPrefix = "art-tip-" }: LayerProps) {
  const canAnswer = !revealed && !!onSelect;
  const { width, height, imageWidth } = box;
  const { left, top, width: w, height: h } = frame;
  const pins = useMemo(() => placePins({ width, height, imageWidth }, { left, top, width: w, height: h }, regions, avoid),
    [width, height, imageWidth, left, top, w, h, regions, avoid]);
  return <View style={StyleSheet.absoluteFill} pointerEvents={canAnswer ? "box-none" : "none"}>
    {pins.map(({ index, anchor, button, diameter: available }) => {
      const diameter = Math.min(available, Math.max(4, regions[index].tipDiameter ?? available));
      const key = regions[index].id;
      const dx = button.x - anchor.x, dy = button.y - anchor.y;
      const width = Math.hypot(dx, dy);
      const accent = spokenRegions?.includes(key) || selected === key;
      // The centre of the pin tip, not the letter badge, marks the source coordinate.
      return <View pointerEvents="none" style={StyleSheet.absoluteFill} key={key}>
        <View style={[s.line, { width, top: (anchor.y + button.y) / 2 - 2, left: (anchor.x + button.x - width) / 2,
          transform: [{ rotate: Math.atan2(dy, dx) + "rad" }] }, spokenRegions?.includes(key) ? s.lit : accent && s.inspecting]} />
        <View testID={tipPrefix + key}
          style={[s.tip, { width: diameter, height: diameter, left: anchor.x - diameter / 2, top: anchor.y - diameter / 2 },
            spokenRegions?.includes(key) ? s.lit : accent && s.inspecting]} />
      </View>;
    })}
    {pins.map(({ index, button }) => {
      const region = regions[index];
      const chosen = selected === region.id;
      const talking = spokenRegions?.includes(region.id);
      const right = revealed && correct === region.id;
      const wrong = revealed && chosen && !right;
      return <Pressable key={region.id} accessibilityRole="button" disabled={!canAnswer}
        accessibilityLabel={showNames && region.label ? region.label : "Område " + letter(index) + ": " + region.description}
        accessibilityValue={talking ? { text: "Fremhævet under oplæsning" } : undefined}
        accessibilityState={{ selected: chosen, disabled: !canAnswer }} {...pressedState(chosen)}
        testID={testIDPrefix + region.id}
        onPress={() => onSelect?.(region.id)}
        style={[s.markerTouch, { left: button.x - markerSize / 2, top: button.y - markerSize / 2 }]}>
        <View pointerEvents="none" testID={talking ? "anatomy-spoken-marker" : undefined}
          style={[s.keyline, (talking || chosen || right) && s.emphasis]}>
          <View style={[s.marker, chosen && s.chosen, talking && s.spoken, wrong && s.incorrect, right && s.correct]}>
            <Text maxFontSizeMultiplier={1.2} style={[s.markerText, talking && s.dark]}>{region.number ?? letter(index)}</Text>
          </View>
          {(wrong || right) && <View style={s.indicator}>
            <Feather name={wrong ? "x" : "check"} size={12} color="#FFFFFF" />
          </View>}
        </View>
      </Pressable>;
    })}
  </View>;
}

/** All crops and markers are reversible overlays on the original licensed image. */
export function Illustration({ id, focus, maxHeight = 280, assessment = false, selected, revealed, correct,
  onSelect, onClear, caption, teachingStepId, narrationFocus, initialZoom, compactDetails = false }: Props) {
  const asset = illustrations[id];
  const { height: viewportHeight } = useWindowDimensions();
  const [dialog, setDialog] = useState<"image" | "credit" | null>(null);
  const [active, setActive] = useState<string>();
  const [overview, setOverview] = useState(false);
  const [manualView, setInspect] = useState<ImageView>();
  const [hidePins, setHidePins] = useState(false);
  const [failed, setFailed] = useState(false);
  const [linkError, setLinkError] = useState(false);
  const [availableWidth, setAvailableWidth] = useState(0);
  const [dialogWidth, setDialogWidth] = useState(0);
  // Preserve the decoded image when two consecutive steps use the same source.
  useLayoutEffect(() => {
    setActive(undefined); setOverview(false); setDialog(null); setLinkError(false);
  }, [teachingStepId, id]);
  useLayoutEffect(() => { setFailed(false); }, [id]);
  const regions = useMemo(() => focus?.length
    ? focus.map(key => asset.regions.find(region => region.id === key)).filter(region => !!region)
    : asset.regions, [focus, asset]);
  const detail = regions.find(region => region.id === active);
  const selectedIndex = regions.findIndex(region => region.id === selected);
  const selectedRegion = regions[selectedIndex];
  const testing = assessment && !revealed;
  const hasTerms = !!danishImageTerms[id] && !testing;
  const imageDescription = testing
    ? "Anatomisk illustration med bogstavmarkeringer. Vælg det område, spørgsmålet beskriver. Områdernes navne vises efter dit svar."
    : asset.alt;
  const canAnswer = !assessment || !revealed;
  const isSelected = (key: string) => key === (assessment ? selected : active);
  const isSpoken = (key: string) => !assessment && !!narrationFocus?.includes(key);

  const box = imageBox(asset, (availableWidth || 320) - 2 * canvasPadding, maxHeight);
  const largeBox = imageBox(asset, (dialogWidth || availableWidth || 320) - 2 * canvasPadding,
    Math.min(540, Math.max(200, viewportHeight - 240)));
  const spoken = regions.filter(region => isSpoken(region.id));
  // Keep the narrated point in frame while the learner inspects a second one.
  const group = detail ? [detail, ...spoken.filter(point => point !== detail)] : spoken.length ? spoken : regions;
  const teachingView = assessment || (!teachingStepId && !initialZoom) ? wholeImage
    : focusImage(box, group, detail ? undefined : initialZoom ?? (focus?.length || spoken.length ? undefined : 1));
  const view = overview ? wholeImage : teachingView;
  // Open with as much context as possible without shrinking a detail that
  // was already magnified inline. Recalculate when the dialog is measured.
  const inspect = manualView ?? (assessment ? wholeImage : {
    center: view.center, zoom: Math.min(maxZoom, Math.max(1, box.imageWidth * view.zoom / largeBox.imageWidth)),
  });
  const openImage = () => {
    setHidePins(false);
    setInspect(undefined);
    setDialog("image");
  };
  function choose(key: string, large: boolean) {
    if (assessment) {
      onSelect?.(key);
      if (large) setDialog(null);
    } else {
      setActive(active === key ? undefined : key);
      setOverview(false);
      if (large) {
        const point = regions.find(r => r.id === key);
        if (point) setInspect({ zoom: Math.max(inspect.zoom, 1.8), center: point });
      }
    }
  }

  function picture(large = false) {
    const bounds = large ? largeBox : box;
    const frame = imageFrame(bounds, large ? inspect : view);
    return <View style={[s.canvas, asset.canvasColor ? { backgroundColor: asset.canvasColor } : undefined]}
      onLayout={large ? event => setDialogWidth(event.nativeEvent.layout.width) : undefined}>
      <View testID={large ? "art-viewport-enlarged" : "art-viewport"} style={[s.viewport, { height: bounds.height }]}>
        <View testID={large ? "theory-art-frame-enlarged" : "theory-art-frame"} style={[s.absolute, frame]}>
          <Image source={asset.image} accessibilityLabel={imageDescription} resizeMode="contain" onError={() => setFailed(true)}
            style={[StyleSheet.absoluteFill, { width: "100%", height: "100%" }]} testID={"theory-art-" + id} />
        </View>
        {id === "body-membrane" && !testing && !(large && hidePins) &&
          (isSpoken("bilayer") || isSelected("bilayer")) &&
          <View pointerEvents="none" style={[s.bracket, {
            left: frame.left + frame.width * .8, top: frame.top + frame.height * .33,
            height: frame.height * .59,
          }]}><View style={s.bracketLine} /></View>}
        {!(large && hidePins) && <MarkerLayer box={bounds} frame={frame} regions={regions}
          selected={assessment ? selected : active} correct={correct} revealed={assessment && revealed}
          spokenRegions={assessment ? undefined : narrationFocus} showNames={!testing}
          testIDPrefix={large ? "anatomy-enlarged-marker-" : "anatomy-marker-"}
          tipPrefix={large ? "art-tip-large-" : "art-tip-"} onSelect={key => choose(key, large)} />}
      </View>
      {failed && <Text accessibilityLiveRegion="polite" style={s.error}>Illustrationen kunne ikke indlæses. Åbn emnet online én gang for at hente den.</Text>}
    </View>;
  }

  function labels(large = false) {
    if (!regions.length) return null;
    return <View style={s.labels}>{regions.map((region, index) => {
      const chosen = isSelected(region.id);
      const talking = isSpoken(region.id);
      const focusLabel = talking || chosen || (assessment && revealed && region.id === correct);
      return <Pressable key={region.id} accessibilityRole="button"
        testID={(large ? "anatomy-large-label-" : "anatomy-label-") + region.id}
        accessibilityLabel={testing ? "Vælg område " + letter(index) + ": " + region.description : region.label}
        accessibilityState={{ selected: chosen, disabled: !canAnswer }} {...pressedState(chosen)}
        disabled={!canAnswer} onPress={() => choose(region.id, large)}
        style={[s.label, focusLabel && s.activeLabel, talking && s.spokenLabel]}>
        <Text style={[s.labelText, compactDetails&&s.steadyLabel, focusLabel && s.bold, talking && s.dark]}>
          {letter(index)}{!testing ? " · " + region.label : ""}
        </Text>
      </Pressable>;
    })}</View>;
  }

  function inspectionControls() {
    const zoomTo = (zoom: number) => setInspect(zoom <= 1 ? wholeImage : { ...inspect, zoom: Math.min(maxZoom, zoom) });
    const frame = imageFrame(largeBox, inspect);
    const moves = [
      ["arrow-left", "Flyt udsnittet til venstre", -.3, 0, frame.left >= 0],
      ["arrow-up", "Flyt udsnittet op", 0, -.3, frame.top >= 0],
      ["arrow-down", "Flyt udsnittet ned", 0, .3, frame.top + frame.height <= largeBox.height],
      ["arrow-right", "Flyt udsnittet til højre", .3, 0, frame.left + frame.width <= largeBox.width],
    ] as const;
    return <View>
      <View style={s.centered}>
        <Tool icon="zoom-out" label="Zoom ud" disabled={inspect.zoom <= 1} onPress={() => zoomTo(inspect.zoom / 1.5)} />
        <Pressable accessibilityRole="button" accessibilityLabel="Nulstil zoom og placering" style={s.reset}
          testID="art-zoom-reset" onPress={() => setInspect(wholeImage)}>
          <Text style={s.labelText} accessibilityLiveRegion="polite">{Math.round(inspect.zoom * 100)} %</Text>
          <Feather name="rotate-ccw" size={15} color={C.accent.focus} />
        </Pressable>
        <Tool icon="zoom-in" label="Zoom ind" disabled={inspect.zoom >= maxZoom} onPress={() => zoomTo(inspect.zoom * 1.5)} />
        {regions.length > 0 && <Tool icon={hidePins ? "eye" : "eye-off"} label={hidePins ? "Vis markeringer" : "Skjul markeringer"}
          onPress={() => setHidePins(!hidePins)} />}
      </View>
      {inspect.zoom > 1 && <View style={s.centered}>{moves.map(([icon, label, x, y, disabled]) =>
        <Tool key={icon} icon={icon} label={label} disabled={disabled}
          onPress={() => setInspect(panImage(largeBox, inspect, x, y))} />)}</View>}
    </View>;
  }

  return <View style={s.wrap} onLayout={event => setAvailableWidth(event.nativeEvent.layout.width)}>
    {testing && <Text style={s.instruction}>Vælg et bogstav i figuren eller nedenunder. Du kan ændre dit valg, før du tjekker svaret.</Text>}
    {picture()}
    <View style={[s.tools,compactDetails&&s.compactTools]}>
      {(!compactDetails||testing)&&<Text style={s.caption}>{testing ? "Vælg et område" : caption ?? asset.title}</Text>}
      {(teachingView.zoom > 1 || compactDetails) && <Pressable testID="art-toggle-overview" accessibilityRole="button" disabled={teachingView.zoom<=1}
        accessibilityLabel={overview ? "Vis udsnit" : "Vis hele illustrationen"} onPress={() => setOverview(!overview)} style={[s.icon,teachingView.zoom<=1&&s.disabled]}>
        <Text style={s.scale}>{overview ? "1×" : view.zoom.toFixed(1).replace(".", ",") + "×"}</Text>
      </Pressable>}
      <Pressable accessibilityRole="button" accessibilityLabel={hasTerms ? "Danske betegnelser" : "Forstør illustration"}
        accessibilityHint={hasTerms ? "Forstørrer illustrationen og viser oversættelser" : undefined}
        onPress={openImage} style={s.icon}>
        <Feather name="maximize-2" size={17} color={C.accent.focus} />
        {hasTerms && <Text style={s.termsText}>Dansk</Text>}
      </Pressable>
      {!testing && <Tool icon="info" label="Illustrationens kilde og licens" onPress={() => setDialog("credit")} />}
    </View>
    {labels()}
    {testing && <View style={s.selectionRow}>
      <Text testID="anatomy-selection" accessibilityLiveRegion="polite" style={s.selectionText}>{selectedRegion ? "Dit valg: område " + letter(selectedIndex) : "Intet område valgt"}</Text>
      {selectedRegion && onClear && <Pressable accessibilityRole="button" accessibilityLabel="Fjern valgt område" testID="anatomy-clear" onPress={onClear} style={s.clear}><Feather name="x" size={15} color={C.accent.focus} /><Text style={s.clearText}>Fjern valg</Text></Pressable>}
    </View>}
    {!assessment && detail && <Text style={s.detail} testID="illustration-detail">{detail.detail}</Text>}
    {assessment && revealed && correct && <Text style={s.detail}>{selectedRegion && selected !== correct ? "Du valgte " + letter(selectedIndex) + " · " + selectedRegion.label + ". " : ""}Korrekt: {asset.regions.find(region => region.id === correct)?.label}.</Text>}
    {!compactDetails&&<Text style={s.credit}>{asset.attribution.creator} · {asset.attribution.license}</Text>}
    <SetupDialog visible={dialog !== null} title={dialog === "image" ? testing ? "Vælg et område" : asset.title : "Illustration og licens"} onClose={() => setDialog(null)} testID="theory-art-dialog" maxWidth={dialog === "image" ? 960 : 520}>
      {dialog === "image" ? <>
        {testing && <Text style={s.instruction}>Vælg et bogstav for at vende tilbage til spørgsmålet.</Text>}
        {picture(true)}
        {inspectionControls()}
        {labels(true)}
        <Text style={s.detail}>{imageDescription}</Text>
        {compactDetails&&caption&&<Text style={s.detail}>{caption}</Text>}
        {!testing && <><DanishImageTerms id={id} />{regions.map(region => <Text key={region.id} style={s.detail}>{region.label}: {region.detail}</Text>)}</>}
      </> : <>
        {compactDetails&&caption&&<Text style={s.detail}>{caption}</Text>}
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
  wrap: { gap: 3, minWidth: 0 },
  canvas: { backgroundColor: "#E4E9E7", borderRadius: Radii.md, padding: canvasPadding },
  viewport: { position: "relative", overflow: "hidden", width: "100%" },
  absolute: { position: "absolute" },
  focus: { position: "absolute", aspectRatio: 1, borderWidth: 2, borderRadius: 999, borderColor: "#102631" },
  focusOuter: { position: "absolute", top: -7, bottom: -7, left: -7, right: -7, borderWidth: 2, borderRadius: 999, borderColor: "#102631" },
  focusGold: { ...StyleSheet.absoluteFillObject, borderWidth: 3, borderRadius: 999, borderColor: "#FFD260" },
  line: { position: "absolute", height: 4, backgroundColor: "#FFFFFF", borderColor: "#0D2532", borderWidth: 1.25 },
  bracket: { position: "absolute", width: 14, borderColor: "#0D2532", borderWidth: 5, borderLeftWidth: 0 },
  bracketLine: { ...StyleSheet.absoluteFillObject, top: -3.5, bottom: -3.5, right: -3.5, borderColor: "#FFD260", borderWidth: 2, borderLeftWidth: 0 },
  tip: { position: "absolute", borderWidth: 2, borderRadius: 8, backgroundColor: "#FFFFFF", borderColor: "#0D2532" },
  lit: { backgroundColor: "#FFD260" },
  inspecting: { backgroundColor: "#56FFF0" },
  markerTouch: { position: "absolute", width: markerSize, height: markerSize, alignItems: "center", justifyContent: "center" },
  marker: { width: 29, height: 29, borderRadius: 16, backgroundColor: "#102F38", borderWidth: 2, borderColor: "#FFFFFF", alignItems: "center", justifyContent: "center" },
  keyline: { backgroundColor: "#102631", borderRadius: 999, padding: 1.5 },
  emphasis: { padding: 3 },
  indicator: { position: "absolute", top: -3, right: -3, width: 17, height: 17, borderRadius: 9, backgroundColor: "#102631", alignItems: "center", justifyContent: "center" },
  spoken: { backgroundColor: "#FFD260", borderColor: "#FFFFFF", width: 34, height: 34, borderRadius: 18 },
  chosen: { backgroundColor: "#00524F", borderColor: "#56FFF0" },
  correct: { backgroundColor: "#18694A", borderColor: "#A1F0C9" },
  incorrect: { backgroundColor: "#714E1E", borderColor: "#F8D398" },
  markerText: { color: "#FFFFFF", fontSize: 15, fontWeight: "700" },
  dark: { color: "#102631" }, bold: { color: "#FFFFFF", fontWeight: "600" },
  tools: { flexDirection: "row", alignItems: "center" }, compactTools:{justifyContent:"flex-end"}, steadyLabel:{fontWeight:"600"},
  centered: { flexDirection: "row", alignItems: "center", justifyContent: "center", flexWrap: "wrap" },
  caption: { flex: 1, minWidth: 0, color: "#ACBDC8", fontSize: 12, lineHeight: 17 },
  icon: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  disabled: { opacity: .35 },
  reset: { minHeight: 44, minWidth: 82, flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 5 },
  scale: { fontSize: 13, fontWeight: "600", color: C.accent.focus },
  labels: { flexDirection: "row", flexWrap: "wrap", gap: 4 },
  label: { paddingHorizontal: 6, minWidth: 44, minHeight: 44, maxWidth: "100%", justifyContent: "center", alignItems: "center", borderRadius: 7, borderWidth: 1.5, borderColor: "transparent" },
  activeLabel: { backgroundColor: C.accent.selected, borderColor: C.accent.focus },
  spokenLabel: { backgroundColor: "#FFD260", borderColor: "#FFFFFF" },
  labelText: { color: C.accent.focus, fontSize: 13, lineHeight: 18 },
  instruction: { color: "#A7BBC8", fontSize: 12, lineHeight: 18, marginBottom: 5 },
  selectionRow: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: 8 },
  selectionText: { flex: 1, color: "#C6D9E1", fontSize: 13, lineHeight: 19 },
  clear: { minHeight: 44, paddingHorizontal: 8, flexDirection: "row", alignItems: "center", gap: 4 },
  clearText: { color: C.accent.focus, fontSize: 13, lineHeight: 19 },
  detail: { color: "#BDCBD3", fontSize: 14, lineHeight: 21 },
  credit: { color: "#A7B7C2", fontSize: 10, lineHeight: 14 },
  termsText: { color: C.accent.focus, fontSize: 11 },
  error: { fontSize: 14, color: "#633E08", lineHeight: 20 },
  link: { minHeight: 44, justifyContent: "center" }, linkText: { color: C.accent.focus, fontSize: 14 },
});
