import { Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";

export function PageHeader({ title, chatId }: { title: string; chatId?: string }) {
  return (
    <header className="sticky top-0 z-10 flex items-center gap-2 bg-background/85 px-3 py-3 backdrop-blur-md">
      <Link {...(chatId ? { to: "/chat/$id" as const, params: { id: chatId } } : { to: "/" as const })} aria-label="Voltar" className="grid size-10 place-items-center rounded-full hover:bg-muted">
        <ChevronLeft className="size-5" />
      </Link>
      <h1 className="font-display text-xl">{title}</h1>
    </header>
  );
}
