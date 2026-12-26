import { StyleSheet } from "react-native";
import { ColorTokens as C } from "../../../constants/theme";

export const s = StyleSheet.create({
  page: { paddingTop: 6, paddingBottom: 22, gap: 10 },
  stack: { gap: 12, minWidth: 0 }, columns: { flexDirection: "row", gap: 24, alignItems: "flex-start" },
  column: { flex: 1, minWidth: 0, gap: 12 },
  row: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 },
  group: { gap: 7 }, flex: { flex: 1, minWidth: 0 },
  title: { color: C.text.primary, fontSize: 21, fontWeight: "700", lineHeight: 27 },
  body: { color: C.text.secondary, fontSize: 16, lineHeight: 23 },
  detail: { color: "#bad3db", fontSize: 14, lineHeight: 20 },
  strong: { color: C.text.primary, fontSize: 16, fontWeight: "600", lineHeight: 22 },
  link: { fontWeight: "600", color: C.accent.focus, fontSize: 15, lineHeight: 21 },
  success: { color: "#79eac3" }, warning: { color: "#ffcf87" },
  footer: { paddingTop: 7, paddingBottom: 10, gap: 6 },
  line: { paddingVertical: 10, gap: 6, borderTopColor: C.border.divider, borderTopWidth: 1 },
  badge: { color: C.accent.focus, fontWeight: "600", fontSize: 13, letterSpacing: .6 },
  choices: { overflow: "hidden", backgroundColor: C.surface.tool, borderRadius: 14 },
  target: { minHeight: 44, justifyContent: "center" },
});
