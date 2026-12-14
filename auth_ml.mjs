import "dotenv/config";
import { readFile, writeFile } from "node:fs/promises";

const TOKEN_FILE = new URL("./ml_token.json", import.meta.url);
const OAUTH_URL = "https://api.mercadolibre.com/oauth/token";
const MARGEM_SEGURANCA_MS = 10 * 60 * 1000; // Renova 10 min antes de expirar

let refreshPromise = null;

async function lerEstadoToken() {
  try {
    const raw = await readFile(TOKEN_FILE, "utf8");
    const parsed = JSON.parse(raw);

    // Se ainda não tiver expires_at, calcula a partir de expires_in (padrão 6h = 21600s)
    const expiresInMs = (Number(parsed.expires_in) || 21600) * 1000;
    const expiresAt =
      typeof parsed.expires_at === "number"
        ? parsed.expires_at
        : Date.now() + expiresInMs;

    return { ...parsed, expires_at: expiresAt };
  } catch {
    return null;
  }
}

export async function renovarAccessToken(estadoAtual = null) {
  // Evita chamadas simultâneas de refresh_token
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    const clientId = process.env.ML_CLIENT_ID;
    const clientSecret = process.env.ML_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      throw new Error("Defina ML_CLIENT_ID e ML_CLIENT_SECRET no .env antes de rodar.");
    }

    const base = estadoAtual ?? (await lerEstadoToken());
    const refreshToken = base?.refresh_token || process.env.ML_REFRESH_TOKEN;

    if (!refreshToken) {
      throw new Error("Nenhum refresh_token encontrado em ml_token.json ou ML_REFRESH_TOKEN.");
    }

    const body = new URLSearchParams({
      grant_type: "refresh_token",
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
    });

    const resp = await fetch(OAUTH_URL, {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/x-www-form-urlencoded",
      },
      body,
      signal: AbortSignal.timeout(10000),
    });

    const data = await resp.json();

    if (!resp.ok || !data.access_token) {
      throw new Error(`Falha ao renovar token (${resp.status}): ${JSON.stringify(data)}`);
    }

    const expiresInMs = (Number(data.expires_in) || 21600) * 1000;
    const novoEstado = {
      ...data,
      updated_at: new Date().toISOString(),
      expires_at: Date.now() + expiresInMs,
    };

    await writeFile(TOKEN_FILE, JSON.stringify(novoEstado, null, 2), "utf8");
    return novoEstado.access_token;
  })();

  try {
    return await refreshPromise;
  } finally {
    refreshPromise = null;
  }
}

export async function obterAccessToken({ forcarRenovacao = false } = {}) {
  const estado = await lerEstadoToken();

  if (estado?.access_token && !forcarRenovacao) {
    const aindaValido = Date.now() < estado.expires_at - MARGEM_SEGURANCA_MS;
    if (aindaValido) {
      return estado.access_token;
    }
  }

  return renovarAccessToken(estado);
}