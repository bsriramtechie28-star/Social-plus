"use client";

export type AppHistoryEntry = {
  id: string;
  path: string;
};

export type AppHistoryState = {
  entries: AppHistoryEntry[];
  index: number;
};

const APP_HISTORY_STORAGE_KEY = "socialplus.appHistory";
const APP_HISTORY_ID_KEY = "__socialplusHistoryId";

const EMPTY_APP_HISTORY_STATE: AppHistoryState = {
  entries: [],
  index: -1,
};

function createHistoryEntryId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `sp-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function normalizeAppPath(path?: string | null) {
  if (!path) return null;
  const trimmed = path.trim();
  return trimmed ? trimmed : null;
}

export function getCurrentAppPath() {
  if (typeof window === "undefined") return "/";
  return `${window.location.pathname}${window.location.search}`;
}

export function readAppHistoryState(): AppHistoryState {
  if (typeof window === "undefined") return EMPTY_APP_HISTORY_STATE;

  try {
    const raw = window.sessionStorage.getItem(APP_HISTORY_STORAGE_KEY);
    if (!raw) return EMPTY_APP_HISTORY_STATE;

    const parsed = JSON.parse(raw) as Partial<AppHistoryState>;
    if (!Array.isArray(parsed.entries) || typeof parsed.index !== "number") {
      return EMPTY_APP_HISTORY_STATE;
    }

    const entries = parsed.entries.filter(
      (entry): entry is AppHistoryEntry =>
        Boolean(entry) &&
        typeof entry.id === "string" &&
        typeof entry.path === "string",
    );
    const index = Math.max(-1, Math.min(parsed.index, entries.length - 1));

    return {
      entries,
      index,
    };
  } catch {
    return EMPTY_APP_HISTORY_STATE;
  }
}

function writeAppHistoryState(state: AppHistoryState) {
  if (typeof window === "undefined") return state;
  window.sessionStorage.setItem(APP_HISTORY_STORAGE_KEY, JSON.stringify(state));
  return state;
}

export function ensureAppHistoryEntryId(path = getCurrentAppPath()) {
  if (typeof window === "undefined") return "";

  const currentState = (window.history.state ?? {}) as Record<string, unknown>;
  const existingId =
    typeof currentState[APP_HISTORY_ID_KEY] === "string"
      ? currentState[APP_HISTORY_ID_KEY]
      : null;

  if (existingId) return existingId;

  const id = createHistoryEntryId();
  window.history.replaceState(
    { ...currentState, [APP_HISTORY_ID_KEY]: id },
    "",
    path,
  );

  return id;
}

export function registerAppHistoryEntry(path: string) {
  if (typeof window === "undefined") return EMPTY_APP_HISTORY_STATE;

  const normalizedPath = normalizeAppPath(path) ?? "/";
  const id = ensureAppHistoryEntryId(normalizedPath);
  const currentState = readAppHistoryState();
  const existingIndex = currentState.entries.findIndex((entry) => entry.id === id);

  if (existingIndex >= 0) {
    const nextEntries = [...currentState.entries];
    if (nextEntries[existingIndex]?.path !== normalizedPath) {
      nextEntries[existingIndex] = {
        id,
        path: normalizedPath,
      };
    }

    return writeAppHistoryState({
      entries: nextEntries,
      index: existingIndex,
    });
  }

  const nextEntries = currentState.entries.slice(0, currentState.index + 1);
  nextEntries.push({
    id,
    path: normalizedPath,
  });

  return writeAppHistoryState({
    entries: nextEntries,
    index: nextEntries.length - 1,
  });
}

export function getPreviousHistoryIndexForPath(path?: string | null) {
  const normalizedPath = normalizeAppPath(path);
  if (!normalizedPath) return -1;

  const state = readAppHistoryState();
  for (let index = state.index - 1; index >= 0; index -= 1) {
    if (state.entries[index]?.path === normalizedPath) {
      return index;
    }
  }

  return -1;
}

export function canNavigateBackward() {
  const state = readAppHistoryState();
  return state.index > 0 || (typeof window !== "undefined" && window.history.length > 1);
}

export function canNavigateForward() {
  const state = readAppHistoryState();
  return state.index >= 0 && state.index < state.entries.length - 1;
}
