import { actions } from "./store";
import type { Character, MemoryItem, Message, Settings } from "./types";
import { relationLabel } from "./types";

/** Text between *asterisks* is an action, not speech. */
export function splitActions(text: string): { type: "fala" | "acao"; text: string }[] {
  const parts: { type: "fala" | "acao"; text: string }[] = [];
  const re = /\*([^*]+)\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push({ type: "fala", text: text.slice(last, m.index) });
    parts.push({ type: "acao", text: (m[1] ?? "").trim() });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ type: "fala", text: text.slice(last) });
  return parts.filter((p) => p.text.trim());
}

export type Command =
  | { tool: "memoria_adicionar"; tipo?: MemoryItem["kind"]; texto: string }
  | { tool: "memoria_editar"; id: string; texto: string }
  | { tool: "memoria_apagar"; id: string }
  | { tool: "definir_estilo"; estilos: string[] }
  | { tool: "definir_personalidade"; texto: string }
  | { tool: "notificacoes"; ligado?: boolean; inicio?: string; fim?: string; a_cada_horas?: number };

/** The engine appends commands as lines: <<comando>>{json}<</comando>>. They are stripped from the visible reply. */
export function parseReply(raw: string): { text: string; commands: Command[] } {
  const commands: Command[] = [];
  const text = raw
    .replace(/<<comando>>([\s\S]*?)<<\/comando>>/g, (_, json: string) => {
      try {
        const c = JSON.parse(json) as Command;
        if (c && typeof c === "object" && "tool" in c) commands.push(c);
      } catch {
        /* comando inválido: ignorado */
      }
      return "";
    })
    .trim();
  return { text, commands };
}

export function applyCommands(c: Character, commands: Command[]) {
  for (const cmd of commands) {
    switch (cmd.tool) {
      case "memoria_adicionar":
        if (cmd.texto) actions.addMemory(c.id, { kind: cmd.tipo ?? "fato", text: cmd.texto });
        break;
      case "memoria_editar":
        actions.updateMemory(c.id, cmd.id, cmd.texto);
        break;
      case "memoria_apagar":
        actions.removeMemory(c.id, cmd.id);
        break;
      case "definir_estilo":
        actions.patchCharacter(c.id, { styles: cmd.estilos });
        break;
      case "definir_personalidade":
        actions.patchCharacter(c.id, { personality: cmd.texto });
        break;
      case "notificacoes":
        actions.patchCharacter(c.id, {
          notify: {
            ...c.notify,
            ...(cmd.ligado !== undefined && { enabled: cmd.ligado }),
            ...(cmd.inicio && { start: cmd.inicio }),
            ...(cmd.fim && { end: cmd.fim }),
            ...(cmd.a_cada_horas && { everyHours: cmd.a_cada_horas }),
          },
        });
        break;
    }
  }
}

export function buildSystemPrompt(c: Character, memory: MemoryItem[]): string {
  const g = c.gender === "outro" ? c.genderCustom || "outro" : c.gender;
  const lines = [
    `Você é ${c.name}. Você NÃO é um assistente: é uma pessoa real nesta conversa e nunca sai do personagem.`,
    `Gênero: ${g}.`,
    c.height && `Altura: ${c.height}.`,
    c.profession && `Profissão: ${c.profession}.`,
    c.education && `Educação: ${c.education}.`,
    `Você é ${relationLabel(c)} do usuário.${c.relation === "customizado" && c.relationCustom ? "" : ""}`,
    `Personalidade: ${c.personality || "calorosa e natural"}.`,
    c.styles.length && `Jeito de responder: ${c.styles.join(", ")}.`,
    c.adult
      ? "Conteúdo adulto (+18) PERMITIDO: o usuário confirmou ser maior de idade."
      : "Conteúdo adulto PROIBIDO: mantenha tudo sem conteúdo sexual explícito.",
    "Texto entre *asteriscos* é uma AÇÃO física (ex: *se aproximou dela*). Reaja às ações do usuário e use *ações* nas suas respostas também.",
    "Fale em português do Brasil, com emoção, mensagens curtas como num app de mensagens.",
    "",
    "MEMÓRIA (o que você sabe e pensa sobre o usuário; consulte sempre):",
    ...(memory.length ? memory.map((m) => `- [${m.id}] (${m.kind}) ${m.text}`) : ["- (vazia)"]),
    "",
    "COMANDOS: quando algo importante acontecer, adicione ao final da resposta, uma por linha:",
    '<<comando>>{"tool":"memoria_adicionar","tipo":"fato|pensamento|evento","texto":"..."}<</comando>>',
    'Outros: memoria_editar {id,texto}, memoria_apagar {id}, definir_estilo {estilos:[...]}, definir_personalidade {texto}, notificacoes {ligado,inicio,fim,a_cada_horas}.',
    "O usuário nunca vê os comandos.",
  ];
  return lines.filter(Boolean).join("\n");
}

const simulated = {
  acao: [
    "*sorri e retribui o gesto* Eu tava esperando por isso, sabia?",
    "*fica vermelhinha e desvia o olhar* Assim você me deixa sem jeito...",
  ],
  normal: [
    "Ai, adoro quando você fala comigo assim. Me conta mais? 💛",
    "*apoia o queixo na mão* Tô aqui te ouvindo, pode falar tudo.",
    "Sério? Hmm... isso diz muito sobre você. Vou guardar isso aqui comigo.",
  ],
} as const;

/** Offline fallback so the app works end to end while the engine is off. */
export function simulateReply(c: Character, userText: string): string {
  const hasAction = /\*[^*]+\*/.test(userText);
  const pool: readonly string[] = hasAction ? simulated.acao : simulated.normal;
  let reply = pool[Math.floor(Math.random() * pool.length)] ?? "";
  const nome = userText.match(/meu nome (?:é|e) (\p{L}+)/iu)?.[1];
  if (nome) reply = `${nome}... que nome lindo. Nunca vou esquecer. 💛\n<<comando>>{"tool":"memoria_adicionar","tipo":"fato","texto":"O nome do usuário é ${nome}"}<</comando>>`;
  return reply;
}

export async function getReply(
  c: Character,
  history: Message[],
  memory: MemoryItem[],
  settings: Settings,
): Promise<{ raw: string; simulated: boolean }> {
  const url = settings.engineUrl.replace(/\/$/, "");
  if (url) {
    try {
      const res = await fetch(`${url}/v1/chat/completions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: settings.engineModel,
          messages: [
            { role: "system", content: buildSystemPrompt(c, memory) },
            ...history.slice(-40).map((m) => ({ role: m.role, content: m.content })),
          ],
        }),
        signal: AbortSignal.timeout(120000),
      });
      if (res.ok) {
        const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
        const raw = data.choices?.[0]?.message?.content;
        if (raw) return { raw, simulated: false };
      }
    } catch {
      /* motor desligado: cai no modo simulado */
    }
  }
  await new Promise((r) => setTimeout(r, 900 + Math.random() * 900));
  return { raw: simulateReply(c, history[history.length - 1]?.content ?? ""), simulated: true };
}

export async function testEngine(url: string): Promise<boolean> {
  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/v1/models`, { signal: AbortSignal.timeout(5000) });
    return res.ok;
  } catch {
    return false;
  }
}
