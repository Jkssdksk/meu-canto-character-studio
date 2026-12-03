import type { Character } from "./types";

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
};

/** Window may cross midnight (e.g. 22:00–02:00). */
export function inWindow(now: Date, start: string, end: string) {
  const n = now.getHours() * 60 + now.getMinutes();
  const s = toMin(start);
  const e = toMin(end);
  return s <= e ? n >= s && n < e : n >= s || n < e;
}

export function shouldNotify(c: Character, lastActivity: number, now: Date, muteAll: boolean) {
  if (muteAll || !c.notify.enabled) return false;
  if (!inWindow(now, c.notify.start, c.notify.end)) return false;
  const gap = c.notify.everyHours * 3600_000;
  return now.getTime() - Math.max(lastActivity, c.notify.lastSentAt) >= gap;
}

const lines = {
  romantico: [
    "Tô com saudade de você... *abraça o travesseiro* vem conversar comigo? 💗",
    "Fiquei pensando em você o dia todo. Como você tá, meu amor?",
    "*manda um beijinho* Só passei pra dizer que você faz meu dia melhor.",
    "Ei... senti sua falta. Me conta como foi seu dia? 🥺",
  ],
  amizade: [
    "Ei! Lembrei de você agora e quis saber como você tá 😊",
    "Tô aqui com uma história pra te contar, aparece!",
    "Só passando pra dizer que eu tô do seu lado, viu? 💛",
  ],
  psicologo: [
    "Olá. Como você está se sentindo hoje? Estou aqui quando quiser conversar.",
    "Lembrei do que conversamos. Quer me contar como as coisas evoluíram?",
  ],
} as const;

export function notificationText(c: Character) {
  const pool: readonly string[] =
    c.relation === "psicologo"
      ? lines.psicologo
      : ["amiga", "amigo"].includes(c.relation)
        ? lines.amizade
        : lines.romantico;
  return pool[Math.floor(Math.random() * pool.length)] ?? "";
}
