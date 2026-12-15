import "dotenv/config";
import { readFile, writeFile } from "node:fs/promises";

const TOKEN_FILE = new URL("./ml_token.json", import.meta.url);
const OAUTH_URL = "https://api.mercadolibre.com/oauth/token";

async function lerToken() {
  try {
    return JSON.parse(await readFile(TOKEN_FILE, "utf8"));
  } catch {
    return null;
  }
}

export async function renovarAccessToken() {
  const atual = await lerToken();
  const refreshToken = atual?.refresh_token || process.env.ML_REFRESH_TOKEN;
  const clientId = process.env.ML_CLIENT_ID;
  const clientSecret = process.env.ML_CLIENT_SECRET;

  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error("Faltam ML_CLIENT_ID, ML_CLIENT_SECRET ou refresh_token.");
  }

  const resp = await fetch(OAUTH_URL, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
    }),
  });

  const data = await resp.json();
  if (!resp.ok || !data.access_token) {
    throw new Error(`Erro ao renovar token (${resp.status}): ${JSON.stringify(data)}`);
  }

  const salvo = {
    ...data,
    expires_at: Date.now() + (Number(data.expires_in) || 21600) * 1000,
  };

  await writeFile(TOKEN_FILE, JSON.stringify(salvo, null, 2), "utf8");
  return salvo.access_token;
}

export async function obterAccessToken(forcar = false) {
  const token = await lerToken();

  if (!forcar && token?.access_token && token?.expires_at && Date.now() < token.expires_at - 60000) {
    return token.access_token;
  }

  return renovarAccessToken();
}