import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Linking from "expo-linking";
import * as MailComposer from "expo-mail-composer";
import { StatusBar } from "expo-status-bar";
import React, { useMemo, useState } from "react";
import { Alert, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { Borders, ColorTokens, Interaction, Radii, Spacing, Typography } from "../../../constants/theme";
import { Screen, ToolPageHeader } from "../../ui/primitives";

type Props = {
  headingFont: number;
  buttonFont: number;
  contactName: string;
  setContactName: (value: string) => void;
  contactEmail: string;
  setContactEmail: (value: string) => void;
  contactMessage: string;
  setContactMessage: (value: string) => void;
  onBack: () => void;
  footer?: React.ReactNode;
};

const SUPPORT_EMAIL = "nikolai_91@live.com";
const STUDIO_URL = "https://synapsestudio.dk";
const PRIVACY_URL = "https://synapsestudio.dk/da/privacy";
const DISCLAIMER_URL = "https://synapsestudio.dk/da/disclaimer";

function ContactAction({ label, onPress, testID, variant = "text" }: {
  label: string;
  onPress: () => void;
  testID?: string;
  variant?: "primary" | "secondary" | "text";
}) {
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      testID={testID}
      accessibilityRole="link"
      accessibilityLabel={label}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => [
        styles.action,
        variant === "primary" ? styles.primaryAction : variant === "secondary" ? styles.secondaryAction : styles.textAction,
        focused && styles.actionFocused,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.actionText, variant === "primary" && styles.primaryActionText, variant === "text" && styles.textActionText]}>{label}</Text>
    </Pressable>
  );
}

export function ContactScreen({
  contactName,
  setContactName,
  contactEmail,
  setContactEmail,
  contactMessage,
  setContactMessage,
  onBack,
  footer,
}: Props) {
  const [showDetails, setShowDetails] = useState(false);
  const [emailError, setEmailError] = useState(false);
  const appName = "FlashMedic";
  const appVersion = Constants.expoConfig?.version ?? "–";
  const deviceInfo = useMemo(
    () => [Device.manufacturer, Device.modelName, Device.osName, Device.osVersion]
      .filter(Boolean).join(" "),
    [],
  );

  const openSupportEmail = async (report = false) => {
    setEmailError(false);
    const subject = report ? "[FlashMedic] Fejlrapport" : "[FlashMedic] Kontakt";
    const reportedProblem = report
      ? "Hvor i appen?\n\nHvad skete der?\n\nHvad forventede du?\n\n"
      : "";
    const body = [
      "Hej Nikolai,",
      "",
      contactMessage.trim() || reportedProblem,
      "",
      contactName.trim() ? "Navn: " + contactName.trim() : null,
      contactEmail.trim() ? "Svar til: " + contactEmail.trim() : null,
      "",
      appName + " · v" + appVersion + " · " + Platform.OS,
      deviceInfo || null,
    ].filter((item) => item !== null).join("\n");

    try {
      if (Platform.OS !== "web" && await MailComposer.isAvailableAsync().catch(() => false)) {
        const result = await MailComposer.composeAsync({
          recipients: [SUPPORT_EMAIL],
          subject,
          body,
        });
        if (result.status === MailComposer.MailComposerStatus.SENT) {
          setContactName("");
          setContactEmail("");
          setContactMessage("");
        }
        return;
      }
      const url = "mailto:" + SUPPORT_EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      await Linking.openURL(url);
      // A mailto link only opens the mail client. It does not confirm delivery.
    } catch (error) {
      console.warn("Could not open support email", error);
      setEmailError(true);
    }
  };

  const openExternalPage = async (url: string, name: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (!supported) throw new Error("URL not supported");
      await Linking.openURL(url);
    } catch {
      Alert.alert("Kunne ikke åbne " + name, url);
    }
  };

  return (
    <Screen backgroundVariant="quiet" width="wide" contentContainerStyle={styles.content} footer={footer} keyboardAware testID="flash-contact-screen">
      <StatusBar style="light" />
      <ToolPageHeader compact title="Kontakt & support" backLabel="Tilbage" onBack={onBack} hideBack={Boolean(footer)} />

      <View style={styles.contactGrid} testID="flash-contact-layout">
        <View style={styles.mainColumn} testID="flash-contact-compose-column">
          <View testID="synapsestudio-support-identity" style={styles.identity}>
            <Text style={styles.sectionLabel}>SUPPORT</Text>
            <View style={styles.section}>
              <View style={styles.brand}>
                <Text style={styles.studio}>SynapseStudio · FlashMedic</Text>
                <Text style={styles.notice}>Udviklet af Nikolai Louis Kleftås Thaarup</Text>
              </View>
              <View style={styles.actions}>
                <ContactAction testID="flash-support-email" label="Skriv e-mail" variant="primary" onPress={() => void openSupportEmail()} />
                <ContactAction testID="flash-support-report-error" label="Rapportér fejl" variant="secondary" onPress={() => void openSupportEmail(true)} />
              </View>
              <Text style={styles.notice}>Skriv gerne, hvad der ikke virker. Undlad patientoplysninger.</Text>
            </View>
          </View>

          {emailError ? <View style={styles.emailNotice}><Text accessibilityLiveRegion="polite" style={styles.notice}>Kunne ikke åbne e-mail. Din besked er bevaret. Skriv direkte til:</Text><Text selectable style={styles.description}>{SUPPORT_EMAIL}</Text></View> : null}

          <View style={styles.messageSection}>
            <Pressable
              testID="flash-contact-details-toggle"
              accessibilityRole="button"
              accessibilityLabel="Tilføj detaljer"
              accessibilityState={{ expanded: showDetails }}
              onPress={() => setShowDetails((value) => !value)}
              style={({ pressed }) => [styles.disclosure, pressed && styles.pressed]}
            >
              <Text style={styles.disclosureText}>Skriv en besked (valgfrit)</Text>
              <Text style={styles.chevron}>{showDetails ? "⌄" : "›"}</Text>
            </Pressable>
            {showDetails ? (
              <View style={styles.fields} testID="flash-contact-details">
                <View style={styles.fieldRow}>
                  <View style={styles.contactField}>
                    <Text style={styles.label}>Navn</Text>
                    <TextInput
                      accessibilityLabel="Navn"
                      value={contactName}
                      onChangeText={setContactName}
                      placeholder="Valgfrit"
                      placeholderTextColor={ColorTokens.text.muted}
                      style={styles.input}
                    />
                  </View>
                  <View style={styles.contactField}>
                    <Text style={styles.label}>E-mail til svar</Text>
                    <TextInput
                      accessibilityLabel="E-mail til svar"
                      value={contactEmail}
                      onChangeText={setContactEmail}
                      autoCapitalize="none"
                      keyboardType="email-address"
                      placeholder="Valgfrit"
                      placeholderTextColor={ColorTokens.text.muted}
                      style={styles.input}
                    />
                  </View>
                </View>
                <View style={styles.messageField}>
                  <Text style={styles.label}>Besked</Text>
                  <TextInput
                    accessibilityLabel="Besked"
                    value={contactMessage}
                    onChangeText={setContactMessage}
                    multiline
                    textAlignVertical="top"
                    placeholder="Hvad vil du gerne fortælle?"
                    placeholderTextColor={ColorTokens.text.muted}
                    style={[styles.input, styles.messageInput]}
                  />
                </View>
                <Pressable
                  testID="flash-contact-send-details"
                  accessibilityRole="button"
                  onPress={() => void openSupportEmail()}
                  style={({ pressed }) => [styles.send, pressed && styles.pressed]}
                >
                  <Text style={styles.sendText}>Skriv e-mail med detaljer</Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        </View>

        <View style={styles.sideColumn} testID="flash-contact-about-column">
          <View style={styles.identity}>
            <Text style={styles.sectionLabel}>OM APPEN</Text>
            <View style={styles.section}>
              <Text style={styles.description}>FlashMedic er lavet af Nikolai / SynapseStudio til læring og repetition – ikke til kliniske beslutninger.</Text>
              <View style={styles.relatedLinks}>
                <ContactAction testID="flash-support-studio" label="SynapseStudio" onPress={() => void openExternalPage(STUDIO_URL, "SynapseStudio")} />
                <ContactAction label="AmbuAssist" onPress={() => void openExternalPage("https://ambuassist.synapsestudio.dk", "AmbuAssist")} />
              </View>
            </View>
          </View>
          <View style={styles.legalSection}>
            <View style={styles.actions}>
              <ContactAction testID="privacy-policy-link" label="Privatliv" onPress={() => void openExternalPage(PRIVACY_URL, "privatlivspolitik")} />
              <ContactAction testID="disclaimer-link" label="Ansvar og vilkår" onPress={() => void openExternalPage(DISCLAIMER_URL, "ansvarsfraskrivelse")} />
            </View>
            <Text selectable style={styles.footer}>SynapseStudio · FlashMedic v{appVersion}</Text>
          </View>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: Spacing.xxl },
  contactGrid: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.xl, alignItems: "flex-start" },
  mainColumn: { flexGrow: 1.4, flexShrink: 1, flexBasis: 380, minWidth: 0, gap: Spacing.lg },
  sideColumn: { flexGrow: 1, flexShrink: 1, flexBasis: 260, minWidth: 0, gap: Spacing.lg },
  identity: { gap: Spacing.sm },
  sectionLabel: { color: ColorTokens.accent.muted, fontSize: Typography.sizes.caption, lineHeight: Typography.lineHeights.caption, fontWeight: Typography.weights.heavy, letterSpacing: 0.8 },
  brand: { gap: Spacing.xs },
  studio: { color: ColorTokens.text.primary, fontSize: Typography.sizes.body, lineHeight: Typography.lineHeights.body, fontWeight: Typography.weights.bold },
  notice: { color: ColorTokens.text.secondary, fontSize: 13, lineHeight: 19 },
  section: { borderTopWidth: Borders.hairline, borderTopColor: ColorTokens.border.divider, paddingTop: Spacing.md, gap: Spacing.md },
  actions: { flexDirection: "row", flexWrap: "wrap", alignItems: "flex-start", gap: Spacing.sm },
  action: { minHeight: Interaction.minimumTouchTarget, maxWidth: "100%", alignSelf: "flex-start", borderRadius: Radii.control, borderWidth: Borders.hairline, borderColor: "transparent", paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, alignItems: "center", justifyContent: "center" },
  primaryAction: { backgroundColor: ColorTokens.accent.primary, minWidth: 136 },
  secondaryAction: { backgroundColor: ColorTokens.surface.inverse, borderColor: ColorTokens.border.strong, minWidth: 136 },
  textAction: { paddingHorizontal: Spacing.sm },
  actionFocused: { borderWidth: 2, borderColor: ColorTokens.interaction.focus },
  actionText: { color: ColorTokens.text.primary, fontSize: 15, lineHeight: 20, fontWeight: Typography.weights.bold },
  primaryActionText: { color: ColorTokens.text.onAccent },
  textActionText: { color: ColorTokens.accent.focus },
  emailNotice: { gap: Spacing.xs },
  messageSection: { borderTopWidth: Borders.hairline, borderTopColor: ColorTokens.border.divider, gap: Spacing.sm },
  disclosure: { minHeight: 48, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: Spacing.sm },
  disclosureText: { color: ColorTokens.text.primary, fontSize: 15, fontWeight: "800" },
  chevron: { color: ColorTokens.accent.focus, fontSize: 20 },
  fields: { gap: Spacing.md, paddingBottom: Spacing.sm },
  fieldRow: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.md },
  contactField: { flexGrow: 1, flexShrink: 1, flexBasis: 180, minWidth: 0, gap: Spacing.xs },
  messageField: { gap: Spacing.xs },
  label: { color: ColorTokens.text.secondary, fontSize: 13, fontWeight: "700" },
  input: {
    minHeight: Interaction.minimumTouchTarget,
    borderRadius: Radii.control,
    borderWidth: Borders.hairline,
    borderColor: ColorTokens.border.default,
    backgroundColor: ColorTokens.surface.inverse,
    color: ColorTokens.text.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: Typography.sizes.body,
  },
  messageInput: { minHeight: 132 },
  send: {
    alignSelf: "flex-start", maxWidth: "100%", minHeight: Interaction.minimumTouchTarget, backgroundColor: ColorTokens.accent.primary,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    borderRadius: Radii.control, justifyContent: "center", alignItems: "center",
  },
  sendText: { color: ColorTokens.text.onAccent, fontWeight: "800", fontSize: 15 },
  description: { color: ColorTokens.text.secondary, fontSize: 14, lineHeight: 20 },
  relatedLinks: { flexDirection: "row", flexWrap: "wrap", columnGap: Spacing.md },
  legalSection: { borderTopWidth: Borders.hairline, borderTopColor: ColorTokens.border.divider, paddingTop: Spacing.xs, gap: Spacing.sm },
  footer: { color: ColorTokens.text.secondary, fontSize: 12, lineHeight: 18 },
  pressed: { opacity: Interaction.pressedOpacity },
});

export default ContactScreen;
