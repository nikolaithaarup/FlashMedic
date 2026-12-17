import type { ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";

export type SlidePanelProps = {
  children: ReactNode;
  /** Changes only when navigating, never for answers, progress or bookmarks. */
  identity: string | number;
  order: number;
  /** A different topic, filter or page size is a fresh surface, not a page turn. */
  scope: string;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  testID: string;
  reserveSpace?: boolean;
};

export const SLIDE_DURATION = 260;
