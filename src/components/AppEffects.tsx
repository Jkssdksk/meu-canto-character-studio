import { useEffect } from "react";
import { actions, getState, useAppState } from "@/lib/store";
import { notificationText, shouldNotify } from "@/lib/notify";

export const THEME_SCRIPT = `try{var t=(JSON.parse(localStorage.getItem("ai-companion:v1")||"{}").settings||{}).theme||"sistema";if(t==="escuro"||(t==="sistema"&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

/** Applies the theme and runs the per-character notification loop while the app is open. */
export function AppEffects() {
  const state = useAppState();
  const theme = state?.settings.theme;

  useEffect(() => {
    if (!theme) return;
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const apply = () =>
      document.documentElement.classList.toggle("dark", theme === "escuro" || (theme === "sistema" && mq.matches));
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme]);

  useEffect(() => {
    const tick = () => {
      const s = getState();
      const now = new Date();
      for (const c of s.characters) {
        const msgs = s.messages[c.id] ?? [];
        const last = msgs[msgs.length - 1]?.at ?? c.createdAt;
        if (!shouldNotify(c, last, now, s.settings.muteAll)) continue;
        const text = notificationText(c);
        actions.addMessage(c.id, { role: "assistant", content: text });
        actions.patchCharacter(c.id, { notify: { ...c.notify, lastSentAt: now.getTime() } });
        if ("Notification" in window && Notification.permission === "granted") {
          const n = new Notification(c.name, { body: text.replace(/\*/g, ""), tag: c.id, ...(c.photo && { icon: c.photo }) });
          n.onclick = () => {
            window.focus();
            location.href = `/chat/${c.id}`;
          };
        }
      }
    };
    const t = setInterval(tick, 60_000);
    return () => clearInterval(t);
  }, []);

  return null;
}
