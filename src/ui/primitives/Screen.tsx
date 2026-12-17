import React, { type ReactNode } from "react";
import {
  Keyboard,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  type ScrollViewProps,
  StyleSheet,
  View,
  type ViewStyle,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Spacing } from "../../../constants/theme";
import { Background } from "./Background";
import { DESKTOP_NAV_WIDTH, useDesktopNavigation } from "../HomeNavigation";
import { useDesktopShell } from "../DesktopShell";

type ScreenProps = {
  children: ReactNode;
  footer?: ReactNode;
  footerPlacement?: "navigation" | "bottom";
  focusNavigation?: boolean;
  backgroundVariant?: "default" | "quiet";
  scroll?: boolean;
  contentContainerStyle?: ViewStyle | ViewStyle[];
  scrollViewProps?: Omit<ScrollViewProps, "contentContainerStyle">;
  /** Optional step identity; reset vertical scroll on a new teaching step. */
  scrollToTopKey?: string | number;
  testID?: string;
  width?: "reading" | "wide";
  keyboardAware?: boolean;
};

// Web horizontal/vertical insets are handled once by app/+html.tsx.
// Do not apply the same insets again inside a web route.
const ContentSafeArea = Platform.OS === "web" ? View : SafeAreaView;

export function Screen({
  children,
  footer,
  footerPlacement = "navigation",
  focusNavigation,
  backgroundVariant = "default",
  scroll = true,
  contentContainerStyle,
  scrollViewProps,
  scrollToTopKey,
  testID,
  width: contentWidth = "reading",
  keyboardAware = false,
}: ScreenProps) {
  const { width } = useWindowDimensions();
  const shell = useDesktopShell();
  const { registerTrainingFocus } = shell;
  const desktopNav = useDesktopNavigation() && Boolean(footer) && footerPlacement === "navigation";
  const bottomAction = footerPlacement === "bottom" ? footer : null;
  const navigationFooter = footerPlacement === "navigation" && !shell.isActive ? footer : null;
  const trainingFocused = focusNavigation ?? footerPlacement === "bottom";
  React.useEffect(() => {
    if (trainingFocused) return registerTrainingFocus();
  }, [trainingFocused, registerTrainingFocus]);
  const scrollRef = React.useRef<ScrollView>(null);
  React.useEffect(() => {
    if (scrollToTopKey !== undefined && scroll) scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [scrollToTopKey, scroll]);
  const [keyboardSpace, setKeyboardSpace] = React.useState(0);
  React.useEffect(() => {
    if (!keyboardAware || !scroll) return;
    if (Platform.OS !== "web") {
      const reveal = () => {
        const input = TextInput.State.currentlyFocusedInput();
        if (input) scrollRef.current?.scrollResponderScrollNativeHandleToKeyboard(input, 24, true);
      };
      const show = Keyboard.addListener("keyboardDidShow", reveal);
      const change = Keyboard.addListener("keyboardDidChangeFrame", reveal);
      return () => { show.remove(); change.remove(); };
    }
    if (typeof window === "undefined" || typeof document === "undefined") return;
    const viewport = window.visualViewport;
    let frame = 0;
    let timers: ReturnType<typeof setTimeout>[] = [];
    const focused = () => {
      const el = document.activeElement;
      return el instanceof HTMLElement && el.matches("input, textarea") &&
        el.closest('[data-testid="' + testID + '"]') ? el : null;
    };
    const reveal = () => {
      const el = focused();
      if (!el) { setKeyboardSpace(0); return; }
      const top = viewport?.offsetTop ?? 0;
      const height = viewport?.height ?? window.innerHeight;
      const bottom = top + height;
      const inset = Math.max(0, window.innerHeight - bottom);
      setKeyboardSpace(inset > 60 ? inset + 64 : 0);
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (focused() !== el) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < top + 12 || rect.bottom > bottom - 64) {
          el.scrollIntoView({ block: "center", inline: "nearest", behavior: "auto" });
          const overflow = el.getBoundingClientRect().bottom - bottom + 64;
          if (overflow > 0) {
            let parent = el.parentElement;
            while (parent && parent !== document.body) {
              if (/(auto|scroll)/.test(window.getComputedStyle(parent).overflowY) && parent.scrollHeight > parent.clientHeight) {
                parent.scrollTop += overflow;
                break;
              }
              parent = parent.parentElement;
            }
          }
        }
      });
    };
    const schedule = () => {
      timers.forEach(clearTimeout);
      reveal();
      timers = [80, 260, 500].map(delay => setTimeout(reveal, delay));
    };
    document.addEventListener("focusin", schedule);
    document.addEventListener("focusout", schedule);
    viewport?.addEventListener("resize", schedule);
    window.addEventListener("resize", schedule);
    return () => {
      document.removeEventListener("focusin", schedule);
      document.removeEventListener("focusout", schedule);
      viewport?.removeEventListener("resize", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
      timers.forEach(clearTimeout);
    };
  }, [keyboardAware, scroll, testID]);
  // On asymmetric foldable displays, the content width can be smaller
  // than the window width due to the right-hand safe-area inset.
  const [availableWidth, setAvailableWidth] = React.useState<number | null>(null);
  const layoutWidth = (Platform.OS === "web" && availableWidth !== null ? availableWidth : width) - (desktopNav ? DESKTOP_NAV_WIDTH : 0);
  const horizontalPadding = layoutWidth < 480
    ? Spacing.md
    : layoutWidth < 840
      ? Spacing.lg
      : Spacing.xl;
  const maxWidth = contentWidth === "wide" ? (shell.isActive ? 1280 : 1120) : 900;

  return (
    <Background variant={backgroundVariant} style={shell.isActive ? styles.desktopBackground : undefined}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.fill}
      >
        <ContentSafeArea
          style={[styles.safeArea, desktopNav && { flexDirection: "row-reverse" }]}
          testID={testID}
          onLayout={Platform.OS === "web" ? (event) => {
            const measured = event.nativeEvent.layout.width;
            if (measured > 0) {
              setAvailableWidth((current) =>
                current === null || Math.abs(current - measured) > 1 ? measured : current,
              );
            }
          } : undefined}
        >
          {scroll ? (
            <ScrollView
              style={styles.scrollArea}
              ref={scrollRef}
              automaticallyAdjustKeyboardInsets={Platform.OS === "ios"}
              contentInsetAdjustmentBehavior="automatic"
              keyboardDismissMode={keyboardAware ? "none" : Platform.OS === "ios" ? "interactive" : "on-drag"}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              {...scrollViewProps}
              contentContainerStyle={[
                styles.content,
                { maxWidth, paddingHorizontal: horizontalPadding },
                contentContainerStyle,
                keyboardAware && keyboardSpace > 0 ? { paddingBottom: keyboardSpace + Spacing.lg } : undefined,
              ]}
            >
              {children}
            </ScrollView>
          ) : (
            <View
              style={[
                styles.content,
                styles.fill,
                { maxWidth, paddingHorizontal: horizontalPadding },
                contentContainerStyle,
              ]}
            >
              {children}
            </View>
          )}
          {navigationFooter ? <View style={[styles.footer, desktopNav && { width: DESKTOP_NAV_WIDTH }]}>{navigationFooter}</View> : null}
          {bottomAction ? <View style={styles.footer}><View style={{width:"100%",maxWidth,paddingHorizontal:horizontalPadding}}>{bottomAction}</View></View> : null}
        </ContentSafeArea>
      </KeyboardAvoidingView>
    </Background>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    minHeight: 0,
    width: "100%",
    minWidth: 0,
    backgroundColor: "transparent",
  },
  footer: { width: "100%", flexShrink: 0, alignItems: "center" },
  scrollArea: { flex: 1, minHeight: 0 },
  content: {
    width: "100%",
    alignSelf: "center",
    paddingVertical: Spacing.md,
  },
  fill: {
    flex: 1,
    minHeight: 0,
    minWidth: 0,
  },
  desktopBackground: { height: "100%", minHeight: 0 },
});
