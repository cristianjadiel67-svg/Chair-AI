export type Character = { id: string; name: string; tag: string; genre: string; badge: string; bg: string; greeting: string; prompt: string; memories: string[]; demo: string[] };
export type Msg = { role: "user" | "assistant"; variants: string[]; i: number };
export type Config = { apiKey: string; baseUrl: string; model: string; temp: number };
