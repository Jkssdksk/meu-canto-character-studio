import { useSyncExternalStore } from "react";
import type { AppState, Character, MemoryItem, Message, Settings } from "./types";

const KEY = "ai-companion:v1";
export const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

const empty: AppState = {
  characters: [],
  messages: {},
  memory: {},
  settings: { theme: "sistema", engineUrl: "http://localhost:8000", engineModel: "local", muteAll: false },
};

let state: AppState = empty;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<AppState>;
      state = { ...empty, ...p, settings: { ...empty.settings, ...p.settings } };
    }
  } catch {
    /* dados corrompidos: começa vazio */
  }
}

export function getState() {
  load();
  return state;
}

export function setState(fn: (s: AppState) => AppState) {
  load();
  state = fn(state);
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    alert("Sem espaço no aparelho para salvar. Tente uma foto menor ou apague conversas antigas.");
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** Returns null during SSR / before hydration so screens can wait instead of flashing empty. */
export function useAppState(): AppState | null {
  return useSyncExternalStore<AppState | null>(subscribe, getState, () => null);
}

export const actions = {
  saveCharacter(c: Character) {
    setState((s) => {
      const exists = s.characters.some((x) => x.id === c.id);
      return {
        ...s,
        characters: exists ? s.characters.map((x) => (x.id === c.id ? c : x)) : [...s.characters, c],
      };
    });
  },
  patchCharacter(id: string, patch: Partial<Character>) {
    setState((s) => ({ ...s, characters: s.characters.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
  },
  deleteCharacter(id: string) {
    setState((s) => {
      const messages = { ...s.messages };
      const memory = { ...s.memory };
      delete messages[id];
      delete memory[id];
      return { ...s, characters: s.characters.filter((c) => c.id !== id), messages, memory };
    });
  },
  resetChat(id: string) {
    setState((s) => ({ ...s, messages: { ...s.messages, [id]: [] }, memory: { ...s.memory, [id]: [] } }));
  },
  addMessage(id: string, m: Omit<Message, "id" | "at">) {
    const msg: Message = { ...m, id: uid(), at: Date.now() };
    setState((s) => ({ ...s, messages: { ...s.messages, [id]: [...(s.messages[id] ?? []), msg] } }));
    return msg;
  },
  addMemory(id: string, m: Omit<MemoryItem, "id" | "at">) {
    const item: MemoryItem = { ...m, id: uid(), at: Date.now() };
    setState((s) => ({ ...s, memory: { ...s.memory, [id]: [item, ...(s.memory[id] ?? [])] } }));
  },
  updateMemory(id: string, itemId: string, text: string) {
    setState((s) => ({
      ...s,
      memory: { ...s.memory, [id]: (s.memory[id] ?? []).map((m) => (m.id === itemId ? { ...m, text } : m)) },
    }));
  },
  removeMemory(id: string, itemId: string) {
    setState((s) => ({ ...s, memory: { ...s.memory, [id]: (s.memory[id] ?? []).filter((m) => m.id !== itemId) } }));
  },
  clearMemory(id: string) {
    setState((s) => ({ ...s, memory: { ...s.memory, [id]: [] } }));
  },
  setSettings(patch: Partial<Settings>) {
    setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
  },
};
