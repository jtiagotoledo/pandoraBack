import "dotenv/config";

import { readFile, writeFile } from "node:fs/promises";

const TOKEN_FILE = "./ml_token.json";

async function renovarToken() {
  const clientId = process.env.ML_CLIENT_ID;
  const clientSecret = process.env.ML_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("Defina ML_CLIENT_ID e ML_CLIENT_SECRET antes de rodar.");
  }

  let currentData = {};
  try {
    currentData = JSON.parse(await readFile(TOKEN_FILE, "utf8"));
  } catch {
    // Se ainda não existe ml_token.json, lê ML_REFRESH_TOKEN do ambiente
  }

  const refreshToken = currentData.refresh_token || process.env.ML_REFRESH_TOKEN;

  if (!refreshToken) {
    throw new Error("Nenhum refresh_token encontrado em ml_token.json ou ML_REFRESH_TOKEN.");
  }

  const body = new URLSearchParams({
    grant_type: "refresh_token",
    client_id: clientId,
    client_secret: clientSecret,
    refresh_token: refreshToken,
  });

  const res = await fetch("https://api.mercadolibre.com/oauth/token", {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/x-www-form-urlencoded",
    },
    body,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(`Falha ao renovar token (${res.status}): ${JSON.stringify(data)}`);
  }

  await writeFile(TOKEN_FILE, JSON.stringify(data, null, 2), "utf8");
  console.log("Token renovado com sucesso. Novo access_token:", data.access_token);
  return data.access_token;
}

renovarToken().catch((err) => {
  console.error(err.message);
  process.exit(1);
});