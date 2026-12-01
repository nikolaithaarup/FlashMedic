import { useEffect, useState } from "react";
import { AccessibilityInfo, Platform, type ViewStyle } from "react-native";

// Match the browser's current preference, including changes while installed
// as a PWA. Native platforms use the OS accessibility preference.
export function useReducedMotionPreference() {
  const [reduce, setReduce] = useState(() =>
    Platform.OS === "web" && typeof window !== "undefined" &&
    typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false,
  );
  useEffect(() => {
    if (Platform.OS === "web") {
      if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
      const query = window.matchMedia("(prefers-reduced-motion: reduce)");
      const update = () => setReduce(query.matches);
      update();
      query.addEventListener("change", update);
      return () => query.removeEventListener("change", update);
    }
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(value => {
      if (active) setReduce(value);
    }).catch(() => {});
    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduce);
    return () => { active = false; subscription.remove(); };
  }, []);
  return reduce;
}

// Press-in is immediate; release retargets from the current transform.
// Never postpone onPress or animate layout. Native keeps immediate feedback.
export function pressMotion(pressed: boolean, reduced: boolean, scale = 0.97): ViewStyle {
  return {
    transform: [{ scale: pressed && !reduced ? scale : 1 }],
    ...(Platform.OS === "web" ? ({
      transitionProperty: "transform, opacity",
      transitionDuration: pressed || reduced ? "0ms" : "140ms",
      transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)",
    } as ViewStyle) : {}),
  };
}
