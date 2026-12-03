export type Gender = "feminino" | "masculino" | "outro";
export type Relation =
  | "amiga" | "amigo" | "namorada" | "namorado" | "esposa" | "esposo" | "psicologo" | "customizado";

export const RELATIONS: { value: Relation; label: string }[] = [
  { value: "amiga", label: "Amiga" },
  { value: "amigo", label: "Amigo" },
  { value: "namorada", label: "Namorada" },
  { value: "namorado", label: "Namorado" },
  { value: "esposa", label: "Esposa" },
  { value: "esposo", label: "Esposo" },
  { value: "psicologo", label: "Psicólogo(a)" },
  { value: "customizado", label: "Customizado" },
];

export const STYLES = [
  "Amorosa", "Comportada", "Tímida", "Safada", "Estressada", "Divertida", "Sarcástica", "Carente", "Protetora", "Misteriosa",
] as const;

export interface Character {
  id: string;
  photo: string; // data URL
  name: string;
  personality: string;
  relation: Relation;
  relationCustom: string;
  gender: Gender;
  genderCustom: string;
  height: string;
  profession: string;
  education: string;
  styles: string[];
  adult: boolean;
  createdAt: number;
  notify: NotifySettings;
}

export interface NotifySettings {
  enabled: boolean;
  start: string; // "09:00"
  end: string; // "22:00"
  everyHours: number;
  lastSentAt: number;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  at: number;
}

export type MemoryKind = "fato" | "pensamento" | "evento";
export interface MemoryItem {
  id: string;
  kind: MemoryKind;
  text: string;
  at: number;
}

export interface Settings {
  theme: "claro" | "escuro" | "sistema";
  engineUrl: string;
  engineModel: string;
  muteAll: boolean;
}

export interface AppState {
  characters: Character[];
  messages: Record<string, Message[]>;
  memory: Record<string, MemoryItem[]>;
  settings: Settings;
}

export const relationLabel = (c: Pick<Character, "relation" | "relationCustom">) =>
  c.relation === "customizado"
    ? c.relationCustom || "Personalizado"
    : RELATIONS.find((r) => r.value === c.relation)?.label ?? c.relation;
