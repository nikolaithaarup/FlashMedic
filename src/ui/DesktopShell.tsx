import { Feather } from "@expo/vector-icons";
import React, { type ComponentProps, type ReactNode } from "react";
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
  useWindowDimensions,
} from "react-native";

import { ColorTokens } from "../../constants/theme";
import { THEORY_ENABLED } from "../features/theory/availability";
import { createLatestNavigationGuard, createNavigationGuardRegistry, type NavigationGuard } from "./navigationGuards";

export type DesktopDestination =
  | "home" | "skills" | "theory" | "flashcards" | "qbank" | "cases"
  | "ekg" | "drug" | "vgas" | "challenges"
  | "stats" | "settings" | "contact";

export type DesktopShellProps = {
  children: ReactNode;
  enabled: boolean;
  active: DesktopDestination;
  focused?: boolean;
  skillsEnabled?: boolean;
  onNavigate: (destination: DesktopDestination) => void;
};

type ShellContext = {
  isActive: boolean;
  compact: boolean;
  registerTrainingFocus: () => () => void;
  registerNavigationGuard: (guard: NavigationGuard) => () => void;
};

const noop = () => {};
const DesktopShellContext = React.createContext<ShellContext>({
  isActive: false,
  compact: false,
  registerTrainingFocus: () => noop,
  registerNavigationGuard: () => noop,
});

/** Whether the shared desktop frame already supplies navigation and its width. */
export function useDesktopShell() {
  return React.useContext(DesktopShellContext);
}

/** Register once per mounted screen while reading its latest game state. */
export function useDesktopNavigationGuard(requestExit: NavigationGuard) {
  const { registerNavigationGuard } = useDesktopShell();
  const latest = React.useRef(createLatestNavigationGuard(requestExit)).current;
  React.useLayoutEffect(() => { latest.update(requestExit); }, [latest, requestExit]);
  React.useEffect(() => registerNavigationGuard(latest.request), [registerNavigationGuard, latest]);
}

type DestinationItem = {
  id: DesktopDestination;
  label: string;
  icon: ComponentProps<typeof Feather>["name"];
};

const home: DestinationItem = { id: "home", label: "Hjem", icon: "home" };
const groups: readonly { id: string; label: string; items: readonly DestinationItem[] }[] = [
  {
    id: "theory", label: "Faglig træning",
    items: [
      { id: "skills", label: "Skillsstationer", icon: "check-square" },
      { id: "theory", label: "Faglig teori", icon: "book-open" },
      { id: "flashcards", label: "Flashcards", icon: "layers" },
      { id: "qbank", label: "Spørgsmålsbank", icon: "help-circle" },
      { id: "cases", label: "Patientcases", icon: "clipboard" },
    ],
  },
  {
    id: "ekg", label: "Specialiseret træning",
    items: [
      { id: "ekg", label: "EKG", icon: "activity" },
      { id: "drug", label: "Lægemiddelregning", icon: "sliders" },
      { id: "vgas", label: "VGAS & CRP", icon: "droplet" },
    ],
  },
];
const challenges: DestinationItem = { id: "challenges", label: "Udfordringer", icon: "award" };
const utilities: readonly DestinationItem[] = [
  { id: "stats", label: "Statistik", icon: "bar-chart-2" },
  { id: "settings", label: "Indstillinger", icon: "settings" },
  { id: "contact", label: "Kontakt", icon: "message-circle" },
];

const EXPANDED_WIDTH = 224;
const COMPACT_WIDTH = 72;
const brandMark = require("../../assets/synapse-icon.png");
type Tooltip = { label: string; top: number };
type ShowTooltip = (label: string, target: View | null) => void;

function NavigationButton({
  item, compact, selected, onNavigate, showTooltip, hideTooltip,
}: {
  item: DestinationItem;
  compact: boolean;
  selected: boolean;
  onNavigate: (destination: DesktopDestination) => void;
  showTooltip: ShowTooltip;
  hideTooltip: (label?: string) => void;
}) {
  const ref = React.useRef<View>(null);
  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  React.useEffect(() => {
    if (compact && (hovered || focused)) showTooltip(item.label, ref.current);
    else hideTooltip(item.label);
    return () => hideTooltip(item.label);
  }, [compact, hovered, focused, item.label, showTooltip, hideTooltip]);
  const color = selected ? ColorTokens.accent.focus : ColorTokens.text.secondary;

  return (
    <Pressable
      ref={ref}
      testID={"desktop-nav-" + item.id}
      accessibilityRole="button"
      accessibilityLabel={item.label}
      accessibilityState={{ selected }}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      onPress={() => { hideTooltip(); onNavigate(item.id); }}
      style={({ pressed }) => [
        styles.navButton,
        compact && styles.compactButton,
        {
          backgroundColor: selected ? ColorTokens.accent.selected : hovered ? ColorTokens.surface.accent : "transparent",
          borderLeftColor: selected ? ColorTokens.accent.focus : "transparent",
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <Feather name={item.icon} size={19} color={color} accessible={false} />
      {!compact && <Text numberOfLines={1} style={[styles.navLabel, { color, fontWeight: selected ? "700" : "500" }]}>{item.label}</Text>}
    </Pressable>
  );
}

/** Persistent desktop navigation. Mobile/native retain their existing layouts. */
export function DesktopShell({ children, enabled, active, skillsEnabled = false, focused = false, onNavigate }: DesktopShellProps) {
  const { width, height } = useWindowDimensions();
  const isActive = Platform.OS === "web" && enabled && width >= 1100;
  const focusRegistrations = React.useRef(new Set<symbol>());
  const navigationGuards = React.useRef(createNavigationGuardRegistry());
  const [screenFocusCount, setScreenFocusCount] = React.useState(0);
  const trainingFocused = focused || screenFocusCount > 0;
  const [manualCompact, setManualCompact] = React.useState<boolean | null>(null);
  const compact = manualCompact ?? trainingFocused;
  const railWidth = compact ? COMPACT_WIDTH : EXPANDED_WIDTH;
  const frame = React.useRef<View>(null);
  const toggle = React.useRef<View>(null);
  const [tooltip, setTooltip] = React.useState<Tooltip | null>(null);
  const tooltipRequest = React.useRef(0);
  const tooltipLabel = React.useRef<string | null>(null);

  const registerTrainingFocus = React.useCallback(() => {
    const registration = Symbol("screen-training");
    focusRegistrations.current.add(registration);
    setScreenFocusCount(focusRegistrations.current.size);
    return () => {
      if (focusRegistrations.current.delete(registration)) setScreenFocusCount(focusRegistrations.current.size);
    };
  }, []);
  const registerNavigationGuard = React.useCallback((guard: NavigationGuard) => navigationGuards.current.register(guard), []);
  const navigate = React.useCallback((destination: DesktopDestination) => {
    navigationGuards.current.request(() => onNavigate(destination));
  }, [onNavigate]);

  const hideTooltip = React.useCallback((label?: string) => {
    if (label && tooltipLabel.current !== label) return;
    tooltipRequest.current += 1;
    tooltipLabel.current = null;
    setTooltip(current => !label || current?.label === label ? null : current);
  }, []);

  const showTooltip = React.useCallback<ShowTooltip>((label, target) => {
    if (!isActive || !compact || !target || !frame.current) return;
    const request = ++tooltipRequest.current;
    tooltipLabel.current = label;
    frame.current.measureInWindow((_x, frameTop) => {
      target.measureInWindow((_left, top, _width, buttonHeight) => {
        if (tooltipRequest.current !== request) return;
        setTooltip({ label, top: Math.max(8, Math.min(height - 44, top - frameTop + (buttonHeight - 34) / 2)) });
      });
    });
  }, [isActive, compact, height]);

  // Each destination/training phase starts with its useful default. A manual
  // toggle lasts for the current phase and never hides the destination controls.
  React.useEffect(() => {
    setManualCompact(null);
    hideTooltip();
  }, [active, trainingFocused, hideTooltip]);
  React.useEffect(() => { hideTooltip(); }, [isActive, compact, width, height, hideTooltip]);

  const context = React.useMemo<ShellContext>(() => ({
    isActive,
    compact: isActive && compact,
    registerTrainingFocus,
    registerNavigationGuard,
  }), [isActive, compact, registerTrainingFocus, registerNavigationGuard]);
  const toggleLabel = compact ? "Udvid sidemenu" : "Komprimér sidemenu";
  const navigationItem = (item: DestinationItem) => (
    <NavigationButton key={item.id} item={item} compact={compact} selected={active === item.id}
      onNavigate={navigate} showTooltip={showTooltip} hideTooltip={hideTooltip} />
  );

  if (Platform.OS !== "web") return <DesktopShellContext.Provider value={context}>{children}</DesktopShellContext.Provider>;

  // Transparent web wrappers preserve the mounted lesson/session when a window
  // crosses the desktop breakpoint; below it they add no layout boxes.
  return (
    <DesktopShellContext.Provider value={context}>
      <View ref={frame} testID={isActive ? "desktop-shell" : undefined} style={isActive ? styles.frame : styles.contents}>
        {isActive && <View testID="flash-desktop-navigation" role="navigation" accessibilityLabel="Hovednavigation"
          style={[styles.rail, { width: railWidth }]}>
          <View style={[styles.brand, compact && styles.compactBrand]}>
            <Image source={brandMark} resizeMode="cover" style={styles.brandMark} accessible={false} />
            {!compact && <Text style={styles.brandName}>FlashMedic</Text>}
            <Pressable
              ref={toggle}
              testID="desktop-nav-toggle"
              accessibilityRole="button"
              accessibilityLabel={toggleLabel}
              accessibilityState={{ expanded: !compact }}
              onFocus={() => showTooltip(toggleLabel, toggle.current)}
              onBlur={() => hideTooltip(toggleLabel)}
              onHoverIn={() => showTooltip(toggleLabel, toggle.current)}
              onHoverOut={() => hideTooltip(toggleLabel)}
              onPress={() => { hideTooltip(); setManualCompact(!compact); }}
              style={({ pressed }) => [styles.toggle, { backgroundColor: pressed ? ColorTokens.accent.surface : "transparent" }]}
            >
              <Feather name={compact ? "chevrons-right" : "chevrons-left"} size={18} color={ColorTokens.text.secondary} accessible={false} />
            </Pressable>
          </View>
          <ScrollView testID="desktop-nav-scroll" style={styles.navScroll} contentContainerStyle={styles.navContents}
            onScroll={() => hideTooltip()} scrollEventThrottle={16} showsVerticalScrollIndicator={false}>
            {navigationItem(home)}
            {groups.map(group => <View key={group.label} style={styles.group}>
              {compact ? <View style={styles.compactDivider} /> : <Text testID={"desktop-nav-group-"+group.id} style={styles.groupLabel}>{group.label}</Text>}
              {group.items.filter(item => (THEORY_ENABLED || item.id !== "theory") && (skillsEnabled || item.id !== "skills")).map(navigationItem)}
            </View>)}
            <View style={styles.challengeGroup}>{navigationItem(challenges)}</View>
            <View style={styles.utilities}>{utilities.map(navigationItem)}</View>
          </ScrollView>
        </View>}
        <View testID={isActive ? "desktop-shell-body" : undefined} style={isActive ? styles.body : styles.contents}>
          {children}
        </View>
        {isActive && compact && tooltip && <View pointerEvents="none" testID="desktop-nav-tooltip"
          style={[styles.tooltip, { left: railWidth + 8, top: tooltip.top }]}>
          <Text style={styles.tooltipText}>{tooltip.label}</Text>
        </View>}
      </View>
    </DesktopShellContext.Provider>
  );
}

const styles = StyleSheet.create({
  frame: {
    flexDirection: "row",
    width: "100%",
    minWidth: 0,
    minHeight: 0,
    flexShrink: 0,
    backgroundColor: ColorTokens.background.base,
    height: "calc(100dvh - var(--fm-safe-top, 0px) - var(--fm-safe-bottom, 0px))",
    overflow: "hidden",
  } as unknown as ViewStyle,
  contents: { display: "contents" } as unknown as ViewStyle,
  rail: {
    flexShrink: 0,
    minHeight: 0,
    height: "100%",
    borderRightWidth: 1,
    borderRightColor: ColorTokens.border.divider,
    backgroundColor: ColorTokens.surface.toolElevated,
  },
  brand: { minHeight: 76, flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 10 },
  compactBrand: { flexDirection: "column", gap: 2, paddingHorizontal: 8, paddingTop: 10, paddingBottom: 6 },
  brandMark: { width: 36, height: 24 },
  brandName: { flex: 1, color: ColorTokens.text.primary, fontSize: 17, lineHeight: 24, fontWeight: "800", letterSpacing: -0.5 },
  toggle: { width: 40, minHeight: 40, justifyContent: "center", alignItems: "center", borderRadius: 8, flexShrink: 0 },
  navScroll: { flex: 1, minHeight: 0 },
  navContents: { flexGrow: 1, paddingHorizontal: 10, paddingBottom: 14 },
  navButton: { minHeight: 44, flexShrink: 0, flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 10, paddingVertical: 9, borderRadius: 8, borderLeftWidth: 2, marginBottom: 3 },
  compactButton: { justifyContent: "center", paddingHorizontal: 0 },
  navLabel: { flex: 1, minWidth: 0, fontSize: 14, lineHeight: 20 },
  group: { marginTop: 14 },
  groupLabel: { paddingHorizontal: 12, marginBottom: 7, color: ColorTokens.accent.focus, fontSize: 11, lineHeight: 16, fontWeight: "600" },
  compactDivider: { height: 1, backgroundColor: ColorTokens.border.divider, marginHorizontal: 12, marginBottom: 10 },
  challengeGroup: { marginTop: 10 },
  utilities: { marginTop: "auto", paddingTop: 18 },
  body: { flex: 1, minWidth: 0, minHeight: 0, height: "100%", overflowX: "hidden", overflowY: "auto", overscrollBehavior: "contain" } as ViewStyle,
  tooltip: { position: "absolute", zIndex: 100, maxWidth: 240, minHeight: 34, justifyContent: "center", paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8, borderWidth: 1, borderColor: ColorTokens.border.default, backgroundColor: ColorTokens.background.center },
  tooltipText: { color: ColorTokens.text.primary, fontSize: 13, lineHeight: 18, fontWeight: "600" },
});
