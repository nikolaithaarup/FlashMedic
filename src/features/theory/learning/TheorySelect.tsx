import React, { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ColorTokens as C, Radii } from "../../../../constants/theme";
import { SetupDialog } from "../../../ui/primitives";

type Props<T extends string> = {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  testID: string;
};

/** The web uses the platform's accessible select (including mobile Safari's
 * picker). Native uses the existing bounded setup dialog with the same choices. */
export function TheorySelect<T extends string>({ label, value, options, onChange, testID }: Props<T>) {
  const [open, setOpen] = useState(false);
  const selected = options.find(option => option.value === value);
  if (Platform.OS === "web") {
    return <View style={s.field}>
      <select aria-label={label} data-testid={testID} value={value}
        onChange={event => {
          const choice = options.find(option => option.value === event.target.value);
          if (choice) onChange(choice.value);
        }} style={{ width: "100%", minHeight: 46, boxSizing: "border-box", padding: "9px 36px 9px 12px",
          border: "1px solid rgba(160,190,203,.25)", borderRadius: 10, appearance: "none", background: "#14262E",
          color: "#E5EFF2", fontFamily: "-apple-system, BlinkMacSystemFont, Segoe UI, sans-serif", fontSize: 16, colorScheme: "dark", cursor: "pointer", textOverflow: "ellipsis" }}>
        {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
      <View pointerEvents="none" style={s.chevron}><Feather name="chevron-down" size={18} color={C.accent.focus} /></View>
    </View>;
  }
  return <View style={s.field}>
    <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={label + ": " + selected?.label}
      accessibilityState={{ expanded: open }} onPress={() => setOpen(true)} style={s.trigger}>
      <Text style={s.value}>{selected?.label}</Text><Feather name="chevron-down" size={18} color={C.accent.focus} />
    </Pressable>
    <SetupDialog visible={open} title={label} onClose={() => setOpen(false)} testID={testID + "-dialog"}>
      {options.map(option => <Pressable key={option.value} accessibilityRole="radio" accessibilityState={{ checked: option.value === value }}
        onPress={() => { onChange(option.value); setOpen(false); }} style={[s.option, value === option.value && s.selected]}>
        <Text style={s.value}>{option.label}</Text>{option.value === value && <Feather name="check" size={18} color={C.accent.focus} />}
      </Pressable>)}
    </SetupDialog>
  </View>;
}
const s = StyleSheet.create({
  field: { flex: 1, minWidth: 0 },
  chevron: { position: "absolute", right: 12, top: 0, bottom: 0, justifyContent: "center" },
  trigger: { minHeight: 46, flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 12,
    paddingVertical: 8, backgroundColor: "#14262E", borderWidth: 1, borderColor: C.border.default, borderRadius: Radii.control },
  value: { flex: 1, minWidth: 0, color: C.text.primary, fontSize: 16, lineHeight: 22 },
  option: { minHeight: 48, paddingVertical: 10, paddingHorizontal: 12, borderRadius: Radii.control, flexDirection: "row", alignItems: "center", gap: 10 },
  selected: { backgroundColor: C.accent.selected },
});
