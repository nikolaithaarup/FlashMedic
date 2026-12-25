import React, { useState } from "react";
import { Linking, Pressable, Text, View, useWindowDimensions } from "react-native";
import { Accordion, Chip, Screen, ToolPageHeader } from "../../ui/primitives";
import { type Finding, findingIds, findings, type Organ } from "./findings";
import { clips, type Clip, examples, modeLabels, provenance } from "./clips";
import { Examples, volumeTip } from "./SoundPlayer";
import { s } from "./styles";

const sourceTitles: Record<string, string> = {
  jwyy9np4gv: "Lungelyde fra voksne · Mendeley Data, v3",
  jfbdvjw6sf: "Hjertelyde fra voksne · Mendeley Data, v1",
  "8972jxbpmp": "HLS-CMDS · Træningsdukke, v2",
  SPRSound: "SPRSound · Børn, BioCAS 2022",
};
const locations: Record<string, string> = {
  RUSB: "Øverst ved højre sternalrand", LUSB: "Øverst ved venstre sternalrand", LLSB: "Nederst ved venstre sternalrand", Apex: "Apex",
  RUA: "Øverst til højre fortil", LUA: "Øverst til venstre fortil", RMA: "Midt på højre side fortil",
  LMA: "Midt på venstre side fortil", RLA: "Nederst til højre fortil", LLA: "Nederst til venstre fortil",
};
const sourceTitle = (clip: Clip) => Object.entries(sourceTitles).find(([key]) => clip.source.includes(key))?.[1] ?? clip.source;

export function Caveat({ finding }: { finding: string }) {
  const caution: Record<string, string> = {
    reduced: "Kun teori. Et tavst klip kan forveksles med en afspilningsfejl.",
    stridor: "Kilden angiver stridor hos et barn. Lyden er optaget på ryggen. Fasen er ukendt. Kun til demonstration.",
    rub: "Gnidningslyden er diskret i simulationen. Kun til demonstration.",
    diastolic: "Kilden angiver en sen diastolisk mislyd. Den kan være svær at skelne fra S1. Kun til demonstration.",
    mixed: "I dette klip høres piben og fin knitren i forskellige dele af optagelsen.",
  };
  return caution[finding] ? <Text style={[s.detail, s.warning]}>{caution[finding]}</Text> : null;
}

function Link({ title, url }: { title: string; url: string }) {
  return <Pressable accessibilityRole="link" style={s.target} onPress={() => void Linking.openURL(url)}>
    <Text style={s.link}>{title} ↗</Text>
  </Pressable>;
}

export function Credits({ onBack }: { onBack: () => void }) {
  return <Screen backgroundVariant="quiet" contentContainerStyle={s.page}>
    <ToolPageHeader compact title="Lyd og kilder" onBack={onBack} />
    <Text style={s.body}>Klip fra fire datasæt. Hvert uddrag er beskåret og justeret med fast forstærkning, omsamplet og kodet som MP3 i mono. Ingen støjreduktion. Lydstyrken kan ikke sammenlignes på tværs af klip.</Text>
    <Link title="CC BY 4.0 · Vilkår for genbrug" url="https://creativecommons.org/licenses/by/4.0/" />
    {[...new Set(clips.map(item => item.source))].map(url => {
      const group = clips.filter(item => item.source === url);
      const first = group[0];
      return <View style={s.line} key={url}>
        <Link title={sourceTitle(first)} url={url} />
        <Text style={s.body}>{first.author}</Text>
        <Text style={s.detail}>{provenance[first.kind]} · {group.length} klip · {first.license}</Text>
      </View>;
    })}
    <Text style={s.body}>Illustrationer og scenarier er lavet til FlashMedic. Se de faglige kilder under infoikonet i hver lektion.</Text>
    <Text style={s.detail}>Klip og klassifikationer er udvalgt til gennemgang. Uafhængig klinisk godkendelse udestår. Brug altid patientens samlede tilstand og følg lokale instrukser.</Text>
  </Screen>;
}

function Details({ id }: { id: Finding }) {
  const group = examples(id);
  const [index, setIndex] = useState(0);
  const clip = group[index];
  return <View style={s.stack}>
    <Text style={s.body}>{findings[id].sound}</Text>
    <Caveat finding={id} />
    {clip && <>
      <Examples items={group} onIndex={setIndex}/>
      <Text style={s.detail}>{locations[clip.site] ?? clip.site} · {sourceTitle(clip)} · {clip.id.toUpperCase()}</Text>
      {!!clip.cue && id !== "stridor" && <Text style={s.body}>{clip.cue}</Text>}
    </>}
    <Text style={s.detail}>{findings[id].meaning}</Text>
  </View>;
}

export function Reference({ onBack }: { onBack: () => void }) {
  const [organ, setOrgan] = useState<Organ>("lung");
  const [expanded, setExpanded] = useState<Finding>();
  const wide = useWindowDimensions().width >= 1100;
  const items = findingIds.filter(key => findings[key].organ === organ);
  return <Screen width={wide ? "wide" : "reading"} backgroundVariant="quiet" contentContainerStyle={s.page} testID="sound-reference">
    <ToolPageHeader compact title="Opslagsværk" onBack={onBack} />
    <View style={s.row}>{(["lung", "heart"] as const).map(key => <Chip key={key} label={modeLabels[key]} selected={key === organ}
      onPress={() => { if (organ !== key) { setOrgan(key); setExpanded(undefined); } }} />)}</View>
    <Text style={s.detail}>{volumeTip}</Text>
    <View style={[s.stack, wide && s.columns]}>
      <View style={[s.group, wide && s.column]}>
        {items.map(id => <Accordion key={id} title={findings[id].title} expanded={expanded === id}
          onToggle={() => setExpanded(current => current === id ? undefined : id)}>
          {wide ? <Text style={s.link}>Valgt</Text> : <Details id={id} />}
        </Accordion>)}
      </View>
      {wide && <View style={s.column}>
        {expanded ? <><Text style={s.title}>{findings[expanded].title}</Text><Details key={expanded} id={expanded}/></> :
          <Text style={s.body}>Vælg et fund for at høre eksempler og se den kliniske betydning.</Text>}
      </View>}
    </View>
  </Screen>;
}
