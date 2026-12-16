import { obterAccessToken } from "./auth_ml.mjs";
import { inserirTrends, closeDb } from "./db.js";
import { enviarEmail } from "./enviaremail.js";

const BASE_URL = "https://api.mercadolibre.com";

async function montarHeaders(forcarRenovacao = false) {
  const token = await obterAccessToken({ forcarRenovacao });
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/json",
    "User-Agent": "RadarProdutos/1.0",
  };
}

async function fetchJson(url, tentativa = 1) {
  const headers = await montarHeaders(tentativa > 1);
  const resp = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(10000),
  });

  if (resp.status === 401 && tentativa === 1) {
    return fetchJson(url, 2);
  }

  const texto = await resp.text();

  let json = null;
  try {
    json = JSON.parse(texto);
  } catch {
    json = null;
  }

  return { status: resp.status, json, rawText: texto };
}

async function listarCategorias() {
  console.log("=== 1. CATEGORIAS PRINCIPAIS (MLB) ===");
  const { status, json, rawText } = await fetchJson(`${BASE_URL}/sites/MLB/categories`);
  console.log(`Status HTTP: ${status}`);
  if (status === 200 && Array.isArray(json)) {
    for (const cat of json.slice(0, 10)) {
      console.log(`  ${cat.id} -> ${cat.name}`);
    }
  } else {
    console.log("  Resposta:", rawText.slice(0, 250));
  }
  console.log();
}

async function verTendencias(categoriaId = null) {
  const url = categoriaId
    ? `${BASE_URL}/trends/MLB/${categoriaId}`
    : `${BASE_URL}/trends/MLB`;

  console.log(`=== 2. TENDÊNCIAS (${url}) ===`);
  const { status, json, rawText } = await fetchJson(url);
  console.log(`Status HTTP: ${status}`);
  if (status === 200 && Array.isArray(json)) {
    await enviarEmail(json);
    for (const [i,item] of json.entries()) {
      await inserirTrends(item.keyword,i+1);
      console.log(`  Termo: ${item.keyword} | URL: ${item.url}`);
    }
  } else {
    console.log("  Resposta:", rawText.slice(0, 250));
  }
  console.log();
}



async function main() {
  // await listarCategorias();
  await verTendencias().finally(() => closeDb());
}

await main().catch(console.error);