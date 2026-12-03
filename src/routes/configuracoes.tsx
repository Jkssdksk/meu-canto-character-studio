import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { BellOff, CheckCircle2, Monitor, Moon, Sun, XCircle } from "lucide-react";
import { actions, useAppState } from "@/lib/store";
import { testEngine } from "@/lib/engine";
import { PageHeader } from "@/components/PageHeader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Settings } from "@/lib/types";

export const Route = createFileRoute("/configuracoes")({
  head: () => ({ meta: [{ title: "Configurações — Coração" }] }),
  component: SettingsPage,
});

const THEMES: { v: Settings["theme"]; label: string; icon: typeof Sun }[] = [
  { v: "claro", label: "Claro", icon: Sun },
  { v: "escuro", label: "Escuro", icon: Moon },
  { v: "sistema", label: "Automático", icon: Monitor },
];

function SettingsPage() {
  const state = useAppState();
  const [status, setStatus] = useState<null | "testing" | "ok" | "fail">(null);
  const [perm, setPerm] = useState(() => (typeof Notification !== "undefined" ? Notification.permission : "default"));
  if (!state) return null;
  const s = state.settings;

  return (
    <main className="mx-auto min-h-dvh max-w-md pb-12">
      <PageHeader title="Configurações" />
      <div className="space-y-5 px-5 pt-2">
        <section className="rounded-3xl border border-border bg-card p-5">
          <h2 className="font-display text-lg">Aparência</h2>
          <div role="radiogroup" aria-label="Tema" className="mt-4 grid grid-cols-3 gap-2">
            {THEMES.map(({ v, label, icon: Icon }) => (
              <button
                key={v}
                role="radio"
                aria-checked={s.theme === v}
                onClick={() => actions.setSettings({ theme: v })}
                className={cn(
                  "flex flex-col items-center gap-1.5 rounded-2xl border py-3 text-sm font-semibold",
                  s.theme === v ? "border-primary bg-secondary text-secondary-foreground" : "border-border",
                )}
              >
                <Icon className="size-5" /> {label}
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-4 rounded-3xl border border-border bg-card p-5">
          <h2 className="font-display text-lg">Notificações</h2>
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <Label htmlFor="mute" className="flex items-center gap-2"><BellOff className="size-4" /> Silenciar tudo</Label>
              <p className="text-xs text-muted-foreground">Nenhuma personagem vai te chamar.</p>
            </div>
            <Switch id="mute" checked={s.muteAll} onCheckedChange={(v) => actions.setSettings({ muteAll: v })} />
          </div>
          {perm !== "granted" && (
            <Button
              variant="secondary"
              className="w-full rounded-full"
              onClick={async () => {
                if (typeof Notification === "undefined") return setPerm("denied");
                if (window.top !== window.self) return alert("Abra o app em uma aba própria (ou instale no celular) para permitir notificações.");
                setPerm(await Notification.requestPermission());
              }}
            >
              {perm === "denied" ? "Notificações bloqueadas no navegador" : "Permitir notificações no aparelho"}
            </Button>
          )}
          <p className="text-xs text-muted-foreground">Horário e frequência de cada personagem ficam no menu lateral do chat dela.</p>
        </section>

        <section className="space-y-4 rounded-3xl border border-border bg-card p-5">
          <h2 className="font-display text-lg">Motor de IA (offline)</h2>
          <p className="text-xs text-muted-foreground">Endereço do servidor local compatível com a API do OpenAI (/v1/chat/completions). Sem motor, o app responde em modo de teste.</p>
          <div className="space-y-2">
            <Label htmlFor="url">Endereço</Label>
            <Input id="url" value={s.engineUrl} onChange={(e) => { actions.setSettings({ engineUrl: e.target.value }); setStatus(null); }} placeholder="http://localhost:8000" className="rounded-2xl" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="model">Modelo</Label>
            <Input id="model" value={s.engineModel} onChange={(e) => actions.setSettings({ engineModel: e.target.value })} className="rounded-2xl" />
          </div>
          <Button
            className="w-full rounded-full"
            disabled={status === "testing"}
            onClick={async () => { setStatus("testing"); setStatus((await testEngine(s.engineUrl)) ? "ok" : "fail"); }}
          >
            {status === "testing" ? "Testando…" : "Testar conexão"}
          </Button>
          {status === "ok" && <p className="flex items-center gap-2 text-sm text-primary"><CheckCircle2 className="size-4" /> Motor conectado!</p>}
          {status === "fail" && <p className="flex items-center gap-2 text-sm text-destructive"><XCircle className="size-4" /> Não encontrei o motor nesse endereço. Ele está ligado?</p>}
        </section>
      </div>
    </main>
  );
}
