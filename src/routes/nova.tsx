import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { actions } from "@/lib/store";
import { CharacterForm, blankCharacter } from "@/components/CharacterForm";
import { PageHeader } from "@/components/PageHeader";

export const Route = createFileRoute("/nova")({
  head: () => ({ meta: [{ title: "Nova personagem — Coração" }] }),
  component: New,
});

function New() {
  const navigate = useNavigate();
  const [initial] = useState(blankCharacter);
  return (
    <main className="mx-auto min-h-dvh max-w-md">
      <PageHeader title="Nova personagem" />
      <div className="px-5 pt-2">
        <CharacterForm
          initial={initial}
          submitLabel="Salvar e conversar"
          onSave={(c) => {
            actions.saveCharacter({ ...c, createdAt: Date.now() });
            navigate({ to: "/chat/$id", params: { id: c.id } });
          }}
        />
      </div>
    </main>
  );
}
