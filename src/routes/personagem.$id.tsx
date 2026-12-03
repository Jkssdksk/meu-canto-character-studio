import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { actions, useAppState } from "@/lib/store";
import { CharacterForm } from "@/components/CharacterForm";
import { PageHeader } from "@/components/PageHeader";

export const Route = createFileRoute("/personagem/$id")({
  head: () => ({ meta: [{ title: "Editar personagem — Coração" }] }),
  component: Edit,
});

function Edit() {
  const { id } = Route.useParams();
  const state = useAppState();
  const navigate = useNavigate();
  if (!state) return null;
  const c = state.characters.find((x) => x.id === id);
  if (!c)
    return (
      <main className="mx-auto grid min-h-dvh max-w-md place-items-center p-6 text-center">
        <div>
          <p>Essa personagem não existe mais.</p>
          <Link to="/" className="mt-4 inline-block font-bold text-primary">Voltar</Link>
        </div>
      </main>
    );
  return (
    <main className="mx-auto min-h-dvh max-w-md">
      <PageHeader title="Mudar personalidade" chatId={id} />
      <div className="px-5 pt-2">
        <CharacterForm
          initial={c}
          submitLabel="Salvar mudanças"
          onSave={(n) => {
            actions.saveCharacter(n);
            navigate({ to: "/chat/$id", params: { id } });
          }}
        />
      </div>
    </main>
  );
}
