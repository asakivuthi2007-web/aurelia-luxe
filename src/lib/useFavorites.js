import { useSyncExternalStore } from "react";

/**
 * Tiny external store for the client's saved-property shortlist.
 * Persists to localStorage and stays in sync across tabs. No provider
 * needed — any component can read via the hooks below.
 */
const KEY = "aurelia:shortlist";
const EMPTY = [];

const read = () => {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

let favorites = typeof window !== "undefined" ? read() : EMPTY;
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());

const persist = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(favorites));
  } catch {
    /* ignore quota / private-mode errors */
  }
};

export const toggleFavorite = (id) => {
  favorites = favorites.includes(id)
    ? favorites.filter((x) => x !== id)
    : [...favorites, id];
  persist();
  emit();
};

const subscribe = (cb) => {
  listeners.add(cb);
  const onStorage = (e) => {
    if (e.key === KEY) {
      favorites = read();
      emit();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
};

const getSnapshot = () => favorites;
const getServerSnapshot = () => EMPTY;

/** The full list of saved property ids (stable reference between changes). */
export function useFavorites() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Whether a single property id is currently shortlisted. */
export function useIsFavorite(id) {
  return useFavorites().includes(id);
}
