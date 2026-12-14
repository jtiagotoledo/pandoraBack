// gerar_auth_pkce.mjs
import crypto from "node:crypto";

const CLIENT_ID = "3384149814906263";
const REDIRECT_URI = "https://solardev.dpdns.org";

// Gera code_verifier aleatório (43 a 128 chars URL-safe)
const codeVerifier = crypto.randomBytes(32).toString("base64url");

// Gera code_challenge com SHA-256 em base64url
const codeChallenge = crypto
  .createHash("sha256")
  .update(codeVerifier)
  .digest("base64url");

const authUrl = new URL("https://auth.mercadolivre.com.br/authorization");
authUrl.searchParams.set("response_type", "code");
authUrl.searchParams.set("client_id", CLIENT_ID);
authUrl.searchParams.set("redirect_uri", REDIRECT_URI);
authUrl.searchParams.set("code_challenge", codeChallenge);
authUrl.searchParams.set("code_challenge_method", "S256");

console.log("=== GUARDE ESTE CODE_VERIFIER (você vai usar no próximo passo) ===");
console.log(codeVerifier);
console.log("\n=== ABRA ESTA URL NO NAVEGADOR ===");
console.log(authUrl.toString());