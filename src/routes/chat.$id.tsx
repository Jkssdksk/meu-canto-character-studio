import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  Bell, BrainCircuit, ChevronLeft, Home, Menu, Pencil, Plus, RotateCcw, Send, Sparkles, Trash2, UserPlus, X,
} from "lucide-react";
import { actions, getState, useAppState } from "@/lib/store";
import { applyCommands, getReply, parseReply, splitActions } from "@/lib/engine";
import { relationLabel, type Character, type MemoryItem, type MemoryKind } from "@/lib/types";
import { CharAvatar } from "@/components/Avatar";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/chat/$id")({
  head: () => ({ meta: [{ title: "Conversa — Coração" }] }),
  component: Chat,
});

function Chat() {
  const { id } = Route.useParams();
  const state = useAppState();
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const [simulated, setSimulated] = useState(false);
  const [menu, setMenu] = useState(false);
  const [memOpen, setMemOpen] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);

  const c = state?.characters.find((x) => x.id === id);
  const msgs = state?.messages[id] ?? [];
  const memory = state?.memory[id] ?? [];

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs.length, typing]);

  if (!state) return null;
  if (!c)
    return (
      <main className="mx-auto grid min-h-dvh max-w-md place-items-center p-6 text-center">
        <div>
          <p>Essa personagem não existe mais.</p>
          <Link to="/" className="mt-4 inline-block font-bold text-primary">Voltar ao início</Link>
        </div>
      </main>
    );

  const send = async () => {
    const t = text.trim();
    if (!t || typing) return;
    setText("");
    actions.addMessage(id, { role: "user", content: t });
    setTyping(true);
    const s = getState();
    const { raw, simulated: sim } = await getReply(c, s.messages[id] ?? [], s.memory[id] ?? [], s.settings);
    const { text: reply, commands } = parseReply(raw);
    applyCommands(c, commands);
    if (reply) actions.addMessage(id, { role: "assistant", content: reply });
    setSimulated(sim);
    setTyping(false);
  };

  const insertAction = () => {
    setText((t) => `${t}${t && !t.endsWith(" ") ? " " : ""}**`);
    requestAnimationFrame(() => {
      const el = inputRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length - 1, el.value.length - 1);
      }
    });
  };

  return (
    <main
      className="mx-auto flex h-dvh max-w-md flex-col bg-glow"
      onTouchStart={(e) => {
        const t0 = e.touches[0];
        touch.current = t0 ? { x: t0.clientX, y: t0.clientY } : null;
      }}
      onTouchEnd={(e) => {
        const st = touch.current;
        touch.current = null;
        const t1 = e.changedTouches[0];
        if (!st || !t1) return;
        const dx = t1.clientX - st.x;
        const dy = Math.abs(t1.clientY - st.y);
        if (st.x < 60 && dx > 70 && dy < 60) setMenu(true);
      }}
    >
      <header className="flex items-center gap-1 border-b border-border bg-background/80 px-2 py-2 backdrop-blur-md">
        <Link to="/" aria-label="Voltar" className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-muted">
          <ChevronLeft className="size-5" />
        </Link>
        <button onClick={() => setMenu(true)} className="flex min-w-0 flex-1 items-center gap-3 text-left" aria-label="Abrir menu da personagem">
          <CharAvatar src={c.photo} name={c.name} className="size-11 shrink-0 rounded-full" />
          <div className="min-w-0">
            <p className="truncate font-display text-lg leading-tight">{c.name}</p>
            <p className="truncate text-xs text-muted-foreground">{typing ? "digitando…" : relationLabel(c)}</p>
          </div>
        </button>
        <button onClick={() => setMemOpen(true)} aria-label="Memória da IA" className="relative grid size-10 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground">
          <BrainCircuit className="size-5" />
          {memory.length > 0 && (
            <span className="absolute -right-0.5 -top-0.5 grid min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">{memory.length}</span>
          )}
        </button>
        <button onClick={() => setMenu(true)} aria-label="Menu" className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-muted">
          <Menu className="size-5" />
        </button>
      </header>

      <div className="flex-1 space-y-2 overflow-y-auto px-3 py-4">
        {msgs.length === 0 && (
          <div className="mx-auto mt-8 max-w-xs text-center">
            <CharAvatar src={c.photo} name={c.name} className="mx-auto size-24 rounded-[1.75rem]" />
            <p className="mt-4 font-display text-xl">Diga oi para {c.name}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Escreva entre asteriscos para fazer uma ação, como <span className="italic text-action">*se aproximou dela*</span>.
            </p>
          </div>
        )}
        {msgs.map((m) => (
          <div key={m.id} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
            <div
              className={cn(
                "max-w-[82%] whitespace-pre-wrap rounded-3xl px-4 py-2.5 text-[15px] leading-relaxed shadow-sm",
                m.role === "user"
                  ? "rounded-br-md bg-bubble-user text-bubble-user-foreground"
                  : "rounded-bl-md bg-bubble-ai text-foreground",
              )}
            >
              {splitActions(m.content).map((p, i) =>
                p.type === "acao" ? (
                  <em key={i} className={cn("block py-0.5 text-sm", m.role === "user" ? "opacity-85" : "text-action")}>
                    {p.text}
                  </em>
                ) : (
                  <span key={i}>{p.text.trim()} </span>
                ),
              )}
            </div>
          </div>
        ))}
        {typing && (
          <div className="flex" aria-label={`${c.name} está digitando`}>
            <div className="flex gap-1 rounded-3xl rounded-bl-md bg-bubble-ai px-4 py-3.5 shadow-sm">
              {[0, 1, 2].map((i) => (
                <span key={i} className="size-2 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: `${i * 150}ms` }} />
              ))}
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {simulated && (
        <Link to="/configuracoes" className="mx-3 mb-1 flex items-center gap-2 rounded-2xl bg-accent px-3 py-2 text-xs text-accent-foreground">
          <Sparkles className="size-4 shrink-0" />
          Modo de teste: o motor de IA não está conectado. Toque para configurar.
        </Link>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
        className="flex items-end gap-2 border-t border-border bg-background/90 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5"
      >
        <button type="button" onClick={insertAction} aria-label="Inserir ação" className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary font-display text-xl text-secondary-foreground">
          *
        </button>
        <Textarea
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void send();
            }
          }}
          rows={1}
          placeholder={`Mensagem para ${c.name}…`}
          aria-label="Mensagem"
          className="max-h-32 min-h-11 resize-none rounded-3xl bg-card py-2.5"
        />
        <Button type="submit" size="icon" disabled={!text.trim() || typing} aria-label="Enviar" className="size-11 shrink-0 rounded-full">
          <Send className="size-5" />
        </Button>
      </form>

      <SideMenu c={c} open={menu} onOpenChange={setMenu} onDeleted={() => navigate({ to: "/" })} />
      <MemorySheet c={c} items={memory} open={memOpen} onOpenChange={setMemOpen} />
    </main>
  );
}

function SideMenu({ c, open, onOpenChange, onDeleted }: { c: Character; open: boolean; onOpenChange: (v: boolean) => void; onDeleted: () => void }) {
  const [confirm, setConfirm] = useState<null | "reset" | "delete">(null);
  const notify = (p: Partial<Character["notify"]>) => actions.patchCharacter(c.id, { notify: { ...c.notify, ...p } });
  const ask = async (v: boolean) => {
    notify({ enabled: v });
    if (v && "Notification" in window && Notification.permission === "default") await Notification.requestPermission();
  };
  const item = "flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left font-semibold hover:bg-muted";
  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="left" className="w-[86%] max-w-sm overflow-y-auto bg-sidebar p-5">
          <SheetHeader className="p-0 text-left">
            <div className="flex items-center gap-3">
              <CharAvatar src={c.photo} name={c.name} className="size-14 rounded-2xl" />
              <div className="min-w-0">
                <SheetTitle className="truncate font-display text-xl">{c.name}</SheetTitle>
                <SheetDescription>{relationLabel(c)}</SheetDescription>
              </div>
            </div>
          </SheetHeader>
          <nav className="mt-6 space-y-1">
            <Link to="/personagem/$id" params={{ id: c.id }} className={item}>
              <Pencil className="size-5 text-primary" /> Mudar personalidade
            </Link>
            <div className="flex items-center justify-between gap-3 rounded-2xl px-3 py-3">
              <div className="min-w-0">
                <Label htmlFor="menu-adult" className="font-semibold">Conteúdo +18</Label>
                <p className="text-xs text-muted-foreground">Só para maiores de idade</p>
              </div>
              <Switch id="menu-adult" checked={c.adult} onCheckedChange={(v) => actions.patchCharacter(c.id, { adult: v })} />
            </div>
          </nav>

          <section className="mt-4 space-y-3 rounded-3xl border border-border bg-card p-4">
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="menu-notify" className="flex items-center gap-2 font-semibold">
                <Bell className="size-4 text-primary" /> Notificações
              </Label>
              <Switch id="menu-notify" checked={c.notify.enabled} onCheckedChange={(v) => void ask(v)} />
            </div>
            {c.notify.enabled && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label htmlFor="n-start" className="text-xs">Das</Label>
                    <Input id="n-start" type="time" value={c.notify.start} onChange={(e) => notify({ start: e.target.value })} className="rounded-xl" />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="n-end" className="text-xs">Até</Label>
                    <Input id="n-end" type="time" value={c.notify.end} onChange={(e) => notify({ end: e.target.value })} className="rounded-xl" />
                  </div>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="n-every" className="text-xs">Me chamar se eu sumir por</Label>
                  <select
                    id="n-every"
                    value={c.notify.everyHours}
                    onChange={(e) => notify({ everyHours: Number(e.target.value) })}
                    className="h-9 w-full rounded-xl border border-input bg-background px-2 text-sm"
                  >
                    {[1, 2, 3, 6, 12, 24].map((h) => (
                      <option key={h} value={h}>{h === 1 ? "1 hora" : `${h} horas`}</option>
                    ))}
                  </select>
                </div>
              </>
            )}
          </section>

          <nav className="mt-4 space-y-1">
            <button onClick={() => setConfirm("reset")} className={item}>
              <RotateCcw className="size-5 text-primary" /> Resetar conversa e memória
            </button>
            <Link to="/nova" className={item}>
              <UserPlus className="size-5 text-primary" /> Criar outra personagem
            </Link>
            <Link to="/" className={item}>
              <Home className="size-5 text-primary" /> Minhas personagens
            </Link>
            <button onClick={() => setConfirm("delete")} className={cn(item, "text-destructive")}>
              <Trash2 className="size-5" /> Apagar personagem
            </button>
          </nav>
        </SheetContent>
      </Sheet>
      <AlertDialog open={!!confirm} onOpenChange={(v) => !v && setConfirm(null)}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>{confirm === "reset" ? `Começar do zero com ${c.name}?` : `Apagar ${c.name}?`}</AlertDialogTitle>
            <AlertDialogDescription>
              {confirm === "reset"
                ? "Todas as mensagens e tudo o que ela lembra de você serão apagados. A personagem continua."
                : "A personagem, a conversa e a memória dela serão apagadas para sempre."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground"
              onClick={() => {
                if (confirm === "reset") actions.resetChat(c.id);
                else {
                  actions.deleteCharacter(c.id);
                  onDeleted();
                }
                setConfirm(null);
                onOpenChange(false);
              }}
            >
              {confirm === "reset" ? "Resetar" : "Apagar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

const KIND_LABEL: Record<MemoryKind, string> = { fato: "O que sei de você", pensamento: "O que penso de você", evento: "Momentos importantes" };

function MemorySheet({ c, items, open, onOpenChange }: { c: Character; items: MemoryItem[]; open: boolean; onOpenChange: (v: boolean) => void }) {
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [newText, setNewText] = useState("");
  const [newKind, setNewKind] = useState<MemoryKind>("fato");
  const [clear, setClear] = useState(false);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="mx-auto max-h-[88dvh] max-w-md overflow-y-auto rounded-t-[2rem] p-5">
        <SheetHeader className="p-0 text-left">
          <SheetTitle className="flex items-center gap-2 font-display text-xl">
            <BrainCircuit className="size-5 text-primary" /> Memória de {c.name}
          </SheetTitle>
          <SheetDescription>Tudo o que ela guarda sobre você e consulta antes de responder. Você pode ler, editar ou apagar.</SheetDescription>
        </SheetHeader>

        {items.length === 0 ? (
          <p className="my-8 text-center text-sm text-muted-foreground">Ainda não há nada aqui. Conforme vocês conversam, {c.name} vai guardando o que é importante.</p>
        ) : (
          (Object.keys(KIND_LABEL) as MemoryKind[]).map((k) => {
            const list = items.filter((i) => i.kind === k);
            if (!list.length) return null;
            return (
              <section key={k} className="mt-5">
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-primary">{KIND_LABEL[k]}</h3>
                <ul className="space-y-2">
                  {list.map((m) => (
                    <li key={m.id} className="rounded-2xl bg-muted p-3 text-sm">
                      {editing === m.id ? (
                        <div className="space-y-2">
                          <Textarea value={draft} onChange={(e) => setDraft(e.target.value)} aria-label="Editar memória" className="bg-card" />
                          <div className="flex justify-end gap-2">
                            <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>Cancelar</Button>
                            <Button size="sm" onClick={() => { actions.updateMemory(c.id, m.id, draft); setEditing(null); }}>Salvar</Button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start gap-2">
                          <p className="min-w-0 flex-1">{m.text}</p>
                          <button aria-label="Editar" onClick={() => { setEditing(m.id); setDraft(m.text); }} className="shrink-0 p-1 text-muted-foreground"><Pencil className="size-4" /></button>
                          <button aria-label="Apagar" onClick={() => actions.removeMemory(c.id, m.id)} className="shrink-0 p-1 text-muted-foreground"><X className="size-4" /></button>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            );
          })
        )}

        <form
          className="mt-6 space-y-2 rounded-2xl border border-border p-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!newText.trim()) return;
            actions.addMemory(c.id, { kind: newKind, text: newText.trim() });
            setNewText("");
          }}
        >
          <p className="text-sm font-semibold">Ensinar algo para {c.name}</p>
          <div className="flex gap-2">
            <select value={newKind} onChange={(e) => setNewKind(e.target.value as MemoryKind)} aria-label="Tipo" className="h-10 rounded-xl border border-input bg-background px-2 text-sm">
              <option value="fato">Fato</option>
              <option value="pensamento">Pensamento</option>
              <option value="evento">Momento</option>
            </select>
            <Input value={newText} onChange={(e) => setNewText(e.target.value)} placeholder="Ex: Eu odeio segunda-feira" aria-label="Nova memória" className="h-10 rounded-xl" />
            <Button type="submit" size="icon" aria-label="Adicionar memória" className="size-10 shrink-0 rounded-xl"><Plus className="size-4" /></Button>
          </div>
        </form>

        {items.length > 0 && (
          <Button variant="ghost" className="mt-4 w-full text-destructive" onClick={() => setClear(true)}>
            <Trash2 className="size-4" /> Apagar toda a memória
          </Button>
        )}
        <AlertDialog open={clear} onOpenChange={setClear}>
          <AlertDialogContent className="rounded-3xl">
            <AlertDialogHeader>
              <AlertDialogTitle>Apagar toda a memória?</AlertDialogTitle>
              <AlertDialogDescription>{c.name} vai esquecer tudo o que sabe e pensa sobre você. A conversa continua.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction className="bg-destructive text-destructive-foreground" onClick={() => actions.clearMemory(c.id)}>Apagar</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </SheetContent>
    </Sheet>
  );
}
