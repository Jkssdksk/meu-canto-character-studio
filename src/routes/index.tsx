import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus, Settings, UserRound } from "lucide-react";
import { useAppState } from "@/lib/store";
import { relationLabel } from "@/lib/types";
import { CharAvatar } from "@/components/Avatar";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Minhas personagens — Coração" }] }),
  component: Home,
});

function Home() {
  const state = useAppState();
  const chars = state?.characters ?? [];
  const last = (id: string) => state?.messages[id]?.at(-1);

  return (
    <main className="relative mx-auto min-h-dvh max-w-md bg-glow px-5 pb-32 pt-8">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-[1.9rem] leading-tight">Minhas personagens</h1>
        <Link to="/configuracoes" aria-label="Configurações" className="grid size-11 place-items-center rounded-full bg-card shadow-sm">
          <Settings className="size-5" />
        </Link>
      </header>

      {!state ? null : chars.length === 0 ? (
        <>
          <section className="mt-10 rounded-[2rem] border border-border bg-card p-8 text-center shadow-sm">
            <div className="mx-auto grid size-44 place-items-center rounded-[1.75rem] bg-secondary text-primary">
              <UserRound className="size-16" strokeWidth={1.5} />
            </div>
            <h2 className="mt-7 font-display text-[1.65rem] leading-snug">Você ainda não criou nenhuma personagem</h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Dê um rosto, um nome e uma personalidade. Ela vai lembrar de você e conversar do seu jeito.
            </p>
          </section>
          <div className="fixed inset-x-0 bottom-0 mx-auto max-w-md px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            <div className="mb-3 flex justify-end">
              <Fab />
            </div>
            <Link to="/nova" className="flex h-14 items-center justify-center rounded-full bg-primary text-base font-bold text-primary-foreground shadow-lg">
              + Criar minha primeira IA
            </Link>
          </div>
        </>
      ) : (
        <>
          <ul className="grid grid-cols-2 gap-4">
            {chars.map((c) => {
              const m = last(c.id);
              const unread = m?.role === "assistant";
              return (
                <li key={c.id}>
                  <Link to="/chat/$id" params={{ id: c.id }} className="block rounded-[1.6rem] border border-border bg-card p-2.5 shadow-sm transition-transform active:scale-[0.97]">
                    <div className="relative">
                      <CharAvatar src={c.photo} name={c.name} className="aspect-square w-full rounded-[1.15rem]" />
                      {unread && <span className="absolute right-2 top-2 size-3 rounded-full bg-primary ring-2 ring-card" aria-label="Nova mensagem" />}
                    </div>
                    <div className="px-1.5 pb-1.5 pt-3">
                      <h2 className="truncate font-display text-lg leading-tight">{c.name}</h2>
                      <p className="mt-1 truncate text-xs font-bold uppercase tracking-wide text-primary">{relationLabel(c)}</p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{c.personality || c.styles.join(", ") || "—"}</p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] right-[max(1rem,calc(50vw-14rem+1rem))]">
            <Fab />
          </div>
        </>
      )}
    </main>
  );
}

function Fab() {
  return (
    <Link to="/nova" aria-label="Criar nova personagem" className="grid size-14 place-items-center rounded-full bg-foreground text-background shadow-xl">
      <Plus className="size-6" />
    </Link>
  );
}
