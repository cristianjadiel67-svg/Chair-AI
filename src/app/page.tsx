"use client";
import { useState } from "react";
import ChatRoom from "../components/ChatRoom";
import DiscoverFeed from "../components/DiscoverFeed";
import { Creator } from "../components/Modals";
import { background, useStored } from "../components/useStored";
import { characters } from "../data/defaultCharacters";
import type { Character, Config } from "../types/chat";

export default function Page() {
  const [custom, setCustom] = useStored<Character[]>("pn_custom", []);
  const [recent, setRecent] = useStored<string[]>("pn_recent", []);
  const [cfg, setCfg] = useStored<Config>("pn_cfg", { apiKey: "", baseUrl: "https://api.groq.com/openai/v1", model: "openai/gpt-oss-120b", temp: 0.8 });
  const [tab, setTab] = useState<"feed" | "chats">("feed");
  const [active, setActive] = useState("");
  const [creating, setCreating] = useState(false);
  const all = [...characters, ...custom];
  const chat = all.find(c => c.id === active);
  const open = (id: string) => { setActive(id); setRecent([id, ...recent.filter(x => x !== id)]); };

  return <main className="relative mx-auto h-[100dvh] max-w-md overflow-hidden">
    {chat ? <ChatRoom key={chat.id} c={chat} back={() => setActive("")} cfg={cfg} setCfg={setCfg} /> : <>
      {tab === "feed" ? <DiscoverFeed list={all} open={open} /> : <div className="up h-full space-y-2 overflow-y-auto p-4 pb-24">
        <h1 className="text-2xl font-bold">Mis chats</h1>
        {!recent.length && <p className="text-zinc-400">Todavía no has hablado con nadie. Elige a alguien en Explorar.</p>}
        {recent.map(id => all.find(c => c.id === id)).map(c => c && <button key={c.id} className="glass flex w-full items-center gap-3 rounded-2xl p-3 text-left" onClick={() => open(c.id)}>
          <span className="h-14 w-14 shrink-0 rounded-full" style={background(c.bg)} />
          <span><b>{c.name}</b><br /><span className="text-sm text-zinc-400">{c.tag}</span></span>
        </button>)}
      </div>}
      <nav className="glass absolute inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+8px)] flex justify-around rounded-full p-1">
        <button className={`btn ${tab === "feed" ? "text-cyan-300" : ""}`} onClick={() => setTab("feed")}>Explorar</button>
        <button className="btn main" onClick={() => setCreating(true)}>+ Crear</button>
        <button className={`btn ${tab === "chats" ? "text-cyan-300" : ""}`} onClick={() => setTab("chats")}>Chats</button>
      </nav>
    </>}
    {creating && <Creator close={() => setCreating(false)} save={c => setCustom([...custom, c])} />}
  </main>;
}
