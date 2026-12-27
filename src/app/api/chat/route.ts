const RULES = "Responde en el idioma del usuario, con acciones entre *asteriscos*. Todos los personajes son adultos. No escribas contenido sexual explícito. Si el usuario indica que es menor, nada de romance ni temas sexuales. No imites personas reales. Si habla de suicidio o autolesión, sal del personaje, apóyalo y anímalo a buscar ayuda de emergencia o a alguien de confianza.";
const PRIVATE = /^(localhost|0\.|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|\[)|\.(local|internal)$/;
export async function POST(req: Request) {
  try {
    const { apiKey, baseUrl, model, temp, system, messages } = await req.json();
    const url = new URL(String(baseUrl).replace(/\/$/, "") + "/chat/completions");
    if (!apiKey || url.protocol !== "https:" || PRIVATE.test(url.hostname)) return new Response("Configuración no válida", { status: 400 });
    const r = await fetch(url, {
      method: "POST", redirect: "error",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ model, temperature: temp, stream: true, messages: [{ role: "system", content: `${system}\n\n${RULES}` }, ...messages.slice(-30)] }),
    });
    return new Response(r.body, { status: r.status, headers: { "Content-Type": r.headers.get("Content-Type") ?? "text/plain" } });
  } catch {
    return new Response("No se pudo conectar con el proveedor", { status: 502 });
  }
}
