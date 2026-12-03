import { describe, expect, it } from "vitest";
import { parseReply, splitActions } from "@/lib/engine";
import { inWindow } from "@/lib/notify";

describe("engine", () => {
  it("text between asterisks is an action", () => {
    expect(splitActions("oi *se aproximou dela* tudo bem?")).toEqual([
      { type: "fala", text: "oi " },
      { type: "acao", text: "se aproximou dela" },
      { type: "fala", text: " tudo bem?" },
    ]);
  });
  it("strips commands from the visible reply", () => {
    const r = parseReply('Oi amor\n<<comando>>{"tool":"memoria_adicionar","texto":"gosta de café"}<</comando>>');
    expect(r.text).toBe("Oi amor");
    expect(r.commands).toEqual([{ tool: "memoria_adicionar", texto: "gosta de café" }]);
  });
});

describe("notification window", () => {
  const at = (h: number) => new Date(2026, 0, 1, h, 0);
  it("respects 09:00–22:00", () => {
    expect(inWindow(at(10), "09:00", "22:00")).toBe(true);
    expect(inWindow(at(23), "09:00", "22:00")).toBe(false);
  });
  it("handles windows crossing midnight", () => {
    expect(inWindow(at(1), "22:00", "02:00")).toBe(true);
    expect(inWindow(at(12), "22:00", "02:00")).toBe(false);
  });
});
