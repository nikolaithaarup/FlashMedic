import { Feather } from "@expo/vector-icons";
import Constants from "expo-constants";
import * as Linking from "expo-linking";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { Alert, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Borders, ColorTokens, Interaction, Radii, Spacing, Typography } from "../../../constants/theme";
import { PrimaryButton, Screen, SetupDialog, ToolPageHeader } from "../../ui/primitives";
import { SUPPORT_CATEGORIES, SUPPORT_EMAIL, SUPPORT_MESSAGE_LIMIT, type SupportDraft } from "./support";
import type { SupportForm } from "./useSupportForm";

type Props = { form: SupportForm; returnToCard?: boolean; onBack: () => void; footer?: React.ReactNode };
const LINKS = [
  { label: "SynapseStudio", url: "https://synapsestudio.dk", id: "flash-support-studio" },
  { label: "AmbuAssist", url: "https://ambuassist.synapsestudio.dk" },
  { label: "Privatliv", url: "https://synapsestudio.dk/da/privacy", id: "privacy-policy-link" },
  { label: "Ansvar og vilkår", url: "https://synapsestudio.dk/da/disclaimer", id: "disclaimer-link" },
];

function CategoryPicker({ value, onChange, disabled }: { value: SupportDraft["category"]; onChange: (value: SupportDraft["category"]) => void; disabled: boolean }) {
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const label = SUPPORT_CATEGORIES.find(c => c.id === value)?.label;
  if (Platform.OS === "web") return (
    <select aria-label="Hvad drejer det sig om?" data-testid="flash-support-category" value={value} disabled={disabled}
      onChange={event => onChange(event.target.value as SupportDraft["category"])}
      onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      style={{ width: "100%", minWidth: 0, minHeight: 48, padding: "10px 12px", background: "#122b33", color: label ? ColorTokens.text.primary : ColorTokens.text.secondary, border: `1px solid ${focused ? ColorTokens.accent.focus : ColorTokens.border.default}`, borderRadius: Radii.control, outline: focused ? `1px solid ${ColorTokens.accent.focus}` : "none", fontSize: 16, colorScheme: "dark", fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif" }}>
      <option value="" disabled>Vælg kategori</option>
      {SUPPORT_CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
    </select>
  );
  return <>
    <Pressable testID="flash-support-category" accessibilityRole="button" accessibilityLabel="Hvad drejer det sig om?" accessibilityValue={{ text: label ?? "Vælg kategori" }} accessibilityState={{ expanded: open, disabled }} disabled={disabled} onPress={() => setOpen(true)} style={[styles.input, styles.picker]}>
      <Text style={styles.inputText}>{label ?? "Vælg kategori"}</Text><Feather name="chevron-down" size={19} color={ColorTokens.text.secondary} />
    </Pressable>
    <SetupDialog visible={open} title="Vælg kategori" onClose={() => setOpen(false)} testID="flash-support-category-dialog">
      {SUPPORT_CATEGORIES.map(c => <Pressable key={c.id} accessibilityRole="radio" accessibilityState={{ checked: value === c.id }} onPress={() => { onChange(c.id); setOpen(false); }} style={[styles.categoryRow, value === c.id && styles.selected]}>
        <Text style={styles.inputText}>{c.label}</Text>{value === c.id && <Feather name="check" size={18} color={ColorTokens.accent.focus} />}
      </Pressable>)}
    </SetupDialog>
  </>;
}

export function ContactScreen({ form, returnToCard = false, onBack, footer }: Props) {
  const { draft, busy, error, receipt, edit, submit, reset } = form;
  const category = SUPPORT_CATEGORIES.find(c => c.id === draft.category);
  const appVersion = Constants.expoConfig?.version ?? "–";
  const openExternal = (url: string) => void Linking.openURL(url).catch(() => Alert.alert("Kunne ikke åbne siden", url));
  const openFallbackEmail = () => {
    const subject = `[FlashMedic] ${category?.label ?? "Kontakt"}`;
    const body = [draft.message.trim(), draft.email.trim() && `Svar til: ${draft.email.trim()}`].filter(Boolean).join("\n\n");
    openExternal(`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
  };

  return (
    <Screen backgroundVariant="quiet" width="wide" contentContainerStyle={styles.content} footer={footer} keyboardAware testID="flash-contact-screen">
      <StatusBar style="light" />
      <ToolPageHeader compact title="Kontakt & support" backLabel={returnToCard ? "Tilbage til kortet" : "Tilbage"} onBack={onBack} hideBack={Boolean(footer) && !returnToCard} />
      <View style={styles.grid} testID="flash-contact-layout">
        <View style={styles.main} testID="flash-contact-compose-column">
          {receipt ? (
            <View style={styles.receipt} testID="flash-support-receipt" accessibilityLiveRegion="polite">
              <View style={styles.receiptIcon}><Feather name="check" size={24} color={ColorTokens.accent.focus} /></View>
              <Text accessibilityRole="header" style={styles.heading}>Tak for din henvendelse</Text>
              <Text style={styles.body}>Din besked er modtaget af FlashMedic support.</Text>
              <Text selectable style={styles.reference}>Reference: {receipt.reference}</Text>
              <PrimaryButton label="Skriv en ny besked" onPress={reset} testID="flash-support-new" />
            </View>
          ) : <>
            <Text style={styles.body}>Har du brug for hjælp, eller har du fundet en fejl? Du kan også sende forslag til appen.</Text>
            <View style={styles.field}>
              <Text style={styles.label}>Hvad drejer det sig om?</Text>
              <CategoryPicker value={draft.category} onChange={value => edit({ category: value })} disabled={busy} />
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>Besked</Text>
              <TextInput testID="flash-support-message" accessibilityLabel="Besked" value={draft.message} onChangeText={value => edit({ message: value })} editable={!busy} multiline maxLength={SUPPORT_MESSAGE_LIMIT} textAlignVertical="top" placeholder={category?.hint ?? "Beskriv din henvendelse…"} placeholderTextColor={ColorTokens.text.muted} style={[styles.input, styles.message]} />
              <View style={styles.fieldMeta}>
                <Text style={styles.small}>Undlad patientoplysninger og adgangskoder.</Text>
                <Text style={styles.small}>{draft.message.length}/{SUPPORT_MESSAGE_LIMIT}</Text>
              </View>
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>E-mail til svar <Text style={styles.small}> · Valgfrit</Text></Text>
              <TextInput accessibilityLabel="E-mail til svar" value={draft.email} onChangeText={value => edit({ email: value })} editable={!busy} keyboardType="email-address" autoComplete="email" autoCapitalize="none" autoCorrect={false} maxLength={254} placeholder="din@email.dk" placeholderTextColor={ColorTokens.text.muted} style={styles.input} />
              <Text style={styles.small}>Angiv en e-mail, hvis du ønsker svar.</Text>
            </View>
            {error ? <View style={styles.error} testID="flash-support-error"><Feather name="alert-circle" size={19} color="#ffb4b4" /><Text accessibilityLiveRegion="polite" style={styles.errorText}>{error}</Text></View> : null}
            <PrimaryButton label={busy ? "Sender besked…" : "Send besked"} onPress={() => void submit()} loading={busy} testID="flash-support-send" icon={<Feather name="send" size={17} color={ColorTokens.text.onAccent} />} />
          </>}
        </View>
        <View style={styles.side} testID="flash-contact-about-column">
          <View style={styles.about} testID="synapsestudio-support-identity">
            <View style={styles.aboutHeading}><Feather name="help-circle" size={20} color={ColorTokens.accent.focus} /><Text style={styles.heading}>FlashMedic support</Text></View>
            <Text style={styles.body}>Henvendelser læses af FlashMedic. Fejl og forslag hjælper med at forbedre appen.</Text>
            <Text style={styles.small}>Dine oplysninger bruges til at behandle din henvendelse. Support er ikke til akut eller klinisk rådgivning.</Text>
            <Pressable accessibilityRole="link" accessibilityLabel="Skriv via e-mail" testID="flash-support-email" onPress={openFallbackEmail} style={({ pressed }) => [styles.linkRow, pressed && styles.pressed]}>
              <Feather name="mail" size={16} color={ColorTokens.accent.focus} /><Text style={styles.linkText}>Skriv via e-mail</Text><Feather name="external-link" size={14} color={ColorTokens.text.secondary} />
            </Pressable>
          </View>
          <View style={styles.legal}>
            <View style={styles.links}>{LINKS.map(link => <Pressable key={link.label} accessibilityRole="link" testID={link.id} onPress={() => openExternal(link.url)} style={({ pressed }) => [styles.link, pressed && styles.pressed]}><Text style={styles.linkText}>{link.label}</Text></Pressable>)}</View>
            <Text style={styles.small}>Udviklet af Nikolai Louis Kleftås Thaarup · FlashMedic v{appVersion}</Text>
          </View>
        </View>
      </View>
    </Screen>
  );
}
const styles = StyleSheet.create({
  content: { paddingBottom: Spacing.lg },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.lg, alignItems: "flex-start" },
  main: { flexGrow: 1.8, flexShrink: 1, flexBasis: 440, minWidth: 0, gap: Spacing.md },
  side: { flexGrow: 1, flexShrink: 1, flexBasis: 240, minWidth: 0, gap: Spacing.sm },
  field: { gap: Spacing.xs },
  label: { color: ColorTokens.text.primary, fontSize: 14, fontWeight: "700" },
  body: { color: ColorTokens.text.secondary, fontSize: 14, lineHeight: 20 },
  small: { color: ColorTokens.text.secondary, fontSize: 12, lineHeight: 17, fontWeight: "400" },
  fieldMeta: { flexDirection: "row", justifyContent: "space-between", flexWrap: "wrap", columnGap: Spacing.sm, rowGap: 2 },
  input: { minHeight: 48, borderRadius: Radii.control, borderWidth: Borders.hairline, borderColor: ColorTokens.border.default, backgroundColor: ColorTokens.surface.inverse, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: ColorTokens.text.primary, fontSize: 16 },
  inputText: { color: ColorTokens.text.primary, fontSize: 16, flexShrink: 1 },
  picker: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: Spacing.sm },
  categoryRow: { minHeight: 48, paddingHorizontal: Spacing.sm, paddingVertical: Spacing.sm, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderRadius: Radii.control, gap: Spacing.sm },
  selected: { backgroundColor: ColorTokens.surface.accent },
  message: { minHeight: 112, height: 118 },
  about: { gap: Spacing.sm, borderTopWidth: Borders.hairline, borderTopColor: ColorTokens.border.divider, paddingTop: Spacing.md },
  aboutHeading: { flexDirection: "row", alignItems: "center", gap: Spacing.xs },
  heading: { color: ColorTokens.accent.focus, fontSize: 17, fontWeight: Typography.weights.bold, flexShrink: 1 },
  linkRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: Spacing.sm, minHeight: Interaction.minimumTouchTarget },
  linkText: { color: ColorTokens.accent.focus, fontSize: 14, fontWeight: "600" },
  link: { minHeight: Interaction.minimumTouchTarget, justifyContent: "center" },
  links: { flexDirection: "row", flexWrap: "wrap", columnGap: Spacing.md },
  legal: { borderTopWidth: Borders.hairline, borderTopColor: ColorTokens.border.divider, gap: 2 },
  error: { borderRadius: Radii.sm, padding: Spacing.sm, backgroundColor: ColorTokens.surface.danger, flexDirection: "row", alignItems: "flex-start", gap: Spacing.sm },
  errorText: { color: "#ffcece", flex: 1, fontSize: 14, lineHeight: 20 },
  receipt: { gap: Spacing.md, paddingVertical: Spacing.lg },
  receiptIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: ColorTokens.surface.success, alignItems: "center", justifyContent: "center" },
  reference: { color: ColorTokens.text.secondary, fontSize: 13 },
  pressed: { opacity: Interaction.pressedOpacity },
});
export default ContactScreen;
