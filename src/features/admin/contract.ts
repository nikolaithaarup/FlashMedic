/** Shared wire types only. Server authorization is checked on every request. */
export type AdminRequest =
  | { operation: "capability" }
  | { operation: "overview" }
  | { operation: "history"; page?: number }
  | { operation: "users"; page?: number; query?: string };

export type AdminCapability = { allowed: true };

export type AdminOverview = {
  generatedAt: string;
  // Counts describe Firebase Auth records. Local guests are invisible to the service.
  accounts: {
    registered: number;
    likelyAnonymous: number;
    unknown: number;
    disabled: number;
    newRegistered30d: number;
    signedInRegistered30d: number;
    partial: boolean; // Scan cap reached. Show as partial figures, never exact totals.
  } | null;
  // Synced lifetime answers, not people or app opens. null means unavailable.
  activity: Record<"drug" | "vgas" | "ekg" | "cases" | "flashcards", number | null>;
  weeks: { weekKey: string; participants: number | null; submissions: number | null }[];
  supportNew: number | null;
};

export type AdminUser = {
  name: string | null;
  email: string | null;
  disabled: boolean;
  createdAt: string | null;
  lastSignInAt: string | null;
};

export type AdminUsers = {
  generatedAt: string;
  users: AdminUser[];
  page: number;
  pageSize: number;
  total: number;
  partial: boolean;
};


export type AdminWeek = {
  weekKey: string;
  title: string | null;
  participants: number | null;
  submissions: number | null;
  legacy: number | null;
  state: "recorded" | "legacy" | "none" | "missing" | "unavailable";
};

export type AdminHistory = {
  generatedAt: string;
  weeks: AdminWeek[];
  page: number;
  pageSize: number;
  total: number;
};
