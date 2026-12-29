import React, { useState } from "react";
import { Linking, Pressable, Text, View, useWindowDimensions } from "react-native";
import { Accordion, Chip, GroupedRows, Screen, ToolPageHeader } from "../../ui/primitives";
import { type Finding, findingIds, findings, type Organ } from "./findings";
import { comparisonFor, clips, type Clip, examples, modeLabels, provenance } from "./clips";
import { Comparison } from "./Comparison";
import { QuietAction } from "../../ui/TrainingControls";
import { s } from "./styles";

const sourceTitles: Record<string, string> = {
  jwyy9np4gv: "Lungelyde fra voksne · Mendeley Data, v3",
  jfbdvjw6sf: "Hjertelyde fra voksne · Mendeley Data, v1",
  HF_Lung_V1: "HF_Lung_V1 · Voksne, originaludgave",
  "open.umich.edu": "Heart Sound & Murmur Library · University of Michigan",
  SPRSound: "SPRSound · Børn, BioCAS 2022",
};
const locations: Record<string, string> = {
  RUSB: "Øverst ved højre sternalrand", LUSB: "Øverst ved venstre sternalrand", LLSB: "Nederst ved venstre sternalrand", Apex: "Apex",
};
const sourceTitle = (clip: Clip) => Object.entries(sourceTitles).find(([key]) => clip.source.includes(key))?.[1] ?? clip.source;

export function Caveat({ finding }: { finding: string }) {
  const caution: Record<string, string> = {
    reduced: "Kun teori. Et tavst klip kan forveksles med en afspilningsfejl.",
    stridor: "Kilden angiver stridor hos et barn. Lyden er optaget på ryggen. Fasen er ukendt. Kun til demonstration.",
    rub: "Kun teori. Vi har ikke et sikkert eksempel på pleural gnidningslyd.",
    coarse: "Forskellen på fin og grov krepitation bedømmes ikke i lydtræningen.",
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
  return <Screen testID="sound-sources" backgroundVariant="quiet" contentContainerStyle={s.page}>
    <ToolPageHeader compact title="Kilder og licenser" onBack={onBack} />
    <Text style={s.body}>FlashMedic har beskåret, niveaujusteret og omsamplet klippene fra fem kilder og kodet dem som MP3 i mono. Ingen støjreduktion. Lydstyrken kan ikke sammenlignes på tværs af klip.</Text>
    <Link title="Lydmanifest med filnavne, tidsrum og ændringer" url="https://github.com/nikolaithaarup/FlashMedic/blob/release/auskultation-20261226/src/features/auscultation/manifest.json" />
    {[...new Set(clips.map(item => item.source))].map(url => {
      const group = clips.filter(item => item.source === url);
      const first = group[0];
      return <View style={s.line} key={url}>
        <Link title={sourceTitle(first)} url={url} />
        <Text style={s.body}>{first.author}</Text>
        <Text style={s.detail}>{provenance[first.kind]} · {group.length} klip · {group.map(item => item.id.toUpperCase()).sort().join(", ")}</Text>
        <Link title={first.license + " · Vilkår for genbrug"} url={first.licenseUrl} />
        {first.kind === "teaching" && <>
          <Text style={s.detail}>Universitetet udgav hvert spor under CC BY-SA 3.0 i 2015. FlashMedic udgiver uddragene under samme licens. Den oprindelige meddelelse er bevaret her.</Text>
          <Text style={s.detail}>{first.copyright}</Text>
          {group.map(item => <Link key={item.id} title={item.id.toUpperCase() + " · " + item.originalTitle} url={item.archiveUrl ?? url} />)}
        </>}
      </View>;
    })}
    <View style={s.line}>
      <Text style={s.strong}>Brystkassen forfra og bagfra</Text>
      <Text style={s.body}>© 2022 DBCLS TogoTV. Tegnet af erico, redigeret af Hiromasa Ono. Tilpasset med nye farver, anatomiske lag og lyttepunkter. CC BY 4.0.</Text>
      <View style={s.row}>
        <Link title="Forfra" url="https://togotv.dbcls.jp/en/togopic.2022.076.html" />
        <Link title="Bagfra" url="https://togotv.dbcls.jp/en/togopic.2022.075.html" />
      </View>
    </View>
    <Text style={s.body}>Se de faglige kilder under infoikonet i hver lektion.</Text>
    <Text style={s.detail}>Lydklippene er undervisningseksempler. Et lydfund kan ikke alene afgøre en diagnose. Brug altid patientens samlede tilstand og følg lokale instrukser.</Text>
  </Screen>;
}

function Details({ id }: { id: Finding }) {
  const group = examples(id);
  const [index, setIndex] = useState(0);
  const clip = group[index];
  const other = clip?.simultaneous
    ? group.find(item => item.id !== clip.id && item.simultaneous === clip.simultaneous)
    : comparisonFor(id);
  const site = locations[clip?.site] ?? clip?.site;
  const step = (amount: number) => setIndex(current => (current + amount + group.length) % group.length);
  return <View style={s.stack} testID="sound-details">
    {clip && other ? <>
      {group.length > 1 && <View style={s.row}>
        <QuietAction icon="chevron-left" iconOnly testID="example-prev" label="Forrige eksempel" onPress={() => step(-1)}/>
        <Text style={[s.strong, s.flex, { textAlign: "center" }]} accessibilityLiveRegion="polite">Lyd A · {index + 1} af {group.length}</Text>
        <QuietAction icon="chevron-right" iconOnly testID="example-next" label="Næste eksempel" onPress={() => step(1)}/>
      </View>}
      <Comparison key={clip.id} original={clip} finding={id} other={other}/>
      {clip.simultaneous && <Text style={s.detail}>Samtidige optagelser fra samme voksne i respirator. Der høres en svag, regelmæssig baggrundstone, især til venstre.</Text>}
      <Caveat finding={id} />
      <Caveat finding={other.finding} />
      <Text style={s.detail}>A · {site} · {clip.id.toUpperCase()}{"\n"}B · {locations[other.site] ?? other.site} · {other.id.toUpperCase()}</Text>
    </> : <>
      <Text style={s.body}>{findings[id].sound}</Text>
      <Caveat finding={id}/>
    </>}
    <Text style={s.body}>{findings[id].meaning}</Text>
  </View>;
}

export function Reference({ onBack }: { onBack: () => void }) {
  const [organ, setOrgan] = useState<Organ>("lung");
  const [expanded, setExpanded] = useState<Finding>();
  const wide = useWindowDimensions().width >= 1100;
  const items = findingIds.filter(key => findings[key].organ === organ);
  return <Screen width={wide ? "wide" : "reading"} backgroundVariant="quiet" contentContainerStyle={s.page} testID="sound-reference">
    <ToolPageHeader compact title="Lydeksempler" onBack={onBack} />
    <View style={s.row}>{(["lung", "heart"] as const).map(key => <Chip key={key} testID={"reference-" + key} label={modeLabels[key]} selected={key === organ}
      onPress={() => { if (organ !== key) { setOrgan(key); setExpanded(undefined); } }} />)}</View>
    <Text style={s.detail}>Vælg en lyd, og skift mellem A og B. Start med lav lydstyrke.</Text>
    <View style={[s.stack, wide && s.columns]}>
      <View style={[s.group, wide && s.column]}>
        <GroupedRows>
          {items.map(id => <Accordion grouped key={id} title={findings[id].title} expanded={expanded === id}
            onToggle={() => setExpanded(current => current === id ? undefined : id)}>
            {wide ? <Text style={s.link}>Valgt</Text> : <Details id={id} />}
          </Accordion>)}
        </GroupedRows>
      </View>
      {wide && <View style={s.column}>
        {expanded ? <Details key={expanded} id={expanded}/> :
          <Text style={s.body}>Lyt efter tonehøjde, varighed og pauser. Lydstyrken kan variere fra klip til klip.</Text>}
      </View>}
    </View>
  </Screen>;
}
