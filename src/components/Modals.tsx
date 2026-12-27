"use client";
import type { ReactNode } from "react";
import type { Character, Config } from "../types/chat";
export function Drawer({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  return <div className="fixed inset-0 z-20 flex items-end justify-center bg-black/60 backdrop-blur-md" onClick={close}>
    <div className="glass up max-h-[85dvh] w-full max-w-md space-y-3 overflow-y-auto rounded-t-3xl p-5 pb-8" onClick={e => e.stopPropagation()}>
      <div className="flex items-center justify-between"><h2 className="text-xl font-bold">{title}</h2><button className="btn" onClick={close}>Cerrar</button></div>
      {children}
    </div>
  </div>;
}
const PRESETS = [["Groq", "https://api.groq.com/openai/v1", "openai/gpt-oss-120b"], ["OpenRouter", "https://openrouter.ai/api/v1", ""], ["OpenAI", "https://api.openai.com/v1", ""], ["Otra", "", ""]];
export function ApiFields({ cfg, set }: { cfg: Config; set: (c: Config) => void }) {
  return <>
    <div className="flex gap-2">{PRESETS.map(([n, baseUrl, model]) => <button key={n} className={`btn glass flex-1 ${cfg.baseUrl === baseUrl ? "main" : ""}`} onClick={() => set({ ...cfg, baseUrl, model, apiKey: "" })}>{n}</button>)}</div>
    {(["baseUrl", "model", "apiKey"] as const).map(k => <input key={k} className="field" type={k === "apiKey" ? "password" : "text"} placeholder={{ baseUrl: "URL base", model: "Modelo", apiKey: "API key (vacía = modo demo)" }[k]} value={cfg[k]} onChange={e => set({ ...cfg, [k]: e.target.value })} />)}
    <label className="block text-sm">Creatividad: {cfg.temp}<input className="w-full" type="range" min="0.1" max="1.5" step="0.1" value={cfg.temp} onChange={e => set({ ...cfg, temp: Number(e.target.value) })} /></label>
  </>;
}
export function Creator({ close, save }: { close: () => void; save: (c: Character) => void }) {
  return <Drawer title="Crear personaje" close={close}>
    <form className="space-y-3" onSubmit={e => {
      e.preventDefault();
      const f = new FormData(e.currentTarget); const v = (k: string) => String(f.get(k) ?? "").trim();
      save({ id: "u" + Date.now(), name: v("name"), tag: v("tag"), genre: v("genre") || "Original", badge: "⚡ Nuevo", bg: v("bg") || "linear-gradient(160deg,#6d28d9,#070709)", greeting: v("greeting"), prompt: `Eres ${v("name")}, un personaje adulto. ${v("prompt")} Escenario: ${v("scene")}`, memories: [], demo: ["*Te escucha con atención.* Cuéntame más.", "*Sonríe.* No me lo esperaba."] });
      close();
    }}>
      {[["name", "Nombre"], ["tag", "Frase corta"], ["genre", "Categoría"], ["bg", "URL de imagen (https)"], ["greeting", "Saludo inicial con *acciones*"], ["prompt", "Personalidad"], ["scene", "Escenario"]].map(([k, p]) => <input key={k} name={k} className="field" placeholder={p} required={k === "name" || k === "greeting"} />)}
      <label className="flex gap-2 text-sm"><input type="checkbox" required /> Es adulto y no imita a una persona real</label>
      <button className="btn main w-full">Guardar</button>
    </form>
  </Drawer>;
}
