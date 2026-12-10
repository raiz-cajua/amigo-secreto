import { getStore } from "@netlify/blobs";

// Guarda cada pedido como um item separado no Netlify Blobs.
// Cada aparelho tem um id e uma senha aleatória criados no navegador:
// só quem tem a senha consegue alterar o próprio pedido.

const MAX_PEDIDOS = 300;
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

const limpa = (v, max) => String(v ?? "").replace(/\s+$/g, "").trim().slice(0, max);

async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

export default async (req) => {
  const store = getStore({ name: "pedidos", consistency: "strong" });

  if (req.method === "GET") {
    const { blobs } = await store.list();
    const itens = await Promise.all(blobs.map((b) => store.get(b.key, { type: "json" })));
    const pedidos = itens
      .filter(Boolean)
      .map(({ id, nome, texto, at }) => ({ id, nome, texto, at }));
    return json({ pedidos });
  }

  if (req.method === "POST") {
    let dados;
    try {
      dados = await req.json();
    } catch {
      return json({ erro: "Não deu para ler o pedido." }, 400);
    }
    const id = limpa(dados.id, 64);
    const token = limpa(dados.token, 64);
    const nome = limpa(dados.nome, 60);
    const texto = limpa(dados.texto, 1200);
    if (!/^[a-f0-9]{16,64}$/.test(id) || token.length < 16) return json({ erro: "Atualize a página e tente de novo." }, 400);
    if (!nome) return json({ erro: "Coloque seu nome para a família saber de quem é." }, 400);
    if (!texto) return json({ erro: "Escreva um pouquinho do que você gosta." }, 400);

    const hash = await sha256(token);
    const atual = await store.get(id, { type: "json" });
    if (atual && atual.hash !== hash) return json({ erro: "Esse pedido foi criado em outro aparelho." }, 403);
    if (!atual) {
      const { blobs } = await store.list();
      if (blobs.length >= MAX_PEDIDOS) return json({ erro: "O mural está cheio." }, 400);
    }

    await store.setJSON(id, { id, nome, texto, at: Date.now(), hash });
    return json({ ok: true });
  }

  return json({ erro: "Método não permitido." }, 405);
};

export const config = { path: "/api/pedidos" };
