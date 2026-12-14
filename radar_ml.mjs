import { obterAccessToken } from "./auth_ml.mjs";

const BASE_URL = "https://api.mercadolibre.com";

function calcularMediana(valores) {
  if (!valores.length) return 0;
  const ordenados = [...valores].sort((a, b) => a - b);
  const meio = Math.floor(ordenados.length / 2);
  return ordenados.length % 2 === 0
    ? (ordenados[meio - 1] + ordenados[meio]) / 2
    : ordenados[meio];
}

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
    for (const item of json.slice(0, 15)) {
      console.log(`  Termo: ${item.keyword} | URL: ${item.url}`);
    }
  } else {
    console.log("  Resposta:", rawText.slice(0, 250));
  }
  console.log();
}

async function analisarTermo(termo) {
  console.log(`=== 3. RAIO-X DO TERMO: '${termo}' ===`);
  const params = new URLSearchParams({ q: termo, limit: "20" });
  const { status, json, rawText } = await fetchJson(`${BASE_URL}/sites/MLB/search?${params}`);
  console.log(`Status HTTP: ${status}`);

  if (status === 200 && json) {
    const total = json.paging?.total ?? 0;
    const resultados = Array.isArray(json.results) ? json.results : [];
    const precos = resultados.map((r) => r.price).filter((p) => typeof p === "number");

    console.log(`  Total de anúncios: ${total}`);
    if (precos.length) {
      console.log(`  Mínimo: R$ ${Math.min(...precos).toFixed(2)}`);
      console.log(`  Mediana: R$ ${calcularMediana(precos).toFixed(2)}`);
      console.log(`  Máximo: R$ ${Math.max(...precos).toFixed(2)}`);
      console.log("  Top 5 títulos:");
      for (const item of resultados.slice(0, 5)) {
        console.log(`   - R$ ${Number(item.price).toFixed(2)} | ${item.title}`);
      }
    }
  } else {
    console.log("  Resposta:", rawText.slice(0, 250));
  }
  console.log();
}

async function main() {
  await listarCategorias();
  await verTendencias();
  await verTendencias("MLB1000");
  await analisarTermo("sensor zigbee");
}

main().catch(console.error);