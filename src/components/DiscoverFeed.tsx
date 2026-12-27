"use client";
import type { Character } from "../types/chat";
import { background } from "./useStored";
export default function DiscoverFeed({ list, open }: { list: Character[]; open: (id: string) => void }) {
  return <div className="h-full snap-y snap-mandatory overflow-y-scroll">{list.map(c =>
    <section key={c.id} className="relative h-full snap-start snap-always" style={background(c.bg)}>
      <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/40 to-transparent" />
      <div className="absolute inset-x-4 bottom-24 space-y-3">
        <span className="glass rounded-full px-3 py-1 text-sm">{c.badge}</span>
        <h1 className="text-3xl font-bold">{c.name}</h1>
        <p className="text-zinc-300">{c.tag}</p>
        <span className="inline-block rounded-full border border-cyan-400/50 px-3 py-1 text-xs text-cyan-200">{c.genre}</span>
        <button className="btn main block h-12 w-full" onClick={() => open(c.id)}>Chatear ahora</button>
      </div>
    </section>)}
  </div>;
}
