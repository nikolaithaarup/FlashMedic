import React, { useEffect, useRef, useState } from "react";
import { Linking, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ColorTokens as C } from "../../../../constants/theme";
import { Screen, SetupDialog, ToolPageHeader } from "../../../ui/primitives";
import { useReducedMotionPreference } from "../../../ui/motion";
import { createNarrationController } from "./controller";
import { ConductionDiagram } from "./ConductionDiagram";
import NarrationSeek from "./NarrationSeek";
import { activationTime, diagramAt, ownerMap, previewMode, RECORDING_SHA256, speaking, heartNarrationSource, heartNarrationSources, heartNarrationStages, NARRATION_AUDIO_LABEL, NARRATION_SCRIPT_VERSION } from "./content";
import type { HeartStageId, NarrationController, NarrationSourceResolver, NarrationState } from "./types";

type Props = { onBack: () => void; resolveSource?: NarrationSourceResolver };
type Target = "sinus" | "av" | "purkinje";
const first = heartNarrationStages[0];
const initialState: NarrationState = { mode: "silent", status: "idle", stage: first.id, caption: first.transcript, currentTime: 0, duration: 0, playbackRate: 1 };
const time = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

/** A self-contained, transient pilot: no course progress or assessment writes. */
export function NarratedHeartPilot({ onBack, resolveSource: supplied }: Props) {
  const localFile = Platform.OS === "web" && previewMode === "file" && !supplied && !heartNarrationSource;
  const [picked, setPicked] = useState<NarrationSourceResolver>();
  const [fileError, setFileError] = useState(false);
  const objectUrl = useRef<string | null>(null);
  const selection = useRef(0);
  const selectedStep = useRef<HeartStageId>("overview");
  const resolveSource = supplied ?? picked ?? heartNarrationSource;
  const ownerAudio = !supplied && Boolean(resolveSource);
  useEffect(() => () => {
    selection.current++;
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    objectUrl.current = null;
  }, []);
  const selectRecording = async (file?: File) => {
    if (!file) return;
    const attempt = ++selection.current;
    try {
      if (file.size !== 1060909) throw new Error();
      const bytes = await file.arrayBuffer();
      const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
      if (Array.from(hash, byte => byte.toString(16).padStart(2, "0")).join("") !== RECORDING_SHA256) throw new Error();
      if (attempt !== selection.current) return;
      const url = URL.createObjectURL(new Blob([bytes], { type: "audio/mpeg" }));
      objectUrl.current = url;
      setFileError(false);
      setPicked(() => async () => ({ url, cueMap: ownerMap }));
    } catch {
      if (attempt === selection.current) setFileError(true);
    }
  };
  const { width, height } = useWindowDimensions();
  const reducedMotion = useReducedMotionPreference();
  const controller = useRef<NarrationController | null>(null);
  const [state, setState] = useState(initialState);
  const [captions, setCaptions] = useState(false);
  const [dialog, setDialog] = useState<"transcript" | "steps" | null>(null);
  const [checking, setChecking] = useState(false);
  const [selected, setSelected] = useState<Target>();
  const [linkError, setLinkError] = useState(false);
  const hasAudio = Platform.OS === "web" && Boolean(resolveSource);
  const wide = width >= 980;
  const compact = height < 600 || (!wide && height < 760);
  const index = Math.max(0, heartNarrationStages.findIndex(item => item.id === state.stage));
  const stage = heartNarrationStages[index];
  const synced = ownerAudio && state.mode === "audio" && state.duration > 0;
  const focus = synced ? diagramAt(state.currentTime) : state.stage;
  const electrical = synced && focus === "purkinje" && state.currentTime >= activationTime;

  useEffect(() => {
    const active = createNarrationController({ stages: heartNarrationStages, scriptVersion: NARRATION_SCRIPT_VERSION, resolveSource });
    if (picked) active.goToStage(selectedStep.current);
    controller.current = active;
    setState(active.getSnapshot());
    const unsubscribe = active.subscribe(() => {
      selectedStep.current = active.getSnapshot().stage;
      setState(active.getSnapshot());
    });
    return () => { unsubscribe(); active.dispose(); if (controller.current === active) controller.current = null; };
  }, [resolveSource, picked]);

  const goTo = (id: HeartStageId) => {
    setChecking(false); setSelected(undefined);
    controller.current?.goToStage(id);
  };
  const replay = () => {
    setChecking(false); setSelected(undefined);
    if (state.mode === "audio") void controller.current?.replay();
    else controller.current?.goToStage(first.id);
  };
  const openCheck = () => {
    controller.current?.pause();
    setChecking(true); setSelected(undefined);
  };
  const next = () => index === heartNarrationStages.length - 1 ? openCheck() : goTo(heartNarrationStages[index + 1].id);
  const audioAction = () => state.status === "playing" || state.status === "loading" ? controller.current?.pause() : void controller.current?.play();
  const playLabel = state.status === "playing" ? "Pause" : state.status === "error" ? "Prøv lyden igen" : state.status === "loading" ? "Stop indlæsning" : state.status === "ended" ? "Afspil igen" : "Afspil";
  const button = (label: string, icon: React.ComponentProps<typeof Feather>["name"], onPress: () => void, options: { disabled?: boolean; primary?: boolean; testID?: string; iconOnly?: boolean } = {}) =>
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: options.disabled }} disabled={options.disabled}
      testID={options.testID} onPress={onPress} style={({ pressed }) => [s.button, options.primary && s.primary, options.iconOnly && s.iconButton, options.disabled && s.disabled, pressed && s.pressed]}>
      <Feather name={icon} size={19} color={options.primary ? "#062F31" : C.accent.focus} />
      {!options.iconOnly && <Text style={[s.buttonText, options.primary && s.primaryText]}>{label}</Text>}
    </Pressable>;

  const footer = <View testID="narration-controls" style={s.footer}>
    {checking ? <View style={s.actions}>
      {button("Se AV-knuden igen", "corner-up-left", () => { controller.current?.useSilentMode(); goTo("av"); }, { testID: "narration-review-av" })}
      {button(selected ? "Prøv igen" : "Gennemgå igen", "rotate-ccw", selected ? () => setSelected(undefined) : replay, { primary: true, testID: "narration-retry" })}
    </View> : <>
      {state.mode === "audio" && state.duration > 0 && <View testID="narration-timeline" style={s.timeline}>
        <Text style={s.time}>{time(state.currentTime)}</Text>
        <View style={s.grow}><NarrationSeek currentTime={state.currentTime} duration={state.duration} onSeek={value => controller.current?.seek(value)} disabled={state.status === "loading"} /></View>
        <Text style={s.time}>{time(state.duration)}</Text>
      </View>}
      <View style={s.actions}>
        {button("Forrige trin", "chevron-left", () => goTo(heartNarrationStages[index - 1].id), { disabled: index === 0, iconOnly: true, testID: "narration-previous" })}
        {state.mode === "audio" ? <>
          {button(playLabel, state.status === "playing" || state.status === "loading" ? "pause" : "play", state.status === "ended" ? replay : audioAction, { primary: true, testID: "narration-play" })}
          {button(index === heartNarrationStages.length - 1 ? "Prøv selv" : "Næste trin", index === heartNarrationStages.length - 1 ? "check-circle" : "chevron-right", next, { iconOnly: index !== heartNarrationStages.length - 1, testID: "narration-next" })}
        </> : button(index === heartNarrationStages.length - 1 ? "Prøv selv" : "Næste trin", index === heartNarrationStages.length - 1 ? "check-circle" : "arrow-right", next, { primary: true, testID: "narration-next" })}
        {button("Start forfra", "rotate-ccw", replay, { iconOnly: true, testID: "narration-replay" })}
      </View>
    </>}
  </View>;

  return <Screen testID="narrated-heart-pilot" width="wide" backgroundVariant="quiet" footer={footer} footerPlacement="bottom" focusNavigation
    contentContainerStyle={s.screen} scrollViewProps={{ testID: "narration-scroll" }}>
    <ToolPageHeader compact title="Fra impuls til hjerteslag" onBack={onBack} backLabel="Til hjertets emner" action={
      <Pressable accessibilityRole="button" accessibilityLabel={`Vælg trin i fortællingen. ${checking ? "Prøv selv" : `Trin ${index + 1} af ${heartNarrationStages.length}: ${stage.title}`}`} onPress={() => setDialog("steps")} style={s.stepButton} testID="narration-step-menu">
        <Text style={s.meta}>{checking ? "Tjek" : `${index + 1}/${heartNarrationStages.length}`}</Text><Feather name="chevron-down" size={15} color={C.accent.focus} />
      </Pressable>} />
    <View style={[s.teaching, wide && s.teachingWide]}>
      <View style={[s.visual, wide && s.visualWide]}>
        <View style={{ width: "100%", maxWidth: wide ? 500 : compact ? 248 : 360, alignSelf: "center" }}>
          <ConductionDiagram stage={checking ? "overview" : focus} ventricularActivation={!checking && electrical} reducedMotion={reducedMotion} compact={compact} interactive={checking} selected={selected} onSelect={setSelected} />
        </View>
        {!checking && <Text style={s.figureNote}>Fremhævninger – ikke i virkelig tid.</Text>}
      </View>
      <View style={[s.copy, wide && s.copyWide]}>
        {checking ? <>
          <Text accessibilityRole="header" style={s.question}>Hvor bremses impulsledningen kort?</Text>
          <Text style={s.body}>Tryk på et markeret sted i figuren.</Text>
          <View testID="narration-feedback" accessibilityLiveRegion="polite" style={[s.feedback, compact && s.feedbackCompact]}>
            {selected === "av" ? <Text style={s.body}><Text style={s.feedbackLead}>Rigtigt. </Text>AV-knuden forsinker impulsen, så forkamrene kan afslutte deres sammentrækning, før hjertekamrene aktiveres.</Text>
              : selected ? <Text style={s.body}><Text style={s.feedbackLead}>Ikke helt. </Text>{selected === "sinus" ? "Sinusknuden starter impulsen. " : "Purkinjefibrene leder impulsen hurtigt videre. "}Forsinkelsen sker i AV-knuden før His’ bundt.</Text>
                : <Text style={s.muted}>Du får en forklaring med det samme. Du kan vælge om.</Text>}
          </View>
          <Text style={s.muted}>Tjekket påvirker ikke din fremgang.</Text>
        </> : <>
          <Text testID="narration-takeaway" accessibilityLiveRegion={state.mode === "silent" ? "polite" : "none"} style={s.takeaway}>{stage.takeaway}</Text>
          <View testID="narration-caption-slot" style={[s.captionSlot, !wide && s.phoneCaptionSlot]}>
            {captions && state.mode === "audio" && state.duration > 0 ? <Text testID="narration-caption" style={s.caption}>{synced && !speaking(state.currentTime) ? "" : state.caption}</Text>
              : <Text testID={captions ? "narration-caption" : undefined} style={s.captionHint}>{state.status === "loading" ? "Henter lyd…" : captions ? "Undertekster følger lyden. Hele manuskriptet kan åbnes nedenfor." : state.mode === "silent" ? "Følg figuren i dit eget tempo." : "Lyt og følg figuren."}</Text>}
          </View>
        </>}
        <View style={s.tools}>
          {!checking && <Pressable accessibilityRole="checkbox" accessibilityLabel="Vis undertekster" accessibilityState={{ checked: captions }} aria-checked={captions} onPress={() => setCaptions(value => !value)} style={s.tool} testID="narration-captions-toggle">
            <Feather name={captions ? "check-square" : "square"} size={17} color={C.accent.focus} /><Text style={s.toolText}>Vis undertekster</Text>
          </Pressable>}
          <Pressable accessibilityRole="button" accessibilityLabel="Åbn manuskript og kilder" onPress={() => setDialog("transcript")} style={s.tool} testID="narration-transcript-toggle">
            <Feather name="file-text" size={17} color={C.accent.focus} /><Text style={s.toolText}>Manuskript</Text>
          </Pressable>
        </View>
        {!checking && <View style={s.audioOptions}>
          {localFile && !picked ? <View style={{ maxWidth: "100%", gap: 4 }}>
            <Text style={s.muted}>Vælg Nikolais MP3. Filen bliver på din enhed.</Text>
            <input aria-label="Vælg Nikolais MP3" type="file" accept=".mp3,audio/mpeg" style={{ maxWidth: "100%", color: "#E6F4F4", minHeight: 44 }}
              onChange={event => { void selectRecording(event.currentTarget.files?.[0]); event.currentTarget.value = ""; }} />
            {fileError && <Text accessibilityRole="alert" style={s.body}>Filen passer ikke til denne optagelse. Vælg den originale MP3.</Text>}
          </View> : hasAudio ? state.mode === "silent" ? button("Afspil med lyd", "headphones", () => { void controller.current?.play(); }, { testID: "narration-enable-audio" }) : <>
            {button("Uden lyd", "volume-x", () => controller.current?.useSilentMode(), { testID: "narration-silent" })}
            <Pressable accessibilityRole="button" accessibilityLabel={`Afspilningshastighed ${state.playbackRate.toLocaleString("da-DK")}. Tryk for at ændre`} testID="narration-speed"
              onPress={() => { const rates = [.75, 1, 1.25, 1.5]; controller.current?.setPlaybackRate(rates[(rates.indexOf(state.playbackRate) + 1) % rates.length]); }} style={s.button}>
              <Text style={s.buttonText}>{state.playbackRate.toLocaleString("da-DK")}×</Text>
            </Pressable>
          </> : <Text testID="narration-audio-pending" style={s.muted}>Uden lyd · Brug pilene til at skifte trin.</Text>}
        </View>}
        {state.error && !checking && <View accessibilityLiveRegion="polite" testID="narration-audio-error" style={s.error}>
          <Text style={s.body}>{state.error}</Text>
          <View style={s.tools}>{hasAudio && button("Prøv lyden igen", "refresh-cw", () => { void controller.current?.play(); })}{button("Fortsæt uden lyd", "volume-x", () => controller.current?.useSilentMode())}</View>
        </View>}
      </View>
    </View>
    <SetupDialog visible={dialog === "transcript"} title="Manuskript og kilder" onClose={() => setDialog(null)} testID="narration-transcript">
      <Text style={s.muted}>{hasAudio ? NARRATION_AUDIO_LABEL : "Lyd er ikke tilgængelig i denne visning."}</Text>
      {ownerAudio && <Text style={s.muted}>Ved 0:28 er endelsen i “sammentrækningen” usikker.</Text>}
      {heartNarrationStages.map(item => <View key={item.id} style={s.transcriptSection}><Text style={s.transcriptTitle}>{item.title}</Text><Text selectable style={s.body}>{item.transcript}</Text></View>)}
      <Text style={s.transcriptTitle}>Kilder og figur</Text>
      <Text style={s.body}>Hjerteillustrationer: Servier Medical Art (CC BY 4.0), med fremhævninger i FlashMedic. Ingen fysiologisk tidsmålestok. Fagligt grundlag: NHLBI og OpenStax.</Text>
      {heartNarrationSources.map(source => <Pressable key={source.url} accessibilityRole="link" onPress={() => { setLinkError(false); void Linking.openURL(source.url).catch(() => setLinkError(true)); }} style={s.sourceLink}><Text style={s.buttonText}>{source.title}</Text><Feather name="external-link" size={15} color={C.accent.focus} /></Pressable>)}
      {linkError && <Text accessibilityLiveRegion="polite" style={s.body}>Kilden kunne ikke åbnes. Prøv igen, når du er online.</Text>}
      <Text style={s.muted}>Udviklingspilot. Faglig og pædagogisk vurdering med undervisere og elever mangler.</Text>
    </SetupDialog>
    <SetupDialog visible={dialog === "steps"} title="Vælg et trin" onClose={() => setDialog(null)} testID="narration-steps">
      {heartNarrationStages.map((item, position) => <Pressable key={item.id} accessibilityRole="button" accessibilityState={{ selected: !checking && item.id === state.stage }} aria-pressed={!checking && item.id === state.stage} onPress={() => { goTo(item.id); setDialog(null); }} style={s.outlineStep}>
        <Text style={s.meta}>{position + 1}</Text><Text style={s.buttonText}>{item.title}</Text>{!checking && item.id === state.stage && <Feather name="check" size={18} color={C.accent.focus} />}
      </Pressable>)}
      {button("Prøv selv", "check-circle", () => { openCheck(); setDialog(null); })}
    </SetupDialog>
  </Screen>;
}

const s = StyleSheet.create({
  screen: { paddingTop: 8, paddingBottom: 8 }, grow: { flex: 1, minWidth: 0 },
  stepButton: { minHeight: 44, minWidth: 44, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 3 },
  meta: { color: C.accent.focus, fontSize: 12, lineHeight: 18, fontWeight: "600" },
  teaching: { gap: 8 }, teachingWide: { flexDirection: "row", alignItems: "center", gap: 48, paddingVertical: 20 }, visual: { minWidth: 0, alignItems: "center", gap: 3 }, visualWide: { flex: 1.1 },
  figureNote: { fontSize: 11, lineHeight: 16, color: "#9AB1BD", textAlign: "center" }, copy: { minWidth: 0 }, copyWide: { flex: 1, maxWidth: 500 },
  takeaway: { color: "#DCF5EF", fontSize: 19, lineHeight: 26, fontWeight: "500", minHeight: 52 },
  captionSlot: { minHeight: 72, justifyContent: "center", paddingVertical: 5 }, phoneCaptionSlot: { minHeight: 72 }, caption: { color: "#D3DFE4", fontSize: 14, lineHeight: 20 }, captionHint: { color: "#839EAC", fontSize: 13, lineHeight: 20 },
  tools: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", columnGap: 16 }, tool: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: 7 }, toolText: { color: C.accent.focus, fontSize: 13, lineHeight: 20 },
  audioOptions: { minHeight: 28, flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 8 }, muted: { color: "#9AB1BD", fontSize: 12, lineHeight: 18 },
  footer: { paddingVertical: 8, borderTopWidth: 1, borderColor: C.border.divider }, actions: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  button: { minHeight: 44, minWidth: 44, flexShrink: 1, paddingHorizontal: 10, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7, borderRadius: 12 }, iconButton: { width: 44, paddingHorizontal: 0 },
  primary: { backgroundColor: "#68E1CC", flexGrow: 1 }, buttonText: { color: C.accent.focus, fontSize: 14, lineHeight: 20, fontWeight: "500", flexShrink: 1 }, primaryText: { color: "#062F31", fontWeight: "600" }, disabled: { opacity: .3 }, pressed: { opacity: .75 },
  timeline: { flexDirection: "row", alignItems: "center", gap: 10 }, time: { color: "#B1C6D0", fontSize: 12, lineHeight: 18, fontVariant: ["tabular-nums"] },
  question: { fontSize: 21, lineHeight: 28, fontWeight: "600", color: "#DCF5EF" }, body: { fontSize: 15, lineHeight: 23, color: "#C2D3DC" }, feedback: { paddingVertical: 12, minHeight: 118 }, feedbackCompact: { paddingVertical: 4, minHeight: 84 }, feedbackLead: { color: "#DDF5EF", fontWeight: "600" },
  error: { borderLeftWidth: 2, borderColor: "#D7B97A", paddingLeft: 10, marginTop: 8 }, transcriptSection: { gap: 6, paddingBottom: 10 }, transcriptTitle: { color: "#DDF5EF", fontSize: 16, lineHeight: 24, fontWeight: "600" },
  sourceLink: { minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }, outlineStep: { minHeight: 48, flexDirection: "row", alignItems: "center", gap: 12, borderBottomWidth: 1, borderColor: C.border.divider },
});
