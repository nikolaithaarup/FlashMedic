import { StatusBar } from "expo-status-bar";
import { Feather } from "@expo/vector-icons";
import React from "react";
import StaticEcg from "../../ui/StaticEcg";
import { HomeBottomBar, DESKTOP_NAV_WIDTH, useDesktopNavigation, type HomeTab } from "../../ui/HomeNavigation";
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
  NavigationCard,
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
  profileNickname: string | null;
  profileIsAnonymous: boolean;
  classLabel: string;
  appLogo: any;
  onOpenProfile: () => void;
  onOpenAdmin?: () => void;
  onOpenWeeklyHome: () => void;
  onOpenWeeklyDev?: () => void;
  onOpenTheory?: () => void;
  onOpenQuestionBank: () => void;
  onOpenFlashcardsHome: () => void;
  onOpenPatientCases: () => void;
  onOpenDrugCalcHome: () => void;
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
  profileNickname,
  profileIsAnonymous,
  onOpenProfile,
  onOpenAdmin,
  onOpenWeeklyHome,
  onOpenWeeklyDev,
  onOpenTheory,
  onOpenQuestionBank,
  onOpenFlashcardsHome,
  onOpenPatientCases,
  onOpenDrugCalcHome,
  onOpenEkgTraining,
  onOpenBloodGasTraining,
}: HomeScreenProps) {
  const { width } = useWindowDimensions();
  const desktop = Platform.OS === "web" && width >= 1100;
  const desktopNav = useDesktopNavigation();
  const groups: {id:string;label:string;modules:{id:string;title:string;onPress:()=>void;color:string;disabled?:boolean;onLongPress?:()=>void}[]}[] = [
    {id:"core",label:"FAGLIG TRÆNING",modules:[
      ...(onOpenTheory?[{id:"theory",title:"Faglig teori",onPress:onOpenTheory,color:ColorTokens.accent.focus}]:[]),
      {id:"flashcards",title:"Flashcards",onPress:onOpenFlashcardsHome,color:ColorTokens.accent.focus},
      {id:"question-bank",title:"Spørgsmålsbank",onPress:onOpenQuestionBank,color:ColorTokens.semantic.success},
      {id:"cases",title:"Patientcases",onPress:onOpenPatientCases,color:ColorTokens.accent.muted},
    ]},
    {id:"specialised",label:"SPECIALISERET TRÆNING",modules:[
      {id:"ekg",title:"EKG-træning",onPress:onOpenEkgTraining,color:ColorTokens.semantic.danger},
      {id:"drug",title:"Lægemiddelregning",onPress:onOpenDrugCalcHome,color:ColorTokens.semantic.warning},
      {id:"vgas",title:"VGAS & CRP",onPress:onOpenBloodGasTraining,color:ColorTokens.accent.default},
    ]},
    {id:"challenges",label:"UDFORDRINGER",modules:[
      {id:"weekly",title:"Ugens udfordringer",onPress:onOpenWeeklyHome,color:ColorTokens.text.secondary,onLongPress:onOpenWeeklyDev},
    ]},
  ];
  const [availableWidth, setAvailableWidth] = React.useState<number | null>(null);
  const layoutWidth = (Platform.OS === "web" && availableWidth !== null ? availableWidth : width) - (desktopNav ? DESKTOP_NAV_WIDTH : 0);
  const isPhone = layoutWidth < 700;
  const twoColumns = layoutWidth >= 900;
  const [labelWidths, setLabelWidths] = React.useState<Record<string, number>>({});
  const navigationLabels = [
    ...(onOpenTheory?["Faglig teori"]:[]), "Flashcards", "Spørgsmålsbank", "Ugens udfordringer", "Lægemiddelregning",
    "EKG-træning", "VGAS & CRP", "Patientcases",
  ];
  // Measure real label widths rather than estimating from character counts.
  const longestLabel = Math.max(0, ...navigationLabels.map((label) => labelWidths[label] ?? 0));
  const horizontalPadding = isPhone ? 20 : 28;
  const availableMenuWidth = Math.max(0, layoutWidth - horizontalPadding * 2 - 24);
  const webButtonWidth = Math.max(0, Math.min(
    420,
    twoColumns ? (availableMenuWidth - 7) / 2 : availableMenuWidth,
    longestLabel > 0 ? Math.max(268, Math.ceil(longestLabel + 96)) : 290,
  ));
  const webMenuWidth = twoColumns ? webButtonWidth * 2 + 7 : webButtonWidth;
  const moduleWidth = twoColumns ? "48%" : "100%";
  const cardWidth = Platform.OS === "web" ? webButtonWidth : moduleWidth;

  const measureTitle = (title: string, measured: number) => {
    if (measured <= 0) return;
    setLabelWidths((current) =>
      Math.abs((current[title] ?? 0) - measured) < 1
        ? current
        : { ...current, [title]: measured },
    );
  };
  const moduleDescriptions: Record<string, string> = {
    theory: "Fag, lektioner og selvvurdering",
    flashcards: "Gentag fag og emner",
    "question-bank": "Forklaringer og eksamenstræning",
    cases: "ABCDE og kliniske beslutninger",
    ekg: "Rytmer og EKG-analyse",
    drug: "Enheder, dosis og infusion",
    vgas: "Blodgas, syre-base og CRP",
    weekly: "Quiz, match og ordspil",
  };
  const desktopGroup = (group: (typeof groups)[number]) => <View key={group.id} testID={"flash-home-group-" + group.id} style={styles.desktopGroup}>
    <SectionHeader compact label={group.label} />
    <MenuGroup items={group.modules.map(module => ({
      id: module.id, title: module.title, description: moduleDescriptions[module.id], accentLine: module.color,
      onPress: module.onPress, disabled: module.disabled, onLongPress: module.onLongPress,
      delayLongPress: module.onLongPress ? 800 : undefined,
    }))} />
  </View>;

  return (
    <Background variant="home">
      <StatusBar style="light" />
      <ContentSafeArea
        style={[styles.safeArea, desktopNav && { flexDirection: "row-reverse" }]}
        onLayout={Platform.OS === "web" ? (event) => {
          const measured = event.nativeEvent.layout.width;
          if (measured > 0) {
            setAvailableWidth((current) =>
              current === null || Math.abs(current - measured) > 1 ? measured : current,
            );
          }
        } : undefined}
      >
        <ScrollView
          style={{flex:1,minHeight:0}}
          contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding, paddingTop: isPhone ? 8 : 12 }, desktop && styles.desktopContent]}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.hero, desktop && styles.desktopHero]}>
            {onOpenAdmin && <Pressable testID="flash-home-admin" accessibilityRole="button"
              accessibilityLabel="Åbn administration" onPress={onOpenAdmin} hitSlop={Spacing.sm}
              style={({ pressed }) => [styles.profileButton, styles.adminButton, pressed && styles.profilePressed]}>
              <Feather name="shield" size={20} color={ColorTokens.accent.focus} />
              {desktop && <Text style={styles.adminText}>Admin</Text>}
            </Pressable>}
            <Pressable
              accessibilityLabel={`Åbn profil for ${profileNickname ?? "Profil"}`}
              accessibilityRole="button"
              hitSlop={Spacing.sm}
              onPress={onOpenProfile}
              style={({ pressed }) => [
                styles.profileButton,
                pressed && styles.profilePressed,
              ]}
            >
              <Feather name="user" size={19} color={ColorTokens.text.primary} />
            </Pressable>
            {desktop ? <View accessible accessibilityLabel="FlashMedic" testID="desktop-home-brand" style={styles.desktopBrand}>
              <Image testID="home-brand-icon" accessibilityElementsHidden resizeMode="cover" source={require("../../../assets/synapse-icon.png")} style={styles.desktopMark} />
              <Image accessibilityElementsHidden resizeMode="contain" source={require("../../../public/icons/flashmedic-wordmark-trim.png")} style={styles.desktopWordmark} />
            </View> : <BrandLockup compact={isPhone} />}
            <Text testID="flash-home-tagline" style={[styles.tagline, desktop && styles.desktopTagline]}>
              Korte øvelser. Skarpere faglighed.
            </Text>
            {!desktop && <StaticEcg color={ColorTokens.accent.focus}/>}
          </View>

          {profileIsAnonymous ? (
            <Pressable
              accessibilityLabel="Log ind med e-mail og synkroniser din fremgang"
              accessibilityRole="button"
              onPress={onOpenProfile}
              style={({ pressed }) => [
                styles.guestLoginAction,
                desktop && styles.desktopNotice,
                pressed && styles.profilePressed,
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
          <View
            testID="flash-home-menu"
            style={{ width: desktop ? "100%" : Platform.OS === "web" ? webMenuWidth : "100%", maxWidth: "100%", alignSelf: "center" }}
          >
            {Platform.OS === "web" && !desktop ? (
              <View
                testID="flash-home-label-measure"
                pointerEvents="none"
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                style={{ position: "absolute", left: 0, top: 0, opacity: 0, alignItems: "flex-start" }}
              >
                {navigationLabels.map((label) => (
                  <Text
                    key={label}
                    numberOfLines={1}
                    onLayout={(event) => measureTitle(label, event.nativeEvent.layout.width)}
                    style={{
                      alignSelf: "flex-start",
                      color: ColorTokens.text.primary,
                      fontSize: Typography.sizes.body,
                      lineHeight: 22,
                      fontWeight: Typography.weights.bold,
                    }}
                  >
                    {label}
                  </Text>
                ))}
              </View>
            ) : null}
            {desktop ? <View style={styles.desktopColumns}>
              <View style={styles.desktopColumn}>{desktopGroup(groups[0])}</View>
              <View style={styles.desktopColumn}>{desktopGroup(groups[1])}{desktopGroup(groups[2])}</View>
            </View> : groups.map(group=><View key={group.id} testID={"flash-home-group-"+group.id}>
              <SectionHeader compact label={group.label} style={styles.trainingHeader}/>
              <View style={styles.destinationList}>
                {group.modules.map(m=><NavigationCard key={m.id} accentLine={m.color} onPress={m.onPress} disabled={m.disabled} onLongPress={m.onLongPress} delayLongPress={m.onLongPress?800:undefined} style={[styles.destinationCard,{width:cardWidth,flexGrow:Platform.OS==="web"?0:1}]} title={m.title}/>)}
              </View>
            </View>)}


          </View>

          <View testID="home-synapsestudio-footer" style={[styles.attribution, desktop && styles.desktopAttribution]}>
            <Text style={styles.partOf}>Part of</Text>
            <Pressable
              accessibilityRole="link"
              accessibilityLabel="Besøg SynapseStudio"
              hitSlop={8}
              onPress={() => { void Linking.openURL("https://synapsestudio.dk"); }}
              style={({ pressed }) => [styles.studioLink, desktop && styles.desktopStudioLink, pressed && { opacity: 0.75 }]}
            >
              <Image
                source={require("../../../assets/synapsestudio-logo-white.png")}
                resizeMode="contain"
                style={[styles.studioLogo, desktop && styles.desktopStudioLogo]}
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
  desktopBrand: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  desktopMark: { width: 64, height: 32 },
  desktopWordmark: { width: 212, height: 32 },
  desktopTagline: { textAlign: "center", marginTop: Spacing.xs },
  desktopNotice: { alignSelf: "flex-start", maxWidth: 460 },
  desktopColumns: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.lg },
  desktopColumn: { flex: 1, minWidth: 0, gap: Spacing.lg },
  desktopGroup: { gap: Spacing.sm },
  desktopAttribution: { flexDirection: "row", justifyContent: "center", gap: Spacing.sm, marginTop: Spacing.lg },
  desktopStudioLink: { minWidth: 120 },
  desktopStudioLogo: { width: 120, height: 32 },
  profileButton: {
    position: "absolute",
    right: 0,
    top: 0,
    zIndex: 2,
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: Radii.control,
    borderWidth: Borders.hairline,
    borderColor: ColorTokens.border.default,
    backgroundColor: ColorTokens.surface.inverse,
  },
  adminButton: { left: 0, right: undefined, width: "auto", minWidth: 44, minHeight: 44, flexDirection: "row", gap: 7, paddingHorizontal: 10 },
  adminText: { color: ColorTokens.text.primary, fontSize: 15, fontWeight: "600" },
  profilePressed: {
    opacity: Interaction.pressedOpacity,
    transform: [{ scale: Interaction.controlPressedScale }],
  },
  hero: {
    width: "100%",
    alignItems: "center",
    paddingTop: 14,
    paddingBottom: 4,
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
  trainingHeader: { marginTop: 12, marginBottom: 7 },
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
  destinationList: {
    width: "100%",
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "stretch",
    gap: 7,
  },
  destinationCard: { minWidth: 0, flexShrink: 1, minHeight: 52 },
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
