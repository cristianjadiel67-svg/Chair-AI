"use client";
import { useEffect, useRef, useState } from "react";
import type { Character, Config, Msg } from "../types/chat";
import { background, useStored } from "./useStored";
import { ApiFields, Drawer } from "./Modals";

const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
const Rp = ({ t }: { t: string }) => <>{t.split(/(\*[^*]+\*)/g).map((p, i) => p.length > 2 && p.startsWith("*") && p.endsWith("*") ? <em key={i} className="text-violet-200/80">{p.slice(1, -1)}</em> : <span key={i}>{p}</span>)}</>;

export default function ChatRoom({ c, back, cfg, setCfg }: { c: Character; back: () => void; cfg: Config; setCfg: (c: Config) => void }) {
  const first: Msg[] = [{ role: "assistant", variants: [c.greeting], i: 0 }];
  const [msgs, setMsgs] = useStored<Msg[]>("pn_chat_" + c.id, first);
  const [mem, setMem] = useStored<string[]>("pn_mem_" + c.id, c.memories);
  const [bg, setBg] = useStored("pn_bg_" + c.id, c.bg);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [hud, setHud] = useState(true);
  const [settings, setSettings] = useState(false);
  const [edit, setEdit] = useState(-1);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView(); }, [msgs, hud]);

  async function run(history: Msg[], prev?: Msg, extra?: string) {
    setBusy(true);
    const variants = prev?.variants ?? [];
    const show = (t: string) => setMsgs([...history, { role: "assistant", variants: [...variants, t], i: variants.length }]);
    show("");
    try {
      let out = "";
      if (!cfg.apiKey) {
        await wait(700);
        for (const w of c.demo[(history.length + variants.length) % c.demo.length].split(" ")) { out += w + " "; show(out); await wait(55); }
      } else {
        const messages = history.map(m => ({ role: m.role, content: m.variants[m.i] }));
        if (extra) messages.push({ role: "user", content: extra });
        const r = await fetch("/api/chat", { method: "POST", body: JSON.stringify({ ...cfg, system: `${c.prompt}\nRecuerdos: ${mem.join("; ")}`, messages }) });
        if (!r.ok || !r.body) throw new Error((await r.text()).slice(0, 200));
        const reader = r.body.getReader(); const dec = new TextDecoder(); let buf = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          const lines = buf.split("\n"); buf = lines.pop() ?? "";
          for (const l of lines) {
            if (!l.startsWith("data:") || l.includes("[DONE]")) continue;
            try { out += JSON.parse(l.slice(5)).choices?.[0]?.delta?.content ?? ""; show(out); } catch {}
          }
        }
        if (!out) throw new Error("respuesta vacía");
      }
    } catch (e) { show("No se pudo responder: " + (e as Error).message); }
    setBusy(false);
  }
  const send = (t: string) => { if (!t.trim() || busy) return; setText(""); run([...msgs, { role: "user", variants: [t.trim()], i: 0 }]); };
  const patch = (n: number, m: Msg) => setMsgs(msgs.map((x, k) => k === n ? m : x));
  const exportTxt = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([msgs.map(m => `${m.role === "user" ? "Tú" : c.name}: ${m.variants[m.i]}`).join("\n\n")], { type: "text/plain" }));
    a.download = "chat.txt"; a.click();
  };

  return <div className="relative flex h-full flex-col" style={background(bg)}>
    {hud && <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/75 to-transparent" />}
    <header className="glass relative z-10 m-2 flex items-center gap-2 rounded-2xl p-1">
      <button className="btn" onClick={back} aria-label="Volver">‹</button>
      <b className="flex-1 truncate">{c.name}</b>
      <button className="btn" onClick={() => setHud(!hud)}>{hud ? "Solo arte" : "Ver chat"}</button>
      <button className="btn" onClick={() => setSettings(true)} disabled={busy}>Ajustes</button>
    </header>
    {hud && <>
      <div className="relative flex gap-2 overflow-x-auto px-2">
        {mem.map((m, n) => <button key={n} className="glass shrink-0 rounded-full px-3 py-1 text-xs" onClick={() => confirm("¿Borrar este recuerdo?") && setMem(mem.filter((_, k) => k !== n))}>{m} ×</button>)}
        <button className="glass shrink-0 rounded-full px-3 py-1 text-xs" onClick={() => { const m = prompt("Nuevo recuerdo")?.trim(); if (m) setMem([...mem, m]); }}>+ Recuerdo</button>
      </div>
      <div className="relative mt-[28dvh] flex-1 space-y-3 overflow-y-auto p-3">
        {msgs.map((m, n) => {
          const me = m.role === "user", last = n === msgs.length - 1, t = m.variants[m.i];
          return <div key={n} className={`up flex flex-col ${me ? "items-end" : "items-start"}`}>
            <div key={m.i} className={`side max-w-[88%] rounded-2xl px-4 py-2 whitespace-pre-wrap ${me ? "bg-violet-600/80" : "glass"}`}>
              {edit === n ? <textarea autoFocus className="field w-72" rows={4} defaultValue={t} onBlur={e => { patch(n, { ...m, variants: m.variants.map((v, k) => k === m.i ? e.target.value : v) }); setEdit(-1); }} />
                : t ? <><Rp t={t} />{busy && last && <span className="text-cyan-300">▍</span>}</>
                : <span className="flex gap-1 py-2" aria-label="Escribiendo"><i className="dot" /><i className="dot" /><i className="dot" /></span>}
            </div>
            {!busy && <div className="flex items-center gap-3 px-2 py-1 text-xs text-zinc-400">
              <button onClick={() => setEdit(n)}>Editar</button>
              {n > 0 && <button onClick={() => confirm("¿Borrar desde aquí?") && setMsgs(msgs.slice(0, n))}>Rebobinar</button>}
              {!me && last && n > 0 && <>
                <button onClick={() => run(msgs.slice(0, -1), m)}>↻ Otra</button>
                <button onClick={() => run(msgs, undefined, "(Continúa la escena.)")}>+ Continuar</button>
              </>}
              {m.variants.length > 1 && <span><button className="px-2" onClick={() => patch(n, { ...m, i: Math.max(0, m.i - 1) })}>‹</button>{m.i + 1} / {m.variants.length}<button className="px-2" onClick={() => patch(n, { ...m, i: Math.min(m.variants.length - 1, m.i + 1) })}>›</button></span>}
            </div>}
          </div>;
        })}
        <div ref={end} />
      </div>
      <div className="relative space-y-2 p-2 pb-[calc(env(safe-area-inset-bottom)+8px)]">
        <div className="flex gap-2 overflow-x-auto">{["*Me acerco con cautela*", "¿Qué está pasando?", "*Le susurro:* Confío en ti"].map(s => <button key={s} className="glass shrink-0 rounded-full px-3 py-1 text-sm" onClick={() => send(s)}>{s}</button>)}</div>
        <form className="flex gap-2" onSubmit={e => { e.preventDefault(); send(text); }}>
          <input className="field" value={text} onChange={e => setText(e.target.value)} placeholder="Escribe tu respuesta" />
          <button className="btn main" disabled={busy}>Enviar</button>
        </form>
      </div>
    </>}
    {settings && <Drawer title="Ajustes" close={() => setSettings(false)}>
      <ApiFields cfg={cfg} set={setCfg} />
      <input className="field" placeholder="URL de otro fondo (https)" onBlur={e => e.target.value.startsWith("https://") && setBg(e.target.value)} />
      <div className="flex gap-2">
        <button className="btn glass flex-1" onClick={exportTxt}>Exportar .txt</button>
        <button className="btn glass flex-1" onClick={() => { setMsgs(first); setBg(c.bg); setSettings(false); }}>Reiniciar</button>
      </div>
    </Drawer>}
  </div>;
}
