import { StatusBar } from "expo-status-bar";
import { Feather } from "@expo/vector-icons";
import React, {
  type Dispatch,
  type SetStateAction,
  useCallback,
  useEffect,
  useState,
} from "react";
import { onAuthStateChanged } from "firebase/auth";
import {
  Alert,
  Platform,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import {
  Borders,
  ColorTokens,
  Interaction,
  Radii,
  SemanticStates,
  Spacing,
  Typography,
} from "../../../constants/theme";
import {
  Accordion,
  PrimaryButton,
  Screen,
  SecondaryButton,
  ToolPageHeader,
} from "../../ui/primitives";
import {
  saveStoredProfile,
  type StoredUserProfile,
} from "../../services/userService";
import type { UserProfile } from "./useProfile";
import { useStats } from "../stats/StatsContext";
import { updatePendingWeeklyNickname } from "../../storage/weeklyPendingResults";
import {
  type BackupOwner,
  createProgressBackup,
  parseProgressBackup,
  restoreProgressBackup,
} from "../../storage/progressTransfer";
import { auth } from "../../firebase/firebase";
import { signOutSynapseAccount } from "../../services/synapseAuth";
import { type ProgressSyncState } from "../../sync/progressSync";
import { SynapseEmailLogin } from "./SynapseEmailLogin";

function makeRandomAnonName() {
  const n = Math.floor(1000 + Math.random() * 9000);
  return `Bruger${n}`;
}

function formatActivityDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Tidspunkt ikke tilgængeligt";
  return new Intl.DateTimeFormat("da-DK", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function syncStatusTitle(status: ProgressSyncState["status"]) {
  switch (status) {
    case "synced": return "Synkroniseret";
    case "syncing": return "Synkroniserer";
    case "pending": return "Afventer synkronisering";
    case "offline": return "Offline";
    case "error": return "Synkronisering mislykkedes";
    default: return "Konto forbundet";
  }
}

function syncStatusMessage(state: ProgressSyncState) {
  if (state.status === "synced" && state.lastSyncedAt) {
    return `Opdateret ${formatActivityDate(state.lastSyncedAt)}`;
  }
  if (state.status === "syncing") return "Opdaterer din fremgang…";
  if (state.status === "pending" && !state.pendingCount) return "Afventer bekræftelse fra serveren.";
  if (state.status === "pending") return `${state.pendingCount} ændring${state.pendingCount === 1 ? "" : "er"} afventer.`;
  if (state.status === "offline") return "Fremgangen gemmes på enheden.";
  if (state.status === "error") return "Kontrollér forbindelsen, og prøv igen.";
  return "";
}

type Props = {
  headingFont: number;
  subtitleFont: number;
  buttonFont: number;
  firebaseUid: string | null;
  profile: UserProfile | null;
  setProfile: Dispatch<SetStateAction<UserProfile | null>>;
  onBack: () => void;
  onOpenAdmin?: () => void;
  footer?: React.ReactNode;
};

export default function ProfileScreen({
  firebaseUid,
  profile,
  setProfile,
  onBack,
  onOpenAdmin,
  footer,
}: Props) {
  const [nickname, setNickname] = useState(profile?.nickname ?? "");
  const [focused, setFocused] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [signedInEmail, setSignedInEmail] = useState<string | null>(
    auth.currentUser && !auth.currentUser.isAnonymous
      ? (auth.currentUser.email ?? "SynapsePortal-konto")
      : null,
  );
  const {
    resetPersonalStats,
    progressOwner,
    progressSyncState,
    retryProgressSync,
  } = useStats(profile?.isAnonymous === false ? profile.userId : null);

  const [details, setDetails] = useState(false);
  const [transferBusy, setTransferBusy] = useState(false);
  const [transferError, setTransferError] = useState("");
  const session = useCallback(() => {
    const user = auth.currentUser;
    if (!profile || !profile.isAnonymous && !user) throw Error("Log ind på den rigtige konto først.");
    const owner: BackupOwner = { uid: profile.userId ?? "local-guest", guest: profile.isAnonymous };
    const current = () => auth.currentUser === user &&
      (user ? user.uid === owner.uid && user.isAnonymous === owner.guest : owner.guest && !profile.userId)
      && progressOwner === (owner.guest ? null : owner.uid);
    return { owner, current };
  }, [profile, progressOwner]);

  const syncNeedsAttention = Boolean(signedInEmail && progressOwner && progressOwner === profile?.userId);

  useEffect(() => {
    setNickname(profile?.nickname ?? "");
  }, [profile?.nickname]);

  useEffect(() => onAuthStateChanged(auth, (user) => {
    setSignedInEmail(user && !user.isAnonymous
      ? (user.email ?? "SynapsePortal-konto")
      : null);
  }), []);

  const logout = useCallback(async () => {
    setAuthBusy(true);
    try {
      await signOutSynapseAccount();
      setProfile(null);
      setNickname("");
      setSignedInEmail(null);
      if (Platform.OS === "web") window.location.reload();
    } catch {
      Alert.alert("Kunne ikke logge ud", "Prøv igen om et øjeblik.");
    } finally {
      setAuthBusy(false);
    }
  }, [setProfile]);

  const save = useCallback(async () => {
    const name = nickname.trim();
    if (!name) {
      Alert.alert(
        "Navn mangler",
        "Skriv et kaldenavn (eller nulstil til anonym).",
      );
      return;
    }
    if (!firebaseUid) {
      Alert.alert("Profilen er ikke klar endnu", "Vent et øjeblik og prøv igen.");
      return;
    }

    // A nickname is not an account upgrade. Keep the Firebase identity type.
    const isAnonymous = auth.currentUser?.isAnonymous ?? profile?.isAnonymous ?? true;
    const updated: UserProfile = {
      userId: firebaseUid,
      nickname: name,
      classId: profile?.classId ?? null,
      role: profile?.role ?? null,
      gender: profile?.gender ?? null,
      region: profile?.region ?? null,
      isAnonymous,
    };
    const toStore: StoredUserProfile = {
      userId: firebaseUid,
      nickname: name,
      isAnonymous,
    };
    try {
      if (auth.currentUser?.uid !== firebaseUid) return;
      await saveStoredProfile(toStore);
      if (auth.currentUser?.uid !== firebaseUid) return;
      setProfile(updated);
      Alert.alert("Kaldenavn gemt", "Dit kaldenavn er opdateret.");
    } catch (error) {
      console.warn("Failed to save profile", error);
      Alert.alert(
        "Profilen kunne ikke gemmes",
        "Din eksisterende profil er bevaret. Prøv igen.",
      );
    }
  }, [firebaseUid, nickname, profile, setProfile]);

  const resetLocalProfile = useCallback(() => {
    Alert.alert(
      "Fjern kaldenavn?",
      "Dette erstatter dit lokale kaldenavn med et tilfældigt navn. Din loginstatus og allerede indsendte ranglisteresultater ændres ikke.",
      [
        { text: "Annuller", style: "cancel" },
        {
          text: "Fjern kaldenavn",
          style: "destructive",
          onPress: async () => {
            const newNick = makeRandomAnonName();
            const isAnonymous = auth.currentUser?.isAnonymous ?? profile?.isAnonymous ?? true;
            const next: UserProfile = {
              userId: firebaseUid,
              nickname: newNick,
              classId: profile?.classId ?? null,
              role: profile?.role ?? null,
              gender: profile?.gender ?? null,
              region: profile?.region ?? null,
              isAnonymous,
            };
            try {
              const toStore: StoredUserProfile = {
                userId: firebaseUid,
                nickname: newNick,
                isAnonymous,
              };
              if (!firebaseUid || auth.currentUser?.uid !== firebaseUid) return;
              if (firebaseUid) {
                await updatePendingWeeklyNickname(firebaseUid, newNick);
              }
              if (auth.currentUser?.uid !== firebaseUid) return;
              await saveStoredProfile(toStore);
              if (auth.currentUser?.uid !== firebaseUid) return;
              setProfile(next);
              setNickname(newNick);
              Alert.alert("Kaldenavn fjernet", `Du fortsætter som ${newNick}.`);
            } catch (error) {
              console.warn("Failed to reset profile", error);
              Alert.alert(
                "Profilen kunne ikke nulstilles",
                "Din eksisterende profil er bevaret. Prøv igen.",
              );
            }
          },
        },
      ],
    );
  }, [firebaseUid, profile, setProfile]);

  const exportProgress = useCallback(async () => {
    setTransferError("");
    setTransferBusy(true);
    try {
      const { owner, current } = session();
      const backup = await createProgressBackup(owner, current);
      if (!current()) throw Error("Kontoen er skiftet.");
      const json = JSON.stringify(backup);
      if (Platform.OS === "web") {
        const blob = new Blob([json], { type: "application/json" });
        if (blob.size > 32 * 1024 * 1024) throw Error("Backupfilen er for stor.");
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `flashmedic-backup-${backup.exportedAt.slice(0, 10)}.json`;
        link.click();
        URL.revokeObjectURL(url);
        return;
      }
      await Share.share({
        title: "FlashMedic-backup",
        message: json,
      });
    } catch (error) {
      console.warn("Failed to export FlashMedic progress", error);
      setTransferError("Backup mislykkedes. Tjek din profil og pladsen på enheden.");
    } finally {
      setTransferBusy(false);
    }
  }, [session]);

  const importProgress = useCallback(async () => {
    if (Platform.OS !== "web") return;
    setTransferError("");
    try {
      const { owner, current } = session();
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "application/json,.json";
      const file = await new Promise<File | null>((resolve) => {
        input.oncancel = () => resolve(null);
        input.onchange = () => resolve(input.files?.[0] ?? null);
        input.click();
      });
      if (!file) return;
      setTransferBusy(true);
      if (file.size > 32 * 1024 * 1024) throw Error("Backupfilen er for stor.");
      const backup = parseProgressBackup(await file.text());
      if (backup.schemaVersion === 1 && !window.confirm(
        "Den gamle backup kan kun gendanne ugentlige forsøg med dit konto-id. Ejeren af den øvrige fremgang kan ikke bekræftes. Fortsæt?",
      )) return;
      await restoreProgressBackup(backup, owner, current);
      if (current()) window.location.reload();
    } catch (error) {
      const reason = error instanceof Error && /^(Backupfilen|Kontoen|Denne |Den gamle |Log ind )/.test(error.message)
        ? error.message : "Kontrollér, at filen er en gyldig backup fra denne profil.";
      setTransferError("Import mislykkedes. " + reason);
    } finally {
      setTransferBusy(false);
    }
  }, [session]);

  return (
    <Screen backgroundVariant="quiet" width="wide" footer={footer} keyboardAware testID="flash-settings" contentContainerStyle={styles.content}>
      <StatusBar style="light" />
      <ToolPageHeader
        compact
        backLabel="Tilbage til forsiden"
        onBack={onBack}
        hideBack={Boolean(footer)}
        title="Indstillinger"
      />

      <View style={styles.settingsGrid} testID="flash-settings-layout">
        <View style={styles.mainColumn}>
          <View style={styles.section} testID="flash-settings-account">
            <Text style={styles.sectionLabel}>KONTO</Text>
            <View style={styles.sectionBody}>
              {signedInEmail ? (
                <View style={styles.accountRow}>
                  <Text selectable style={styles.accountEmail}>{signedInEmail}</Text>
                  <SecondaryButton label="Log ud" loading={authBusy} onPress={logout} style={styles.compactButton} />
                </View>
              ) : (
                <>
                  <Text style={styles.cardTitle}>Log ind med e-mail</Text>
                  <Text style={styles.topicMeta}>Fortsæt med dine flashcards på andre enheder. Gæstens fremgang bliver her.</Text>
                  <View style={styles.loginForm}>
                    <SynapseEmailLogin
                      onAuthenticated={({ email, syncConfirmed }) => {
                        setSignedInEmail(email);
                        if (!syncConfirmed) Alert.alert("Logget ind", "Synkronisering afventer.");
                      }}
                    />
                  </View>
                  <Text style={styles.topicMeta}>Du kan også fortsætte som gæst.</Text>
                </>
              )}
              {syncNeedsAttention ? (
                <View style={styles.statusHeader}>
                  <View style={[
                    styles.statusDot,
                    progressSyncState.status === "synced" && styles.statusDotSuccess,
                    (progressSyncState.status === "offline" || progressSyncState.status === "pending") && styles.statusDotWarning,
                    progressSyncState.status === "error" && styles.statusDotError,
                  ]} />
                  <View style={styles.statusCopy}>
                    <Text style={styles.syncTitle}>Flashcards · {syncStatusTitle(progressSyncState.status)}</Text>
                    <Text style={styles.topicMeta}>{syncStatusMessage(progressSyncState)}</Text>
                  </View>
                  {progressSyncState.status === "error" || progressSyncState.status === "offline" ? (
                    <SecondaryButton
                      label="Prøv igen"
                      onPress={() => void retryProgressSync().catch(() => undefined)}
                      style={styles.compactButton}
                    />
                  ) : null}
                </View>
              ) : null}
              {onOpenAdmin && (
                <SecondaryButton
                  label="Administration"
                  testID="flash-settings-admin"
                  onPress={onOpenAdmin}
                  icon={<Feather name="shield" size={18} color={ColorTokens.accent.focus} />}
                  style={styles.compactButton}
                />
              )}
            </View>
          </View>

          <View style={styles.section} testID="flash-settings-profile">
            <Text style={styles.sectionLabel}>PROFIL</Text>
            <View style={styles.sectionBody}>
              <Text style={styles.inputLabel}>Kaldenavn</Text>
              <View style={styles.nameRow}>
                <TextInput
                  accessibilityLabel="Kaldenavn"
                  autoCapitalize="none"
                  onBlur={() => setFocused(false)}
                  onChangeText={setNickname}
                  onFocus={() => setFocused(true)}
                  placeholder="Fx ParamedNick"
                  placeholderTextColor={ColorTokens.text.muted}
                  returnKeyType="done"
                  style={[styles.input, focused && styles.inputFocused]}
                  value={nickname}
                />
                <PrimaryButton label="Gem" onPress={save} style={styles.saveButton} />
              </View>
              <SecondaryButton label="Nulstil kaldenavn" onPress={resetLocalProfile} style={styles.quietButton} />
            </View>
          </View>
        </View>

        <View style={styles.sideColumn}>
          <View style={styles.section} testID="flash-settings-data">
            <Text style={styles.sectionLabel}>DATA & BACKUP</Text>
            <View style={styles.sectionBody}>
              <Text style={styles.topicMeta}>{profile?.isAnonymous
                ? "Gæstens fremgang og backup hører til denne gæsteprofil på enheden."
                : "En backup samler din fremgang og kan kun indlæses på samme konto."}</Text>
              <Accordion title="Hvad bliver gemt?" expanded={details} onToggle={() => setDetails(value => !value)}>
                {signedInEmail ? <Text style={styles.topicMeta}>Status under Konto gælder flashcards og deres fejlliste. Se status for øvelsesresultater i Statistik. Ugens spil sender kun færdige resultater til ranglisten.</Text> : null}
                <Text style={styles.topicMeta}>Spørgsmålsbank, patientforløb, lytteøvelser og gemte pauser ligger på enheden. Teori, VGAS og lægemiddelregning gemmes lokalt, medmindre det enkelte forløb viser bekræftet synkronisering.</Text>
                <Text style={styles.topicMeta}>Gem filen privat. Den er ikke krypteret. Import bevarer dine gemte pauser. Lyd følger ikke med. Lyd, som ikke er hentet på enheden, kræver internet.</Text>
              </Accordion>
              {!!transferError && <Text accessibilityLiveRegion="polite" style={styles.topicMeta}>{transferError}</Text>}
              <View style={styles.actions}>
                <SecondaryButton label="Eksportér backup" disabled={transferBusy || authBusy} onPress={exportProgress} style={styles.compactButton} />
                {Platform.OS === "web" ? <SecondaryButton label="Importér backup" disabled={transferBusy || authBusy} onPress={importProgress} style={styles.compactButton} /> : null}
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>NULSTIL</Text>
            <View style={styles.sectionBody}>
              {confirmReset ? (
                <>
                  <Text style={styles.inputLabel}>Nulstil din statistik for flashcards?</Text>
                  <Text style={styles.topicMeta}>Dette kan ikke fortrydes. Dine øvrige indstillinger ændres ikke.</Text>
                  <View style={styles.actions}>
                    <SecondaryButton label="Bekræft nulstilling" onPress={()=>{resetPersonalStats();setConfirmReset(false);}} style={[styles.compactButton, styles.resetButton]} />
                    <SecondaryButton label="Annullér" onPress={()=>setConfirmReset(false)} style={styles.compactButton} />
                  </View>
                </>
              ) : (
                <SecondaryButton label="Nulstil statistik" onPress={()=>setConfirmReset(true)} style={[styles.compactButton, styles.resetButton]} />
              )}
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: Spacing.xxl },
  settingsGrid: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.xl, alignItems: "flex-start" },
  mainColumn: { flexGrow: 1.15, flexShrink: 1, flexBasis: 360, minWidth: 0, gap: Spacing.xl },
  sideColumn: { flexGrow: 1, flexShrink: 1, flexBasis: 280, minWidth: 0, gap: Spacing.xl },
  section: { gap: Spacing.sm },
  sectionLabel: {
    color: ColorTokens.accent.muted,
    fontSize: Typography.sizes.caption,
    lineHeight: Typography.lineHeights.caption,
    fontWeight: Typography.weights.heavy,
    letterSpacing: 0.8,
  },
  sectionBody: {
    gap: Spacing.sm,
    borderTopWidth: Borders.hairline,
    borderTopColor: ColorTokens.border.divider,
    paddingTop: Spacing.md,
  },
  cardTitle: {
    color: ColorTokens.text.primary,
    fontSize: Typography.sizes.cardTitle,
    lineHeight: Typography.lineHeights.cardTitle,
    fontWeight: Typography.weights.bold,
  },
  accountRow: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: Spacing.sm },
  accountEmail: { color: ColorTokens.text.primary, fontSize: Typography.sizes.body, lineHeight: Typography.lineHeights.body, fontWeight: Typography.weights.bold, flexGrow: 1, flexShrink: 1, flexBasis: 220, minWidth: 0 },
  loginForm: { width: "100%", maxWidth: 360, gap: Spacing.sm, marginTop: Spacing.xs },
  nameRow: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: Spacing.sm, maxWidth: 480 },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.sm, alignItems: "flex-start" },
  compactButton: { alignSelf: "flex-start", minWidth: 92, maxWidth: "100%", paddingHorizontal: Spacing.md },
  saveButton: { alignSelf: "flex-start", minWidth: 84, paddingHorizontal: Spacing.lg },
  quietButton: { alignSelf: "flex-start", backgroundColor: "transparent", paddingHorizontal: Spacing.md, marginTop: Spacing.xs },
  statusHeader: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.sm },
  statusCopy: { flex: 1, minWidth: 0 },
  syncTitle: { color: ColorTokens.text.primary, fontSize: Typography.sizes.label, fontWeight: Typography.weights.bold },
  statusDot: { width: 10, height: 10, borderRadius: 5, marginTop: Spacing.xs, backgroundColor: ColorTokens.accent.muted },
  statusDotSuccess: { backgroundColor: SemanticStates.success.foreground },
  statusDotWarning: { backgroundColor: SemanticStates.warning.foreground },
  statusDotError: { backgroundColor: SemanticStates.danger.foreground },
  topicMeta: { color: ColorTokens.text.secondary, fontSize: Typography.sizes.caption, lineHeight: Typography.lineHeights.caption },
  inputLabel: {
    color: ColorTokens.text.primary,
    fontSize: Typography.sizes.label,
    lineHeight: Typography.lineHeights.label,
    fontWeight: Typography.weights.semibold,
    marginTop: Spacing.xs,
  },
  input: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 210,
    minWidth: 0,
    minHeight: Interaction.minimumTouchTarget,
    borderRadius: Radii.md,
    borderWidth: Borders.hairline,
    borderColor: ColorTokens.border.default,
    backgroundColor: ColorTokens.surface.inverse,
    color: ColorTokens.text.primary,
    fontSize: Typography.sizes.body,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  inputFocused: {
    borderColor: ColorTokens.interaction.focus,
    backgroundColor: ColorTokens.accent.surface,
  },
  resetButton: {
    borderColor: SemanticStates.danger.foreground,
    backgroundColor: "rgba(250,82,82,0.12)",
  },
});
