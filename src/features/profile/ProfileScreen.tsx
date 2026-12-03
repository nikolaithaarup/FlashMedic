import { StatusBar } from "expo-status-bar";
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
  Card,
  PrimaryButton,
  Screen,
  SecondaryButton,
  ToolPageHeader,
} from "../../ui/primitives";
import {
  loadStoredProfile,
  saveStoredProfile,
  type StoredUserProfile,
} from "../../services/userService";
import type { UserProfile } from "./useProfile";
import { useStats } from "../stats/StatsContext";
import { updatePendingWeeklyNickname } from "../../storage/weeklyPendingResults";
import {
  createProgressBackupImportIdentity,
  createProgressBackup,
  parseProgressBackup,
  readProgressBackup,
  restoreProgressBackupDetails,
} from "../../storage/progressTransfer";
import { auth } from "../../firebase/firebase";
import { signOutSynapseAccount } from "../../services/synapseAuth";
import {
  progressOwner,
  progressSync,
  type ProgressSyncState,
} from "../../sync/progressSync";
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
  if (state.status === "pending") return `${state.pendingCount} ændring${state.pendingCount === 1 ? "" : "er"} afventer.`;
  if (state.status === "offline") return "Fremgangen gemmes på enheden.";
  if (state.status === "error") return "Fremgangen er gemt. Prøv igen senere.";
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
  footer?: React.ReactNode;
};

export default function ProfileScreen({
  firebaseUid,
  profile,
  setProfile,
  onBack,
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
    progressSyncState,
    retryProgressSync,
  } = useStats();

  const syncNeedsAttention = Boolean(signedInEmail);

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
    if (!firebaseUid || auth.currentUser?.uid !== firebaseUid) {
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
  }, [firebaseUid, nickname, onBack, profile, setProfile]);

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
            if (!firebaseUid || auth.currentUser?.uid !== firebaseUid) return;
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
              if (firebaseUid) {
                await updatePendingWeeklyNickname(firebaseUid, newNick);
              }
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
    try {
      const user = auth.currentUser;
      const owner = progressOwner(user);
      const [progress, storedProfile] = await Promise.all([
        progressSync.exportProgress(owner), loadStoredProfile(user),
      ]);
      const backup = await createProgressBackup(owner, progress, storedProfile);
      if (progressOwner(auth.currentUser) !== owner) throw new Error("Kontoen er ændret.");
      const json = JSON.stringify(backup, null, 2);
      if (Platform.OS === "web") {
        const blob = new Blob([json], { type: "application/json" });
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
      Alert.alert("Backup mislykkedes", "Dine data er ikke blevet ændret. Prøv igen.");
    }
  }, []);

  const importProgress = useCallback(async () => {
    if (Platform.OS !== "web") return;
    try {
      const owner = progressOwner(auth.currentUser);
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "application/json,.json";
      const file = await new Promise<File | null>((resolve) => {
        input.onchange = () => resolve(input.files?.[0] ?? null);
        input.click();
      });
      if (!file) return;
      const backup = parseProgressBackup(await file.text());
      if (progressOwner(auth.currentUser) !== owner) throw new Error("Kontoen er ændret.");
      const ownedBackup = readProgressBackup(backup, owner);
      await progressSync.importProgress(owner, ownedBackup.progress, createProgressBackupImportIdentity(backup));
      await restoreProgressBackupDetails(owner, ownedBackup);
      if (progressOwner(auth.currentUser) === owner) window.location.reload();
    } catch (error) {
      console.warn("Failed to import FlashMedic progress", error);
      Alert.alert(
        "Backup kunne ikke importeres",
        error instanceof Error ? error.message : "Filen er ugyldig.",
      );
    }
  }, []);

  return (
    <Screen width="reading" footer={footer} keyboardAware testID="flash-settings">
      <StatusBar style="light" />
      <ToolPageHeader
        backLabel="Tilbage til forsiden"
        onBack={onBack}
        hideBack={Boolean(footer)}
        title="Indstillinger"
      />

      {!signedInEmail ? (
        <>
          <Text style={styles.sectionLabel}>KONTO</Text>
          <Card variant="subtle" style={styles.profileCard}>
            <Text style={styles.cardTitle}>Log ind med e-mail</Text>
            <Text style={styles.topicMeta}>Gem din fremgang, og fortsæt på andre enheder.</Text>
            <SynapseEmailLogin
              onAuthenticated={({ email, syncConfirmed }) => {
                setSignedInEmail(email);
                if (!syncConfirmed) Alert.alert("Logget ind", "Synkronisering afventer.");
              }}
            />
            <Text style={styles.topicMeta}>Du kan også fortsætte som gæst.</Text>
          </Card>
        </>
      ) : null}

      {signedInEmail ? <><Text style={styles.sectionLabel}>KONTO</Text><Card variant="subtle" style={styles.profileCard}><Text style={styles.cardTitle}>{signedInEmail}</Text><SecondaryButton label="Log ud" loading={authBusy} onPress={logout}/></Card></> : null}
      {syncNeedsAttention ? (
        <Card variant="subtle" style={styles.syncNotice}>
          <View style={styles.statusHeader}>
            <View style={[
              styles.statusDot,
              progressSyncState.status === "synced" && styles.statusDotSuccess,
              (progressSyncState.status === "offline" || progressSyncState.status === "pending") && styles.statusDotWarning,
              progressSyncState.status === "error" && styles.statusDotError,
            ]} />
            <View style={styles.statusCopy}>
              <Text style={styles.syncTitle}>{syncStatusTitle(progressSyncState.status)}</Text>
              <Text style={styles.topicMeta}>{syncStatusMessage(progressSyncState)}</Text>
            </View>
            {progressSyncState.status === "error" || progressSyncState.status === "offline" ? (
              <SecondaryButton
                label="Prøv igen"
                onPress={() => void retryProgressSync().catch(() => undefined)}
                style={styles.retryButton}
              />
            ) : null}
          </View>
        </Card>
      ) : null}

      <Text style={styles.sectionLabel}>PROFIL</Text>
      <Card variant="subtle" style={styles.profileCard}>
          <Text style={styles.inputLabel}>Kaldenavn</Text>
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
          <PrimaryButton label="Gem" onPress={save} />
          <SecondaryButton label="Nulstil kaldenavn" onPress={resetLocalProfile} />
      </Card>
      <Text style={styles.sectionLabel}>DATA & BACKUP</Text>
      <Card variant="subtle" style={styles.profileCard}>
        <Text style={styles.topicMeta}>Gem eller flyt din læringsfremgang.</Text>
        <SecondaryButton label="Eksportér backup" onPress={exportProgress} />
        {Platform.OS === "web" ? <SecondaryButton label="Importér backup" onPress={importProgress} /> : null}
      </Card>
      <Text style={styles.sectionLabel}>NULSTIL</Text>
      <Card variant="subtle" style={styles.profileCard}>
        {confirmReset ? <>
          <Text style={styles.inputLabel}>Nulstil din personlige svarstatistik?</Text>
          <Text style={styles.topicMeta}>Dette kan ikke fortrydes. Dine øvrige indstillinger ændres ikke.</Text>
          <SecondaryButton label="Bekræft nulstilling" onPress={()=>{resetPersonalStats();setConfirmReset(false);}} style={styles.resetButton}/>
          <SecondaryButton label="Annullér" onPress={()=>setConfirmReset(false)}/>
        </> : <SecondaryButton label="Nulstil statistik" onPress={()=>setConfirmReset(true)} style={styles.resetButton}/>}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sectionLabel: {
    color: ColorTokens.accent.muted,
    fontSize: Typography.sizes.caption,
    lineHeight: Typography.lineHeights.caption,
    fontWeight: Typography.weights.heavy,
    letterSpacing: 0.8,
    marginTop: Spacing.lg,
    marginBottom: Spacing.xs,
  },
  profileCard: { gap: Spacing.sm, marginBottom: Spacing.md },
  cardTitle: {
    color: ColorTokens.text.primary,
    fontSize: Typography.sizes.cardTitle,
    lineHeight: Typography.lineHeights.cardTitle,
    fontWeight: Typography.weights.bold,
  },
  statusHeader: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.sm },
  statusCopy: { flex: 1 },
  syncNotice: { marginBottom: Spacing.md },
  syncTitle: { color: ColorTokens.text.primary, fontSize: Typography.sizes.label, fontWeight: Typography.weights.bold },
  retryButton: { minWidth: 96 },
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
  inputHelp: {
    color: ColorTokens.text.secondary,
    fontSize: Typography.sizes.caption,
    lineHeight: Typography.lineHeights.caption,
    marginBottom: Spacing.xs,
  },
  resetButton: {
    borderColor: SemanticStates.danger.foreground,
    backgroundColor: "rgba(250,82,82,0.12)",
  },
});
