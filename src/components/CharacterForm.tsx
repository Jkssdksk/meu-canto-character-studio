import { useRef, useState } from "react";
import { Camera, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { CharAvatar } from "@/components/Avatar";
import { cn } from "@/lib/utils";
import { uid } from "@/lib/store";
import { RELATIONS, STYLES, type Character, type Gender } from "@/lib/types";

export const blankCharacter = (): Character => ({
  id: uid(),
  photo: "",
  name: "",
  personality: "",
  relation: "namorada",
  relationCustom: "",
  gender: "feminino",
  genderCustom: "",
  height: "",
  profession: "",
  education: "",
  styles: ["Amorosa"],
  adult: false,
  createdAt: Date.now(),
  notify: { enabled: true, start: "09:00", end: "22:00", everyHours: 6, lastSentAt: 0 },
});

async function resize(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.src = url;
  await img.decode();
  const size = 480;
  const scale = Math.max(size / img.width, size / img.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, (size - img.width * scale) / 2, (size - img.height * scale) / 2, img.width * scale, img.height * scale);
  URL.revokeObjectURL(url);
  return canvas.toDataURL("image/jpeg", 0.82);
}

function Chip({ on, children, onClick }: { on: boolean; children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={cn(
        "rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors",
        on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground",
      )}
    >
      {children}
    </button>
  );
}

export function CharacterForm({
  initial,
  submitLabel,
  onSave,
}: {
  initial: Character;
  submitLabel: string;
  onSave: (c: Character) => void;
}) {
  const [c, setC] = useState(initial);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const set = <K extends keyof Character>(k: K, v: Character[K]) => setC((p) => ({ ...p, [k]: v }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!c.name.trim()) return setError("Dê um nome para sua personagem.");
    if (c.relation === "customizado" && !c.relationCustom.trim()) return setError("Explique o que ela será para você.");
    onSave({ ...c, name: c.name.trim() });
  };

  return (
    <form onSubmit={submit} className="space-y-7 pb-28">
      <div className="flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="relative size-32 overflow-hidden rounded-[2rem] ring-4 ring-secondary"
          aria-label="Adicionar foto da personagem"
        >
          <CharAvatar src={c.photo} name={c.name} className="size-full" />
          <span className="absolute bottom-1.5 right-1.5 grid size-9 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg">
            <Camera className="size-4" />
          </span>
        </button>
        <span className="text-sm text-muted-foreground">{c.photo ? "Toque para trocar a foto" : "Adicionar foto"}</span>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          hidden
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (f) set("photo", await resize(f));
          }}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="name">Nome da personagem</Label>
        <Input id="name" value={c.name} onChange={(e) => set("name", e.target.value)} placeholder="Ex: Luna" className="h-12 rounded-2xl" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="personality">Personalidade</Label>
        <Textarea
          id="personality"
          value={c.personality}
          onChange={(e) => set("personality", e.target.value)}
          placeholder="Ex: Doce, curiosa, ama livros e chuva. Sempre pergunta como foi meu dia."
          className="min-h-28 rounded-2xl"
        />
      </div>

      <fieldset className="space-y-3">
        <legend className="mb-3 text-sm font-semibold">O que ela(e) será para você?</legend>
        <div className="flex flex-wrap gap-2">
          {RELATIONS.map((r) => (
            <Chip key={r.value} on={c.relation === r.value} onClick={() => set("relation", r.value)}>
              {r.label}
            </Chip>
          ))}
        </div>
        {c.relation === "customizado" && (
          <Textarea
            aria-label="Explique a relação"
            value={c.relationCustom}
            onChange={(e) => set("relationCustom", e.target.value)}
            placeholder="Explique como ela deve agir com você. Ex: minha melhor amiga de infância que virou rival."
            className="rounded-2xl"
          />
        )}
      </fieldset>

      <section className="space-y-5 rounded-3xl border border-border bg-card p-5">
        <h2 className="font-display text-lg">Sobre a personagem</h2>
        <fieldset className="space-y-3">
          <legend className="mb-3 text-sm font-semibold">Gênero</legend>
          <div className="flex flex-wrap gap-2">
            {(["feminino", "masculino", "outro"] as Gender[]).map((g) => (
              <Chip key={g} on={c.gender === g} onClick={() => set("gender", g)}>
                {g.charAt(0).toUpperCase() + g.slice(1)}
              </Chip>
            ))}
          </div>
          {c.gender === "outro" && (
            <Input aria-label="Qual gênero" value={c.genderCustom} onChange={(e) => set("genderCustom", e.target.value)} placeholder="Como ela(e) se identifica?" className="rounded-2xl" />
          )}
        </fieldset>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="height">Altura</Label>
            <Input id="height" value={c.height} onChange={(e) => set("height", e.target.value)} placeholder="1,65 m" className="rounded-2xl" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="profession">Profissão <span className="font-normal text-muted-foreground">(opcional)</span></Label>
            <Input id="profession" value={c.profession} onChange={(e) => set("profession", e.target.value)} placeholder="Designer" className="rounded-2xl" />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="education">Educação <span className="font-normal text-muted-foreground">(opcional)</span></Label>
          <Input id="education" value={c.education} onChange={(e) => set("education", e.target.value)} placeholder="Faculdade de Letras" className="rounded-2xl" />
        </div>
      </section>

      <fieldset>
        <legend className="mb-1 text-sm font-semibold">Estilo de resposta</legend>
        <p className="mb-3 text-xs text-muted-foreground">Escolha um ou mais.</p>
        <div className="flex flex-wrap gap-2">
          {STYLES.map((s) => (
            <Chip
              key={s}
              on={c.styles.includes(s)}
              onClick={() => set("styles", c.styles.includes(s) ? c.styles.filter((x) => x !== s) : [...c.styles, s])}
            >
              {s}
            </Chip>
          ))}
        </div>
      </fieldset>

      <div className="flex items-center justify-between gap-4 rounded-3xl border border-border bg-card p-5">
        <div className="min-w-0">
          <Label htmlFor="adult" className="text-sm">Conteúdo +18</Label>
          <p className="text-xs text-muted-foreground">Só ative se você for maior de idade.</p>
        </div>
        <Switch id="adult" checked={c.adult} onCheckedChange={(v) => set("adult", v)} />
      </div>

      <div className="fixed inset-x-0 bottom-0 z-10 mx-auto max-w-md bg-linear-to-t from-background via-background to-transparent px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-6">
        {error && <p role="alert" className="mb-2 text-center text-sm text-destructive">{error}</p>}
        <Button type="submit" className="h-14 w-full rounded-full text-base font-bold shadow-lg">
          <Heart className="size-5" /> {submitLabel}
        </Button>
      </div>
    </form>
  );
}
