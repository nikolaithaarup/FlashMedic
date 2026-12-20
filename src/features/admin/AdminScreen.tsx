import { Feather } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import React, { useState, type ReactNode } from "react";
import { Keyboard, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { ColorTokens as C, Interaction, Radii, Spacing, Typography } from "../../../constants/theme";
import { ErrorState, LoadingState, Screen, SecondaryButton, SetupDialog, Surface, ToolPageHeader } from "../../ui/primitives";
import type { AdminHistory, AdminOverview, AdminUser, AdminUsers, AdminWeek } from "./contract";
import { useAdminSnapshot } from "./useAdminSnapshot";

type Props = { owner: string; onBack: () => void };
type Icon = React.ComponentProps<typeof Feather>["name"];
const tabs = [
  { label: "Overblik", icon: "grid" },
  { label: "Brugere", icon: "users" },
  { label: "Aktivitet", icon: "bar-chart-2" },
  { label: "Historik", icon: "clock" },
] as const satisfies readonly { label: string; icon: Icon }[];
type Tab = typeof tabs[number]["label"];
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
  label: string; icon: Icon; onPress: () => void; disabled?: boolean;
}) {
  const [focus, setFocus] = useState(false);
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} disabled={disabled}
    onPress={onPress} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
    style={({ pressed }) => [s.action, focus && s.focus, pressed && s.pressed, disabled && s.disabled]}>
    <Feather name={icon} color={C.accent.focus} size={19} />
  </Pressable>;
}

function TabButton({ label, icon, selected, wide, onPress }: {
  label: Tab; icon: Icon; selected: boolean; wide: boolean; onPress: () => void;
}) {
  const [focus, setFocus] = useState(false);
  const color = selected ? C.accent.focus : C.text.secondary;
  return <Pressable accessibilityRole="button" accessibilityLabel={selected ? label + ". Valgt" : label} accessibilityState={{ selected }}
    testID={"admin-tab-" + label} onPress={onPress} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
    style={({ pressed }) => [s.tab, wide && s.tabWide, selected && s.tabSelected, focus && s.focus, pressed && s.pressed]}>
    <Feather name={icon} size={17} color={color} />
    <Text style={[s.tabLabel, wide && s.tabLabelWide, selected && s.highlight]}>{label}</Text>
  </Pressable>;
}

function Panel({ title, subtitle, children, testID, stretch = false }: {
  title: string; subtitle?: string; children: ReactNode; testID?: string; stretch?: boolean;
}) {
  return <Surface padding="md" testID={testID} style={[s.panel, stretch && s.flex]}>
    <View style={s.panelHeading}>
      <Text accessibilityRole="header" style={s.panelTitle}>{title}</Text>
      {subtitle && <Text style={s.note}>{subtitle}</Text>}
    </View>
    {children}
  </Surface>;
}

function Row({ label, value }: { label: string; value: string | number | null }) {
  return <View style={s.row}>
    <Text style={[s.text, s.flex]}>{label}</Text>
    <Text style={s.value}>{typeof value === "string" ? value : number(value)}</Text>
  </View>;
}

function PartialNotice() {
  return <View style={s.warningBox} accessibilityLiveRegion="polite">
    <Feather name="alert-circle" color="#ffc87a" size={16} />
    <Text style={[s.warning, s.flex]}>Ufuldstændig optælling. Kun en del af kontiene er med.</Text>
  </View>;
}

function Metric({ label, count, secondary = false, compact = false, color }: {
  label: string; count: number | null; secondary?: boolean; compact?: boolean; color?: string;
}) {
  return <View style={s.flex}>
    <Text style={[s.metric, secondary && s.metricSecondary, compact && s.metricCompact, color && { color }]}>{number(count)}</Text>
    <Text style={s.metricLabel}>{label}</Text>
  </View>;
}

function Pair({ left, right, compact = false, secondaryColor }: {
  left: [string, number | null]; right: [string, number | null]; compact?: boolean; secondaryColor?: string;
}) {
  return <View style={s.metrics}>
    <Metric label={left[0]} count={left[1]} compact={compact} />
    <View style={s.metricDivider} />
    <Metric label={right[0]} count={right[1]} compact={compact} secondary color={secondaryColor} />
  </View>;
}

function WeekTrend({ weeks }: { weeks: AdminOverview["weeks"] }) {
  const series = weeks.slice(0, 6).reverse();
  const peak = Math.max(1, ...series.map(item => item.participants ?? 0));
  const crossYear = new Set(series.map(item => item.weekKey.slice(0, 4))).size > 1;
  return <View style={s.trendSection}>
    <Text style={s.note}>Deltagere pr. uge</Text>
    <View style={s.trend}>
      {series.map(({ weekKey, participants }, index) => {
        const current = index === series.length - 1;
        return <View key={weekKey} accessible accessibilityLabel={`Uge ${week(weekKey)}, ${participants === null ? "ukendt antal" : number(participants)} deltagere${current ? ", igangværende uge" : ""}`} style={s.bar}>
          <View style={s.barArea}>
            <Text style={s.barValue}>{number(participants)}</Text>
            {participants !== null && <View testID={"admin-week-bar-" + weekKey} style={[s.barFill, {
              height: participants === 0 ? 2 : Math.max(2, 42 * participants / peak),
              backgroundColor: current ? C.accent.focus : C.accent.muted,
            }]} />}
          </View>
          <Text style={[s.barLabel, current && s.highlight]}>
            {Number(weekKey.slice(6))}{crossYear ? "/" + weekKey.slice(2, 4) : ""}
          </Text>
        </View>;
      })}
    </View>
  </View>;
}

function ActivityBars({ info, limit }: { info: AdminOverview; limit?: number }) {
  const rows = (Object.keys(modules) as (keyof typeof modules)[]).map(id => ({
    id, label: modules[id], value: info.activity[id],
  })).sort((a, b) => (b.value ?? -1) - (a.value ?? -1));
  const maximum = Math.max(1, ...rows.map(row => row.value ?? 0));
  const visible = limit === undefined ? rows : rows.filter(row => row.value !== null).slice(0, limit);
  return <View style={s.activityList}>
    {visible.map(({ id, label, value }) =>
      <View key={id} style={s.activity}>
        <View style={s.inline}>
          <Text style={[s.text, s.flex]}>{label}</Text>
          <Text style={s.value}>{number(value)}</Text>
        </View>
        <View style={s.track}>
          {value !== null && <View style={[s.fill, { width: `${100 * value / maximum}%` }]} />}
        </View>
      </View>)}
    {visible.length === 0 && <Text style={s.note}>Ingen tal tilgængelige.</Text>}
    {limit !== undefined && rows.some(row => row.value === null) && <Text style={s.note}>Enkelte moduler mangler tal.</Text>}
  </View>;
}

function Overview({ info, wide, openTab }: { info: AdminOverview; wide: boolean; openTab: (tab: Tab) => void }) {
  const { accounts, supportNew } = info;
  const current = info.weeks[0];
  const knownTotal = accounts ? accounts.registered + accounts.likelyAnonymous + accounts.unknown : 0;
  return <View style={s.stack}>
    <View style={[s.stack, wide && s.columns]}>
      <Panel title="Konti i Firebase" stretch={wide} testID="admin-overview-accounts">
        {accounts?.partial && <PartialNotice />}
        <Pair left={["Tilmeldte", accounts?.registered ?? null]} right={["Gæstekonti (skøn)", accounts?.likelyAnonymous ?? null]} secondaryColor={C.accent.muted} />
        {accounts && knownTotal > 0 && <View style={s.distribution}>
          {accounts.registered > 0 && <View style={[s.fill, { flex: accounts.registered }]} />}
          {accounts.likelyAnonymous > 0 && <View style={{ backgroundColor: C.accent.muted, flex: accounts.likelyAnonymous }} />}
          {accounts.unknown > 0 && <View style={{ backgroundColor: C.semantic.warning, flex: accounts.unknown }} />}
        </View>}
        {accounts && accounts.unknown > 0 && <View style={s.row}>
          <View style={[s.legendDot, { backgroundColor: C.semantic.warning }]} />
          <Text style={[s.text, s.flex]}>Ukendt kontotype</Text>
          <Text style={s.value}>{number(accounts.unknown)}</Text>
        </View>}
        <Text style={s.note}>Én person kan have flere gæstekonti. Lokale gæster tælles ikke med.</Text>
        <View style={s.innerDivider} />
        <Text style={s.subheading}>Tilmeldte · seneste 30 dage</Text>
        <Pair compact left={["Nye konti", accounts?.newRegistered30d ?? null]} right={["Konti med login", accounts?.signedInRegistered30d ?? null]} />
      </Panel>
      <Panel title="Ugens udfordring" subtitle={current ? "Uge " + week(current.weekKey) + " · i gang" : undefined}
        stretch={wide} testID="admin-overview-week">
        <Pair left={["Deltagere", current?.participants ?? null]} right={["Indsendelser", current?.submissions ?? null]} />
        {info.weeks.length > 1 && <WeekTrend weeks={info.weeks} />}
      </Panel>
    </View>
    <View style={[s.stack, wide && s.columns]}>
      <Panel title="Mest besvarede moduler" subtitle="Synkroniserede svar · i alt" stretch={wide} testID="admin-overview-activity">
        <ActivityBars info={info} limit={3} />
        <SecondaryButton label="Se al aktivitet" onPress={() => openTab("Aktivitet")} style={s.panelAction} />
      </Panel>
      <Panel title="Drift" stretch={wide} testID="admin-overview-operations">
        <Row label="Nye supportbeskeder" value={supportNew} />
        <Row label="Deaktiverede konti i alt" value={accounts?.disabled ?? null} />
        {(!accounts || supportNew === null || current?.participants == null || current?.submissions == null) &&
          <Text style={s.note}>– betyder, at tallet ikke kunne hentes.</Text>}
        <SecondaryButton label="Se tilmeldte brugere" onPress={() => openTab("Brugere")} style={s.panelAction} />
      </Panel>
    </View>
  </View>;
}

function Activity({ info, wide }: { info: AdminOverview; wide: boolean }) {
  return <View style={[s.stack, wide && s.columns]}>
    <Panel title="Svar pr. modul" subtitle="Synkroniserede svar · i alt" stretch={wide}>
      <ActivityBars info={info} />
      <Text style={s.note}>En opgave kan tælle flere svar. Kun svar, der er synkroniseret med FlashMedic, indgår.</Text>
    </Panel>
    <Panel title="Ugentlige udfordringer" stretch={wide}>
      {info.weeks.length > 0 && <View style={s.table}>
        <View style={[s.week, s.tableHeader]}>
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
      </View>}
      {info.weeks.length > 0 && <Text style={s.note}>Samme deltager kan indsende resultater fra flere spil. Den øverste uge er stadig i gang.</Text>}
      {(!info.weeks.length || Object.values(info.activity).some(value => value === null) ||
        info.weeks.some(entry => entry.participants === null || entry.submissions === null)) &&
        <Text style={s.warning}>Enkelte tal kunne ikke hentes. Manglende tal vises som –.</Text>}
    </Panel>
  </View>;
}

function Status({ disabled }: { disabled: boolean }) {
  return <View style={[s.statusBadge, disabled ? s.statusDisabled : s.statusEnabled]}>
    <Text style={[s.statusText, disabled ? s.warning : s.highlight]}>{disabled ? "Deaktiveret" : "Aktiveret"}</Text>
  </View>;
}

function AccountRow({ user, wide, onOpen }: { user: AdminUser; wide: boolean; onOpen: () => void }) {
  const [focus, setFocus] = useState(false);
  const title = user.name || user.email || "Uden navn";
  const initials = user.name?.trim().split(/\s+/).slice(0, 2).map(part => part.charAt(0).toUpperCase()).join("");
  return <Pressable accessibilityRole="button" onPress={onOpen} accessibilityLabel={"Vis konto for " + title}
    onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
    style={({ pressed }) => [s.account, pressed && s.pressed, focus && s.focus]}>
    <View style={s.identity}>
      <View style={s.avatar}>{initials ? <Text style={s.avatarText}>{initials}</Text> : <Feather name="user" size={17} color={C.accent.focus} />}</View>
      <View style={s.flex}>
        <Text numberOfLines={1} style={s.accountName}>{title}</Text>
        {user.name && user.email ? <Text style={s.note} numberOfLines={1}>{user.email}</Text> : null}
        {!wide && <Text style={s.note} numberOfLines={1}>Login: {date(user.lastSignInAt)}</Text>}
      </View>
    </View>
    {wide && <>
      <Text style={[s.text, s.date]}>{date(user.createdAt)}</Text>
      <Text style={[s.text, s.date]}>{date(user.lastSignInAt)}</Text>
    </>}
    <View style={wide && s.status}><Status disabled={user.disabled} /></View>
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
  return <Panel title="Afsluttede udfordringer" subtitle="Arkiv · 2026">
    <Pager data={data} change={change} />
    {wide && data.weeks.length > 0 && <View style={[s.week, s.tableHeader]}>
      <Text style={[s.note, s.flex]}>Uge og udfordring</Text>
      <Text style={[s.note, s.historyCount]}>Deltagere</Text>
      <Text style={[s.note, s.historyCount]}>Indsendelser</Text>
      <Text style={[s.note, s.historyCount]}>Ældre resultater</Text>
    </View>}
    <View style={s.table}>
      {data.weeks.map(item => {
        const { participants, submissions, legacy, weekKey, title } = item;
        const status = weekStatus(item);
        const recorded = participants !== null && submissions !== null;
        return <View key={weekKey} testID={"admin-week-" + weekKey} style={[s.archive, wide && s.inline]}>
          <View style={wide && s.flex}>
            <Text style={s.accountName}>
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
    </View>
    {data.weeks.length > 0 && <Text style={s.note}>
      {wide && "– betyder, at tallet mangler. "}Ældre resultater tælles separat. En deltager kan gå igen i begge opgørelser.
    </Text>}
  </Panel>;
}

function Accounts({ data, wide, change }: PageProps<AdminUsers>) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const { users } = data;
  return <Panel title="Tilmeldte brugere">
    {data.partial && <PartialNotice />}
    <Pager data={data} change={change} />
    {wide && users.length > 0 && <View style={[s.accountHeader, s.tableHeader]}>
      <Text style={[s.note, s.flex]}>Konto</Text>
      <Text style={[s.note, s.date]}>Oprettet</Text>
      <Text style={[s.note, s.date]}>Seneste login</Text>
      <Text style={[s.note, s.status]}>Status</Text>
      <View style={{ width: 18 }} />
    </View>}
    <View style={s.table}>{users.map((item, index) => <AccountRow key={index} user={item} wide={wide} onOpen={() => setUser(item)} />)}</View>
    {user && <SetupDialog visible testID="admin-account-detail" title="Konto" onClose={() => setUser(null)}>
      <Text selectable style={s.panelTitle}>{user.name || "Navn ikke oplyst"}</Text>
      <Text selectable style={s.text}>{user.email || "E-mail ikke oplyst"}</Text>
      <Row label="Oprettet" value={date(user.createdAt, true)} />
      <Row label="Seneste login" value={date(user.lastSignInAt, true)} />
      <Row label="Status" value={user.disabled ? "Deaktiveret" : "Aktiveret"} />
    </SetupDialog>}
  </Panel>;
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
  const openTab = (name: Tab) => { Keyboard.dismiss(); select(name); };
  const submit = (query: string) => {
    Keyboard.dismiss();
    setDraft(query);
    setSearch({ operation: "users", query: query.trim(), page: 1 });
  };
  return <Screen width="wide" backgroundVariant="quiet" testID="admin-screen" keyboardAware
    scrollToTopKey={tab + (request?.page ?? 1)} contentContainerStyle={s.body}>
    <StatusBar style="light" />
    <ToolPageHeader compact title="Administration" onBack={onBack} backLabel="Tilbage fra administration"
      subtitle={"data" in snapshot ? "Opdateret " + date(snapshot.data.generatedAt, true) : undefined}
      action={<Action icon="refresh-cw" label="Opdater oplysninger" disabled={snapshot.kind === "loading"} onPress={refresh} />} />
    <View style={s.tabs} onLayout={event => setWidth(event.nativeEvent.layout.width)}>
      {tabs.map(({label, icon}) => <TabButton key={label} label={label} icon={icon} wide={width >= 520}
        selected={tab === label} onPress={() => openTab(label)} />)}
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
      <Overview info={snapshot.data} wide={wide} openTab={openTab} />)}
    {snapshot.kind === "users" && <Accounts wide={wide} data={snapshot.data}
      change={page => setSearch({ ...search, page })} />}
    {snapshot.kind === "history" && <History wide={wide} data={snapshot.data}
      change={page => setHistory({ operation: "history", page })} />}
  </Screen>;
}

export function AdminScreen(props: Props) {
  return <Dashboard key={props.owner} {...props} />;
}

const s = StyleSheet.create({
  body: { paddingBottom: Spacing.lg },
  flex: { flex: 1, minWidth: 0 },
  stack: { gap: Spacing.sm },
  columns: { flexDirection: "row", alignItems: "stretch" },
  tabs: { flexDirection: "row", gap: 3, padding: 4, marginBottom: Spacing.md,
    borderRadius: Radii.lg, borderWidth: 1, borderColor: C.border.divider, backgroundColor: C.surface.tool },
  tab: { flex: 1, minWidth: 0, minHeight: 52, borderRadius: Radii.control, alignItems: "center",
    justifyContent: "center", gap: 4, borderWidth: 1, borderColor: "transparent", paddingVertical: 5, paddingHorizontal: 1 },
  tabWide: { flexDirection: "row", gap: Spacing.xs, minHeight: 46, paddingHorizontal: Spacing.xs },
  tabSelected: { backgroundColor: C.accent.selected, borderColor: C.accent.selectedBorder },
  tabLabel: { fontSize: 12, lineHeight: 16, fontWeight: "600", textAlign: "center", color: C.text.secondary },
  tabLabelWide: { fontSize: 14, lineHeight: 20 },
  action: { width: 44, height: 44, borderRadius: Radii.control, alignItems: "center", justifyContent: "center",
    borderWidth: 1, borderColor: C.border.divider, backgroundColor: C.surface.inverse },
  focus: { borderColor: C.accent.focus },
  pressed: { opacity: Interaction.pressedOpacity },
  disabled: { opacity: Interaction.disabledOpacity },
  panel: { gap: Spacing.sm, minWidth: 0 },
  panelHeading: { gap: 2 },
  panelTitle: { fontFamily: Typography.families.sans, fontSize: 17, lineHeight: 23, fontWeight: "700", color: C.text.primary },
  subheading: { fontSize: 13, lineHeight: 18, fontWeight: "600", color: C.text.secondary },
  text: { fontSize: 14, lineHeight: 20, color: C.text.secondary, fontWeight: "500" },
  note: { color: C.text.disabled, fontSize: 12, lineHeight: 17 },
  warning: { color: "#ffc87a", fontSize: 12, lineHeight: 17, fontWeight: "500" },
  warningBox: { flexDirection: "row", gap: Spacing.xs, alignItems: "center", borderRadius: Radii.sm,
    padding: Spacing.xs, backgroundColor: C.surface.warning },
  row: { minHeight: 35, flexDirection: "row", alignItems: "center", gap: Spacing.xs,
    borderBottomWidth: 1, borderBottomColor: C.border.divider, paddingVertical: 4 },
  value: { fontSize: 15, fontWeight: "600", lineHeight: 21, color: C.text.primary, fontVariant: ["tabular-nums"], flexShrink: 1 },
  inline: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  metrics: { flexDirection: "row", alignItems: "stretch", gap: Spacing.md },
  metricDivider: { width: 1, backgroundColor: C.border.divider },
  metric: { fontFamily: Typography.families.sans, fontSize: 30, lineHeight: 38, fontWeight: "700",
    color: C.accent.focus, fontVariant: ["tabular-nums"], letterSpacing: -0.8 },
  metricSecondary: { color: C.text.primary },
  metricCompact: { fontSize: 23, lineHeight: 29, letterSpacing: -0.4 },
  metricLabel: { fontSize: 12, lineHeight: 17, fontWeight: "500", color: C.text.secondary },
  innerDivider: { height: 1, backgroundColor: C.border.divider },
  legendDot: { width: 7, height: 7, borderRadius: 4 },
  distribution: { height: 8, flexDirection: "row", backgroundColor: C.border.divider, borderRadius: 4, overflow: "hidden" },
  track: { height: 5, flexDirection: "row", backgroundColor: C.border.divider, borderRadius: 3, overflow: "hidden" },
  fill: { backgroundColor: C.accent.focus },
  trendSection: { gap: 4, paddingTop: Spacing.xs, borderTopWidth: 1, borderTopColor: C.border.divider },
  trend: { flexDirection: "row", alignItems: "flex-end", gap: 5 },
  bar: { flex: 1, minWidth: 0, alignItems: "center", gap: 4 },
  barArea: { height: 66, justifyContent: "flex-end", alignItems: "center", width: "100%", gap: 3,
    borderBottomWidth: 1, borderBottomColor: C.border.divider },
  barFill: { width: "60%", maxWidth: 42, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  barValue: { fontSize: 12, lineHeight: 17, color: C.text.primary, fontWeight: "600", fontVariant: ["tabular-nums"], textAlign: "center" },
  barLabel: { fontSize: 11, lineHeight: 15, color: C.text.disabled, fontWeight: "600", textAlign: "center" },
  activityList: { gap: Spacing.sm },
  activity: { gap: 4 },
  panelAction: { alignSelf: "flex-start", marginTop: 2, minHeight: 44, paddingVertical: 6 },
  table: { overflow: "hidden", borderRadius: Radii.sm },
  tableHeader: { backgroundColor: C.surface.inverse, borderRadius: Radii.sm, paddingHorizontal: Spacing.xs },
  week: { flexDirection: "row", paddingVertical: Spacing.sm, alignItems: "center",
    gap: 4, paddingHorizontal: Spacing.xs, borderBottomWidth: 1, borderBottomColor: C.border.divider },
  column: { flex: 1.15, minWidth: 0, textAlign: "right" },
  current: { backgroundColor: C.surface.accent, borderRadius: Radii.sm },
  highlight: { color: C.accent.focus },
  search: { marginBottom: Spacing.sm, borderRadius: Radii.control, borderWidth: 1,
    borderColor: C.border.default, flexDirection: "row", alignItems: "center", maxWidth: 600, backgroundColor: C.surface.tool, padding: 3, gap: 3 },
  input: { flex: 1, minWidth: 0, color: C.text.primary, fontSize: 16, minHeight: 46, paddingHorizontal: Spacing.xs },
  pager: { flexDirection: "row", alignItems: "center", gap: Spacing.xs },
  archive: { minHeight: 57, justifyContent: "center", paddingVertical: Spacing.sm, paddingHorizontal: Spacing.xs,
    gap: 4, borderBottomWidth: 1, borderBottomColor: C.border.divider },
  historyCount: { width: 103, textAlign: "right" },
  accountHeader: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 8 },
  account: { minHeight: 64, flexDirection: "row", alignItems: "center", gap: 8, borderRadius: Radii.sm,
    paddingHorizontal: 5, paddingVertical: Spacing.xs, borderWidth: 1, borderColor: "transparent", borderBottomColor: C.border.divider },
  identity: { flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: 8 },
  avatar: { width: 33, height: 33, borderRadius: Radii.circular, alignItems: "center", justifyContent: "center", backgroundColor: C.surface.accent },
  avatarText: { color: C.accent.focus, fontSize: 12, lineHeight: 16, fontWeight: "700" },
  accountName: { color: C.text.primary, fontSize: 14, lineHeight: 20, fontWeight: "600" },
  date: { width: 110 },
  status: { width: 93 },
  statusBadge: { alignSelf: "flex-start", borderRadius: Radii.sm, paddingHorizontal: 6, paddingVertical: 4 },
  statusEnabled: { backgroundColor: C.surface.success },
  statusDisabled: { backgroundColor: C.surface.warning },
  statusText: { fontSize: 11, lineHeight: 16, fontWeight: "600" },
});
