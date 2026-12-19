import { Feather } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { Keyboard, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { ColorTokens as C, Interaction, Radii, Spacing } from "../../../constants/theme";
import { Chip, ErrorState, LoadingState, Screen, SecondaryButton, SectionHeader, SetupDialog, ToolPageHeader } from "../../ui/primitives";
import type { AdminHistory, AdminOverview, AdminUser, AdminUsers, AdminWeek } from "./contract";
import { useAdminSnapshot } from "./useAdminSnapshot";

type Props = { owner: string; onBack: () => void };
const tabs = ["Overblik", "Brugere", "Aktivitet", "Historik"] as const;
type Tab = typeof tabs[number];
const modules: Record<keyof AdminOverview["activity"], string> = {
  flashcards: "Flashcards", cases: "Patientcases", drug: "Lægemiddelregning", ekg: "EKG", vgas: "VGAS & CRP",
};
const number = (n: number | null) => n === null ? "–" : n.toLocaleString("da-DK");
const date = (value: string | null, time = false) => value === null ? "Ukendt" :
  new Date(value).toLocaleString("da-DK", {
    day: "numeric", month: "short", year: "numeric", ...(time ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
const week = (key: string) => Number(key.slice(6)) + " / " + key.slice(0, 4);

function Action({ label, icon, onPress, disabled }: {
  label: string; icon: React.ComponentProps<typeof Feather>["name"];
  onPress: () => void; disabled?: boolean;
}) {
  const [focus, setFocus] = useState(false);
  return <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled}
    onPress={onPress} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
    style={({ pressed }) => [s.action, focus && s.focus, pressed && s.pressed, disabled && s.disabled]}>
    <Feather name={icon} color={C.accent.focus} size={19} />
  </Pressable>;
}

function Row({ label, value }: { label: string; value: string | number | null }) {
  return <View style={s.row}>
    <Text style={[s.text, s.flex]}>{label}</Text>
    <Text style={s.value}>{typeof value === "string" ? value : number(value)}</Text>
  </View>;
}

function PartialNotice() {
  return <Text accessibilityLiveRegion="polite" style={s.warning}>
    Ufuldstændig optælling. Kun en del af kontiene er med.
  </Text>;
}

function Pair({ left, right }: { left: [string, number | null]; right: [string, number | null] }) {
  return <View style={s.pair}>
    {[left, right].map(([label, count], i) => <View key={label} style={s.flex}>
      <Text style={s.text}>{label}</Text>
      <Text style={[s.big, i === 1 && s.faint]}>{number(count)}</Text>
    </View>)}
  </View>;
}

function WeekTrend({ weeks }: { weeks: AdminOverview["weeks"] }) {
  const peak = Math.max(1, ...weeks.map(item => item.participants ?? 0));
  return <View>
    <Text style={s.note}>Deltagere pr. uge · seneste uge er i gang</Text>
    <View style={s.trend}>
      {[...weeks].reverse().map(({ weekKey, participants }, index) => (
        <View key={weekKey} accessible accessibilityLabel={`Uge ${week(weekKey)}, ${number(participants)} deltagere`} style={s.bar}>
          <Text style={s.note}>{number(participants)}</Text>
          <View style={[s.barFill, {
            height: 42 * (participants ?? 0) / peak,
            backgroundColor: index === weeks.length - 1 ? C.accent.focus : C.text.disabled,
          }]} />
          <Text style={s.note}>{week(weekKey)}</Text>
        </View>
      ))}
    </View>
  </View>;
}

function Overview({ info, wide }: { info: AdminOverview; wide: boolean }) {
  const { accounts, supportNew } = info;
  const current = info.weeks[0];
  return <View style={wide && s.columns}>
    <View style={wide && s.flex}>
      <SectionHeader compact label="KONTI I FIREBASE" />
      {accounts ? <>
        {accounts.partial && <PartialNotice />}
        <View style={s.summary}>
          <Pair left={["Tilmeldte", accounts.registered]} right={["Anonyme*", accounts.likelyAnonymous]} />
          <View style={s.track}>
            <View style={[s.fill, { flex: accounts.registered }]} />
            <View style={{ backgroundColor: C.text.disabled, flex: accounts.likelyAnonymous }} />
            <View style={{ backgroundColor: C.semantic.warning, flex: accounts.unknown }} />
          </View>
          {accounts.unknown > 0 && <Row label="Ukendt kontotype" value={accounts.unknown} />}
          <Text style={s.note}>* Skøn over gæstekonti. Én person kan have flere. Lokale gæster tælles ikke med.</Text>
        </View>
        <SectionHeader compact label="TILMELDTE · SENESTE 30 DAGE" />
        <Row label="Nye konti" value={accounts.newRegistered30d} />
        <Row label="Konti med login" value={accounts.signedInRegistered30d} />
      </> : <Text style={s.note}>Kontotal er ikke tilgængelige lige nu.</Text>}
    </View>
    <View style={wide && s.flex}>
      <SectionHeader compact label={current ? "UGENS UDFORDRING · " + week(current.weekKey) : "UGENS UDFORDRING"} />
      <View style={s.summary}>
        <Pair left={["Deltagere", current?.participants ?? null]} right={["Indsendelser", current?.submissions ?? null]} />
        {wide && info.weeks.length > 1 && <WeekTrend weeks={info.weeks} />}
      </View>
      <SectionHeader compact label="DRIFT" />
      <Row label="Nye supportbeskeder" value={supportNew} />
      <Row label="Deaktiverede konti i alt" value={accounts?.disabled ?? null} />
      {(supportNew === null || !accounts || current?.participants == null || current?.submissions == null) &&
        <Text style={s.note}>– betyder, at tallet ikke kunne hentes.</Text>}
    </View>
  </View>;
}

function Activity({ info, wide }: { info: AdminOverview; wide: boolean }) {
  const rows = (Object.keys(modules) as (keyof typeof modules)[]).map(id => ({
    id, label: modules[id], value: info.activity[id],
  })).sort((a, b) => (b.value ?? -1) - (a.value ?? -1));
  const maximum = rows[0].value || 1;
  return <View style={wide && s.columns}>
    <View style={wide && s.flex}>
      <SectionHeader compact label="SYNKRONISEREDE SVAR · I ALT" />
      {rows.map(({ id, label, value }) =>
        <View key={id} style={s.activity}>
          <View style={s.pair}>
            <Text style={[s.text, s.flex]}>{label}</Text>
            <Text style={s.value}>{number(value)}</Text>
          </View>
          <View style={s.track}>
            {value !== null && <View style={[s.fill, { width: `${100 * value / maximum}%` }]} />}
          </View>
        </View>)}
      <Text style={s.note}>En opgave kan tælle flere svar. Kun svar, der er synkroniseret med FlashMedic, indgår.</Text>
    </View>
    <View style={wide && s.flex}>
      <SectionHeader compact label="UGENTLIGE UDFORDRINGER" />
      <View style={s.week}>
        <Text style={[s.note, s.flex]}>Uge / år</Text>
        <Text style={[s.note, s.column]}>Deltagere</Text>
        <Text style={[s.note, s.column]}>Indsendelser</Text>
      </View>
      {info.weeks.map(({ weekKey, participants, submissions }, index) =>
        <View key={weekKey} style={[s.week, index === 0 && s.current]}>
          <Text style={[s.text, s.flex, index === 0 && s.highlight]}>{week(weekKey)}</Text>
          <Text style={[s.value, s.column]}>{number(participants)}</Text>
          <Text style={[s.value, s.column]}>{number(submissions)}</Text>
        </View>)}
      <Text style={s.note}>Samme deltager kan indsende resultater fra flere spil. Den øverste uge er stadig i gang.</Text>
      {(!info.weeks.length || rows.some(row => row.value === null) ||
        info.weeks.some(entry => entry.participants === null || entry.submissions === null)) &&
        <Text style={s.warning}>Enkelte tal kunne ikke hentes. Manglende tal vises som –.</Text>}
    </View>
  </View>;
}

function AccountRow({ user, wide, onOpen }: { user: AdminUser; wide: boolean; onOpen: () => void }) {
  const [focus, setFocus] = useState(false);
  const title = user.name || user.email || "Uden navn";
  return <Pressable accessibilityRole="button" onPress={onOpen} accessibilityLabel={"Vis konto for " + title}
    onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
    style={({ pressed }) => [s.account, pressed && s.pressed, focus && s.focus]}>
    <View style={s.flex}>
      <Text numberOfLines={1} style={s.text}>{title}</Text>
      {user.name && user.email ? <Text style={s.note} numberOfLines={1}>{user.email}</Text> : null}
    </View>
    {wide && <>
      <Text style={[s.text, s.date]}>{date(user.createdAt)}</Text>
      <Text style={[s.text, s.date]}>{date(user.lastSignInAt)}</Text>
    </>}
    {(wide || user.disabled) && <Text style={[s.note, user.disabled && s.warning, wide && s.status]}>
      {user.disabled ? "Deaktiveret" : "Aktiv"}
    </Text>}
    <Feather color={C.accent.focus} name="chevron-right" size={18} />
  </Pressable>;
}

type PageProps<T> = { data: T; wide: boolean; change: (page: number) => void };

function Pager({ data, change }: Omit<PageProps<AdminUsers | AdminHistory>, "wide">) {
  const { page, pageSize, total } = data;
  const history = "weeks" in data;
  const count = history ? data.weeks.length : data.users.length;
  const first = (page - 1) * pageSize;
  const empty = history ? "Ingen afsluttede uger" : "Ingen brugere på siden";
  return <View style={s.pager}>
    <Text accessibilityLiveRegion="polite" style={[s.text, s.flex]}>
      {count ? (first + 1) + "–" + (first + count) + " af " + number(total) : empty}
    </Text>
    <Action icon="chevron-left" label="Forrige side" disabled={page <= 1} onPress={() => change(page - 1)} />
    <Action icon="chevron-right" label="Næste side" disabled={first + pageSize >= total} onPress={() => change(page + 1)} />
  </View>;
}

function weekStatus(item: AdminWeek) {
  switch (item.state) {
    case "none": return "Ingen registrerede svar";
    case "legacy": return "Kun ældre resultater";
    case "missing": return "Mangler i arkivet";
    case "unavailable": return "Tal kan ikke bekræftes";
    case "recorded": return null;
  }
}

function History({ data, wide, change }: PageProps<AdminHistory>) {
  return <>
    <SectionHeader compact label="AFSLUTTEDE UDFORDRINGER · 2026" />
    <Pager data={data} change={change} />
    {wide && data.weeks.length > 0 && <View style={[s.week, s.pair]}>
      <Text style={[s.note, s.flex]}>Uge og udfordring</Text>
      <Text style={[s.note, s.historyCount]}>Deltagere</Text>
      <Text style={[s.note, s.historyCount]}>Indsendelser</Text>
      <Text style={[s.note, s.historyCount]}>Ældre resultater</Text>
    </View>}
    {data.weeks.map(item => {
      const { participants, submissions, legacy, weekKey, title } = item;
      const status = weekStatus(item);
      const recorded = participants !== null && submissions !== null;
      return <View key={weekKey} testID={"admin-week-" + weekKey} style={[s.archive, wide && s.pair]}>
        <View style={wide && s.flex}>
          <Text style={s.text}>
            <Text style={s.highlight}>Uge {Number(weekKey.slice(6))}</Text>{title && " · " + title}
          </Text>
          {status && (wide || !recorded) && <Text style={item.state === "none" ? s.note : s.warning}>
            {status}{!wide && item.state === "legacy" && " · " + number(legacy)}
          </Text>}
        </View>
        {wide ? <>
          <Text style={[s.value, s.historyCount]}>{number(participants)}</Text>
          <Text style={[s.value, s.historyCount]}>{number(submissions)}</Text>
          <Text style={[s.value, s.historyCount]}>{number(legacy)}</Text>
        </> : <>
          {recorded && <Text style={s.note}>
            {number(participants)} {participants === 1 ? "deltager" : "deltagere"} · {number(submissions)} {submissions === 1 ? "indsendelse" : "indsendelser"}
          </Text>}
          {item.state !== "legacy" && legacy !== null && legacy > 0 && <Text style={s.note}>Ældre resultater · {number(legacy)}</Text>}
        </>}
      </View>;
    })}
    {data.weeks.length > 0 && <Text style={[s.note, s.explanation]}>
      {wide && "– betyder, at tallet mangler. "}Ældre resultater tælles separat. En deltager kan gå igen i begge opgørelser.
    </Text>}
  </>;
}

function Accounts({ data, wide, change }: PageProps<AdminUsers>) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const { users } = data;
  return <>
    {data.partial && <PartialNotice />}
    <Pager data={data} change={change} />
    {wide && users.length > 0 && <View style={s.accountHeader}>
      <Text style={[s.note, s.flex]}>Tilmeldt bruger</Text>
      <Text style={[s.note, s.date]}>Oprettet</Text>
      <Text style={[s.note, s.date]}>Seneste login</Text>
      <Text style={[s.note, s.status]}>Status</Text>
      <View style={{ width: 18 }} />
    </View>}
    {users.map((item, index) => <AccountRow key={index} user={item} wide={wide} onOpen={() => setUser(item)} />)}
    {user && <SetupDialog visible testID="admin-account-detail" title="Konto" onClose={() => setUser(null)}>
      <Text selectable style={s.text}>{user.name || "Navn ikke oplyst"}</Text>
      <Text selectable style={s.text}>{user.email || "E-mail ikke oplyst"}</Text>
      <Row label="Oprettet" value={date(user.createdAt, true)} />
      <Row label="Seneste login" value={date(user.lastSignInAt, true)} />
      <Row label="Status" value={user.disabled ? "Deaktiveret" : "Aktiv"} />
    </SetupDialog>}
  </>;
}

function Dashboard({ owner, onBack }: Props) {
  const [tab, select] = useState<Tab>("Overblik");
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState({ operation: "users" as const, query: "", page: 1 });
  const [history, setHistory] = useState({ operation: "history" as const, page: 1 });
  const [revision, setRevision] = useState(0);
  const [width, setWidth] = useState(0);
  const wide = width >= 740;
  const [focus, setFocus] = useState(false);
  const users = tab === "Brugere";
  const request = users ? search : tab === "Historik" ? history : null;
  const snapshot = useAdminSnapshot(owner, request, revision);
  const refresh = () => setRevision(n => n + 1);
  const submit = (query: string) => {
    Keyboard.dismiss();
    setDraft(query);
    setSearch({ operation: "users", query: query.trim(), page: 1 });
  };
  return <Screen width="wide" backgroundVariant="quiet" testID="admin-screen" keyboardAware
    scrollToTopKey={tab + (request?.page ?? 1)} contentContainerStyle={s.body}>
    <StatusBar style="light" />
    <ToolPageHeader compact title="Administration" onBack={onBack} backLabel="Tilbage fra administration"
      action={<Action icon="refresh-cw" label="Opdater oplysninger" disabled={snapshot.kind === "loading"} onPress={refresh} />} />
    <View style={s.tabs} onLayout={event => setWidth(event.nativeEvent.layout.width)}>
      {tabs.map(name => <Chip key={name} label={name} selected={tab === name} style={width < 400 ? [s.tab, s.half] : s.tab}
        onPress={() => { Keyboard.dismiss(); select(name); }} />)}
    </View>
    {users && snapshot.kind !== "denied" && <View style={[s.search, focus && s.focus]}>
      <TextInput testID="admin-search" accessibilityLabel="Søg blandt tilmeldte brugere" style={s.input}
        autoComplete="off" autoCorrect={false} autoCapitalize="none" maxLength={254}
        placeholder="Søg på navn eller e-mail" placeholderTextColor={C.text.disabled}
        onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
        returnKeyType="search" value={draft} onChangeText={setDraft} onSubmitEditing={() => submit(draft)} />
      {(draft.length > 0 || search.query.length > 0) && <Action label="Ryd søgning" icon="x" onPress={() => submit("")} />}
      <Action label="Søg" icon="search" onPress={() => submit(draft)} />
    </View>}
    {snapshot.kind === "denied" && <ErrorState title="Ingen adgang" message="Denne konto har ikke adgang til administration." />}
    {snapshot.kind === "error" && <ErrorState title="Kunne ikke hente data" message="Kontrollér forbindelsen, og prøv igen."
      action={<SecondaryButton label="Prøv igen" onPress={refresh} />} />}
    {snapshot.kind === "loading" && <LoadingState title="Henter oplysninger…" />}
    {snapshot.kind === "overview" && (tab === "Aktivitet" ? <Activity info={snapshot.data} wide={wide} /> :
      <Overview info={snapshot.data} wide={wide} />)}
    {snapshot.kind === "users" && <Accounts wide={wide} data={snapshot.data}
      change={page => setSearch({ ...search, page })} />}
    {snapshot.kind === "history" && <History wide={wide} data={snapshot.data}
      change={page => setHistory({ operation: "history", page })} />}
    {"data" in snapshot && <Text style={s.updated}>Opdateret {date(snapshot.data.generatedAt, true)}</Text>}
  </Screen>;
}

export function AdminScreen(props: Props) {
  return <Dashboard key={props.owner} {...props} />;
}

const s = StyleSheet.create({
  body: { paddingBottom: Spacing.lg },
  flex: { flex: 1, minWidth: 0 },
  columns: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.xxl },
  tabs: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.xs, paddingBottom: Spacing.xs },
  tab: { flex: 1, minWidth: 0, maxWidth: 150, paddingHorizontal: 3, borderRadius: Radii.sm },
  half: { flexBasis: "47%", maxWidth: "50%" },
  action: { width: 44, height: 44, borderRadius: Radii.sm, alignItems: "center", justifyContent: "center",
    borderWidth: 1, borderColor: "transparent" },
  focus: { borderColor: C.accent.focus },
  pressed: { opacity: Interaction.pressedOpacity },
  disabled: { opacity: Interaction.disabledOpacity },
  text: { fontSize: 15, lineHeight: 21, color: C.text.secondary, fontWeight: "500" },
  note: { color: C.text.disabled, fontSize: 13, lineHeight: 18 },
  warning: { color: "#ffc87a", fontSize: 13, lineHeight: 18, fontWeight: "500" },
  updated: { color: C.text.disabled, fontSize: 12, marginTop: Spacing.md },
  row: { minHeight: 37, flexDirection: "row", alignItems: "center", gap: Spacing.xs,
    borderBottomWidth: 1, borderBottomColor: C.border.divider, paddingVertical: Spacing.xs },
  value: { fontSize: 16, fontWeight: "600", lineHeight: 21, color: C.text.primary, fontVariant: ["tabular-nums"] },
  summary: { backgroundColor: C.surface.tool, borderRadius: Radii.md, padding: Spacing.md, gap: Spacing.sm },
  pair: { flexDirection: "row", alignItems: "center", gap: Spacing.md },
  big: { fontSize: 32, fontWeight: "700", color: C.accent.focus, fontVariant: ["tabular-nums"], letterSpacing: -1 },
  faint: { color: C.text.secondary },
  track: { height: 6, flexDirection: "row", backgroundColor: C.border.divider, borderRadius: 3, overflow: "hidden" },
  fill: { backgroundColor: C.accent.focus },
  trend: { flexDirection: "row", alignItems: "flex-end", marginTop: 6 },
  bar: { flex: 1, minWidth: 0, alignItems: "center", gap: 2 },
  barFill: { width: "64%", maxWidth: 48, borderTopLeftRadius: 3, borderTopRightRadius: 3 },
  activity: { gap: 7, marginVertical: 8 },
  week: { flexDirection: "row", paddingVertical: Spacing.sm, alignItems: "center",
    gap: 4, paddingHorizontal: Spacing.xs, borderBottomWidth: 1, borderBottomColor: C.border.divider },
  column: { flex: 1.15, minWidth: 0, textAlign: "right" },
  current: { backgroundColor: C.surface.accent, borderRadius: Radii.sm },
  highlight: { color: C.accent.focus },
  search: { marginTop: Spacing.sm, borderRadius: Radii.control, borderWidth: 1,
    borderColor: C.border.default, flexDirection: "row", alignItems: "center", maxWidth: 520, backgroundColor: C.surface.inverse },
  input: { flex: 1, minWidth: 0, color: C.text.primary, fontSize: 16, minHeight: 46, paddingHorizontal: Spacing.sm },
  pager: { flexDirection: "row", alignItems: "center", gap: 4 },
  archive: { minHeight: 52, justifyContent: "center", paddingVertical: Spacing.xs, paddingHorizontal: Spacing.xs,
    borderBottomWidth: 1, borderBottomColor: C.border.divider },
  historyCount: { width: 120, textAlign: "right" },
  explanation: { marginTop: Spacing.sm },
  accountHeader: { flexDirection: "row", gap: 6, paddingHorizontal: Spacing.xs, paddingBottom: 8 },
  account: { minHeight: 56, flexDirection: "row", alignItems: "center", gap: 6,
    paddingHorizontal: Spacing.xs, borderWidth: 1, borderColor: "transparent", borderTopColor: C.border.divider },
  date: { width: 136 },
  status: { width: 84 },
});
