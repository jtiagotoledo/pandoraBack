const BASE_URL = "https://api.mercadolibre.com";
const HEADERS = {
  "User-Agent": "Mozilla/5.0 (RadarProdutos/1.0)",
};

function calcularMediana(valores) {
  if (!valores.length) return 0;
  const ordenados = [...valores].sort((a, b) => a - b);
  const meio = Math.floor(ordenados.length / 2);

  if (ordenados.length % 2 === 0) {
    return (ordenados[meio - 1] + ordenados[meio]) / 2;
  }
  return ordenados[meio];
}

async function fetchJson(url) {
  const resp = await fetch(url, {
    headers: HEADERS,
    signal: AbortSignal.timeout(10000),
  });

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
    console.log("  Resposta:", rawText.slice(0, 200));
  }
  console.log();
}

async function verTendencias(categoriaId = null) {
  const url = categoriaId
    ? `${BASE_URL}/trends/MLB/${categoriaId}`
    : `${BASE_URL}/trends/MLB`;

  console.log(`=== 2. TENDÊNCIAS DE BUSCA (${url}) ===`);
  const { status, json, rawText } = await fetchJson(url);
  console.log(`Status HTTP: ${status}`);

  if (status === 200 && Array.isArray(json)) {
    for (const item of json.slice(0, 15)) {
      console.log(`  Termo: ${item.keyword} | URL: ${item.url}`);
    }
  } else {
    console.log("  Resposta:", rawText.slice(0, 200));
  }
  console.log();
}

async function analisarTermo(termo) {
  console.log(`=== 3. RAIO-X DO TERMO: '${termo}' ===`);
  const params = new URLSearchParams({ q: termo, limit: "20" });
  const url = `${BASE_URL}/sites/MLB/search?${params.toString()}`;

  const { status, json, rawText } = await fetchJson(url);
  console.log(`Status HTTP: ${status}`);

  if (status === 200 && json) {
    const totalAnuncios = json.paging?.total ?? 0;
    const resultados = Array.isArray(json.results) ? json.results : [];
    const precos = resultados
      .map((item) => item.price)
      .filter((price) => typeof price === "number");

    if (precos.length > 0) {
      const minPreco = Math.min(...precos);
      const maxPreco = Math.max(...precos);
      const medianaPreco = calcularMediana(precos);

      console.log(`  Total de anúncios encontrados: ${totalAnuncios}`);
      console.log(`  Preço mínimo (top 20): R$ ${minPreco.toFixed(2)}`);
      console.log(`  Preço mediano (top 20): R$ ${medianaPreco.toFixed(2)}`);
      console.log(`  Preço máximo (top 20): R$ ${maxPreco.toFixed(2)}`);
      console.log("\n  Exemplos de títulos no topo:");

      for (const item of resultados.slice(0, 5)) {
        console.log(`   - R$ ${Number(item.price).toFixed(2)} | ${item.title}`);
      }
    } else {
      console.log("  Nenhum preço encontrado nos resultados.");
    }
  } else {
    console.log("  Resposta:", rawText.slice(0, 200));
  }
  console.log();
}

async function main() {
  await listarCategorias();
  await verTendencias();
  await verTendencias("MLB1000");
  await analisarTermo("sensor zigbee");
}

main().catch((err) => {
  console.error("Erro na execução:", err);
});