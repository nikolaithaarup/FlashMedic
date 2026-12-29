import React from "react";
import { Feather } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ColorTokens as C } from "../../constants/theme";
import { PrimaryButton } from "./primitives";

type Action = { label: string; onPress: () => void; testID?: string };
export function QuietAction({ label, onPress, testID, icon, iconOnly }: Action & {
  icon: React.ComponentProps<typeof Feather>["name"]; iconOnly?: boolean;
}) {
  return <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={label}
    onPress={onPress} style={({ pressed }) => [styles.link, iconOnly && styles.icon, pressed && styles.pressed]}>
    <Feather name={icon} size={iconOnly ? 21 : 18} color={C.accent.focus} />
    {!iconOnly && <Text style={styles.text}>{label}</Text>}
  </Pressable>;
}

export function TrainingFooter({ label, onPress, testID, disabled, back, secondary }: Action & {
  disabled?: boolean; back?: Action; secondary?: React.ReactNode;
}) {
  return <View style={styles.footer}>
    {back && <QuietAction icon="arrow-left" iconOnly {...back} />}
    {secondary}
    <PrimaryButton testID={testID} label={label} onPress={onPress} disabled={disabled} style={styles.primary}/>
  </View>;
}

const styles = StyleSheet.create({
  footer: { width: "100%", flexDirection: "row", alignItems: "center", justifyContent: "flex-end", gap: 10,
    borderTopColor: C.border.divider, borderTopWidth: StyleSheet.hairlineWidth, paddingVertical: 9 },
  primary: { flex: 1, maxWidth: 480, minHeight: 46, paddingVertical: 8, paddingHorizontal: 10 },
  link: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", gap: 8, minHeight: 44, maxWidth: "100%", paddingHorizontal: 3 },
  icon: { width: 44, justifyContent: "center", alignSelf: "center" },
  text: { flexShrink: 1, fontWeight: "600", color: C.accent.focus, fontSize: 15, lineHeight: 21 },
  pressed: { opacity: .7 },
});
