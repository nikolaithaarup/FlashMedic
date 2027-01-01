import { StatusBar } from "expo-status-bar";
import { Feather } from "@expo/vector-icons";
import React from "react";
import StaticEcg from "../../ui/StaticEcg";
import { pressMotion, useReducedMotionPreference } from "../../ui/motion";
import { HOME_NAVIGATION_ICONS, NAVIGATION_ICON_COLOR } from "../../ui/navigationIcons";
import { HomeBottomBar, useDesktopNavigation, type HomeTab } from "../../ui/HomeNavigation";
import {
  Image,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  Borders,
  ColorTokens,
  Interaction,
  Radii,
  Spacing,
  Typography,
} from "../../../constants/theme";
import {
  Background,
  BrandLockup,
  MenuGroup,
  type MenuItem,
  SectionHeader,
} from "../../ui/primitives";

type HomeScreenProps = {
  onSelectTab: (tab:HomeTab)=>void;
  onResume?: () => void;
  onDiscardResume?: () => void;
  resumeError?: boolean;
  headingFont: number;
  subtitleFont: number;
  loadingCards: boolean;
  loadError: string | null;
  onRetryContent?: () => void;
  profileIsAnonymous: boolean;
  classLabel: string;
  appLogo: any;
  onOpenProfile: () => void;
  onOpenAdmin?: () => void;
  onOpenWeeklyHome: () => void;
  onOpenWeeklyDev?: () => void;
  onOpenSkills?: () => void;
  onOpenTheory?: () => void;
  onOpenQuestionBank: () => void;
  onOpenFlashcardsHome: () => void;
  onOpenPatientCases: () => void;
  onOpenDrugCalcHome: () => void;
  onOpenAuscultation?: () => void;
  onOpenEkgTraining: () => void;
  onOpenBloodGasTraining: () => void;
};

// Web safe areas are already applied in app/+html.tsx.
// Native screens still use react-native-safe-area-context.
const ContentSafeArea = Platform.OS === "web" ? View : SafeAreaView;

export default function HomeScreen({
  onSelectTab,
  onResume,
  onDiscardResume,
  resumeError,
  subtitleFont: _subtitleFont,
  loadingCards,
  loadError,
  onRetryContent,
  profileIsAnonymous,
  onOpenProfile,
  onOpenAdmin,
  onOpenWeeklyHome,
  onOpenWeeklyDev,
  onOpenSkills,
  onOpenTheory,
  onOpenQuestionBank,
  onOpenFlashcardsHome,
  onOpenPatientCases,
  onOpenDrugCalcHome,
  onOpenAuscultation,
  onOpenEkgTraining,
  onOpenBloodGasTraining,
}: HomeScreenProps) {
  const { width, height } = useWindowDimensions();
  const reducedMotion = useReducedMotionPreference();
  const desktop = Platform.OS === "web" && width >= 1100;
  const desktopNav = useDesktopNavigation();
  const twoColumns = width >= 900;
  const isPhone = width < 700;
  const horizontalPadding = isPhone ? Spacing.md : Spacing.xl;
  const adminShortcut = Boolean(onOpenAdmin && !profileIsAnonymous);
  const accountLabel = adminShortcut ? "Administration" : "Profil";
  const [accountTooltip, setAccountTooltip] = React.useState(false);

  function destination(
    id: keyof typeof HOME_NAVIGATION_ICONS,
    title: string,
    description: string,
    onPress: () => void,
    onLongPress?: () => void,
  ): MenuItem {
    return {
      id, title, description: desktop ? description : undefined, onPress, onLongPress,
      delayLongPress: onLongPress ? 800 : undefined,
      leadingIcon: <Feather testID={"home-nav-icon-" + id} name={HOME_NAVIGATION_ICONS[id]}
        size={20} color={NAVIGATION_ICON_COLOR} accessible={false} />,
    };
  }

  const groups = [
    { id: "core", label: "FAGLIG TRÆNING", items: [
      ...(onOpenTheory ? [destination("theory", "Faglig teori", "Fag, lektioner og selvvurdering", onOpenTheory)] : []),
      destination("flashcards", "Flashcards", "Gentag fag og emner", onOpenFlashcardsHome),
      destination("question-bank", "Spørgsmålsbank", "Forklaringer og eksamenstræning", onOpenQuestionBank),
      destination("cases", "Patientcases", "ABCDE og kliniske beslutninger", onOpenPatientCases),
      ...(onOpenSkills ? [destination("skills", "Skillsstationer", "Mundtlig træning og praktik med vejleder", onOpenSkills)] : []),
    ] },
    { id: "specialised", label: "SPECIALISERET TRÆNING", items: [
      destination("ekg", "EKG-træning", "Rytmer og EKG-analyse", onOpenEkgTraining),
      ...(onOpenAuscultation ? [destination("auscultation", "Auskultationstræner", "Lunge- og hjertelyde", onOpenAuscultation)] : []),
      destination("drug", "Lægemiddelregning", "Enheder, dosis og infusion", onOpenDrugCalcHome),
      destination("vgas", "VGAS & CRP", "Blodgas, syre-base og CRP", onOpenBloodGasTraining),
    ] },
    { id: "challenges", label: "UDFORDRINGER", items: [
      destination("weekly", "Ugens udfordringer", "Quiz, match og ordspil", onOpenWeeklyHome, onOpenWeeklyDev),
    ] },
  ].map(({ id, label, items }) => (
    <View key={id} testID={"flash-home-group-" + id}>
      <SectionHeader compact label={label} style={styles.trainingHeader} />
      <MenuGroup items={items} />
    </View>
  ));

  return (
    <Background variant="home">
      <StatusBar style="light" />
      <ContentSafeArea
        style={[styles.safeArea, desktopNav && { flexDirection: "row-reverse" }]}
      >
        <ScrollView
          style={{flex:1,minHeight:0}}
          contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding, paddingTop: isPhone ? 8 : 12 }, desktop && styles.desktopContent]}
          showsVerticalScrollIndicator={false}
        >
          <View testID="flash-home-header" style={[styles.hero, desktop && styles.desktopHero]}>
            {!profileIsAnonymous && <View style={styles.accountSlot}>
              <Pressable
                testID={adminShortcut ? "flash-home-admin" : "flash-home-profile"}
                accessibilityRole="button"
                accessibilityLabel={accountLabel}
                accessibilityHint={adminShortcut ? "Åbn administration" : "Åbn profil"}
                onPress={adminShortcut ? onOpenAdmin : onOpenProfile}
                onHoverIn={() => setAccountTooltip(true)}
                onHoverOut={() => setAccountTooltip(false)}
                onFocus={() => setAccountTooltip(true)}
                onBlur={() => setAccountTooltip(false)}
                style={({pressed}) => [styles.accountButton, pressed && styles.actionPressed, pressMotion(pressed, reducedMotion)]}
              >
                <Feather name={adminShortcut ? "shield" : "user"} size={20} color={adminShortcut ? ColorTokens.accent.focus : NAVIGATION_ICON_COLOR} accessible={false}/>
              </Pressable>
              {accountTooltip && <View testID="flash-home-account-tooltip" pointerEvents="none" style={styles.accountTooltip}><Text style={styles.accountTooltipText}>{accountLabel}</Text></View>}
            </View>}
            <BrandLockup compact={isPhone} testID={desktop ? "desktop-home-brand" : "mobile-home-brand"} />
            <Text testID="flash-home-tagline" style={[styles.tagline, desktop && styles.desktopTagline]}>
              Korte øvelser. Skarpere faglighed.
            </Text>
            {!desktop && height >= 860 && <StaticEcg color={ColorTokens.accent.focus}/>}
          </View>

          {profileIsAnonymous ? (
            <Pressable
              accessibilityLabel="Log ind med e-mail og synkroniser din fremgang"
              accessibilityRole="button"
              onPress={onOpenProfile}
              style={({ pressed }) => [
                styles.guestLoginAction,
                desktop && styles.desktopNotice,
                pressed && styles.actionPressed,
                pressMotion(pressed, reducedMotion),
              ]}
            >
              <Feather name="cloud" size={20} color={ColorTokens.accent.focus} />
              <View style={styles.guestLoginCopy}>
                <Text style={styles.guestLoginTitle}>Log ind med e-mail</Text>
                <Text style={styles.guestLoginHint}>Gem din fremgang på tværs af enheder</Text>
              </View>
              <Feather name="chevron-right" size={20} color={ColorTokens.text.secondary} />
            </Pressable>
          ) : null}

          {loadingCards ? (
            <View style={styles.statusSurface}>
              <Text style={styles.statusText}>Henter kort…</Text>
            </View>
          ) : loadError ? (
            <View style={[styles.statusSurface, styles.errorSurface]}>
              <Text accessibilityLiveRegion="polite" style={styles.errorText}>{loadError}</Text>
              {onRetryContent ? <Pressable accessibilityRole="button" onPress={onRetryContent} style={{ minHeight: 44, justifyContent: "center" }}><Text style={{ color: ColorTokens.accent.focus, fontWeight: "700" }}>Prøv igen</Text></Pressable> : null}
            </View>
          ) : null}

          {onResume ? <Pressable accessibilityRole="button" onPress={onResume} style={[styles.guestLoginAction, desktop && styles.desktopNotice]}><Feather name="play-circle" size={20} color={ColorTokens.accent.focus}/><View style={styles.guestLoginCopy}><Text style={styles.guestLoginTitle}>Fortsæt træning</Text><Text style={styles.guestLoginHint}>Fortsæt hvor du slap</Text></View><Feather name="chevron-right" size={20} color={ColorTokens.text.secondary}/></Pressable> : null}
          {onDiscardResume ? <Pressable accessibilityRole="button" onPress={onDiscardResume} style={{ minHeight: 44, alignSelf: desktop ? "flex-start" : "center", justifyContent: "center" }}><Text style={styles.guestLoginHint}>Fjern gemt træning</Text></Pressable> : null}
          {resumeError ? <Text accessibilityLiveRegion="polite" style={styles.statusText}>Gemt træning kunne ikke indlæses eller gemmes på denne enhed.</Text> : null}
          <View testID="flash-home-menu" style={twoColumns ? styles.columns : styles.singleColumn}>
            {twoColumns ? <>
              <View style={styles.column}>{groups[0]}</View>
              <View style={styles.column}>{groups[1]}{groups[2]}</View>
            </> : groups}
          </View>

          <View testID="home-synapsestudio-footer" style={[styles.attribution, desktop && styles.desktopAttribution]}>
            <Text style={styles.partOf}>Part of</Text>
            <Pressable
              accessibilityRole="link"
              accessibilityLabel="Besøg SynapseStudio"
              hitSlop={8}
              onPress={() => { void Linking.openURL("https://synapsestudio.dk"); }}
              style={({ pressed }) => [styles.studioLink, pressed && { opacity: 0.75 }]}
            >
              <Image
                source={require("../../../assets/synapsestudio-logo-white.png")}
                resizeMode="contain"
                style={styles.studioLogo}
              />
            </Pressable>
          </View>
        </ScrollView>
        <HomeBottomBar active="home" onSelect={onSelectTab}/>
      </ContentSafeArea>
    </Background>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, width: "100%", minWidth: 0 },
  content: {
    width: "100%",
    maxWidth: 1120,
    alignSelf: "center",
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  desktopContent: { maxWidth: 1280, paddingTop: Spacing.lg },
  desktopHero: { alignItems: "center", paddingTop: 0, paddingBottom: Spacing.md, marginBottom: Spacing.sm },
  desktopTagline: { textAlign: "center", marginTop: Spacing.xs },
  desktopNotice: { alignSelf: "flex-start", maxWidth: 460 },
  singleColumn: { width: "100%", maxWidth: 520, alignSelf: "center", gap: Spacing.md },
  columns: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.lg },
  column: { flex: 1, minWidth: 0, gap: Spacing.lg },
  desktopAttribution: { marginTop: Spacing.lg },
  accountSlot: { position: "absolute", right: 0, top: 0, zIndex: 2 },
  accountButton: {
    width: Interaction.minimumTouchTarget,
    height: Interaction.minimumTouchTarget,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: Radii.md,
  },
  accountTooltip: {
    position: "absolute", right: 0, top: Interaction.minimumTouchTarget,
    paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs,
    borderRadius: Radii.sm, backgroundColor: ColorTokens.surface.toolElevated,
    borderColor: ColorTokens.border.divider, borderWidth: Borders.hairline,
  },
  accountTooltipText: { color: ColorTokens.text.primary, fontSize: Typography.sizes.caption },
  actionPressed: {
    opacity: Interaction.pressedOpacity,
  },
  hero: {
    width: "100%",
    alignItems: "center",
    paddingTop: 0,
    paddingBottom: Spacing.sm,
    gap: 0,
  },
  tagline: {
    marginTop: -3,
    textAlign: "center",
    color: ColorTokens.text.secondary,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "500",
  },
  guestLoginAction: {
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
    minHeight: Interaction.minimumTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.sm,
    borderBottomWidth: Borders.hairline,
    borderBottomColor: ColorTokens.border.divider,
    marginBottom: Spacing.sm,
  },
  guestLoginCopy: { flex: 1, minWidth: 0 },
  guestLoginTitle: {
    color: ColorTokens.text.primary,
    fontSize: Typography.sizes.label,
    lineHeight: Typography.lineHeights.label,
    fontWeight: Typography.weights.semibold,
  },
  guestLoginHint: {
    color: ColorTokens.text.secondary,
    fontSize: Typography.sizes.caption,
    lineHeight: Typography.lineHeights.caption,
  },
  trainingHeader: { marginTop: 0, marginBottom: Spacing.xs },
  statusSurface: {
    borderRadius: Radii.md,
    borderWidth: Borders.hairline,
    borderColor: ColorTokens.border.default,
    backgroundColor: ColorTokens.surface.subtle,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  errorSurface: { borderColor: ColorTokens.semantic.danger },
  statusText: { color: ColorTokens.text.secondary, textAlign: "center" },
  errorText: { color: ColorTokens.text.primary, textAlign: "center" },
  attribution: {
    alignItems: "center",
    gap: 0,
    marginTop: Spacing.xl,
  },
  partOf: {
    color: ColorTokens.text.secondary,
    fontSize: 11,
    lineHeight: 16,
    letterSpacing: 1.1,
    fontWeight: "600",
    textAlign: "center",
  },
  studioLink: {
    minHeight: 44,
    minWidth: 164,
    alignItems: "center",
    justifyContent: "center",
  },
  studioLogo: { width: 164, height: 44 },
});
