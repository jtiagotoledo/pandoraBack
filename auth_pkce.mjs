// auth_ml_pkce.mjs
const CLIENT_ID = "3384149814906263";
const CLIENT_SECRET = "Uewu1K0EdU4DCOD8kqypsxNNWLoxK2tR";
const REDIRECT_URI = "https://solardev.dpdns.org";
const CODE = "TG-6b1ffa85e25da30001102538-355825287";
const CODE_VERIFIER = "MAwVpqI-AWio2lfyjHmJooUN8NskBxP230ZLHqZmq4U";

async function trocarCodePorToken() {
  const params = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: CLIENT_ID,
    client_secret: CLIENT_SECRET,
    code: CODE,
    redirect_uri: REDIRECT_URI,
    code_verifier: CODE_VERIFIER,
  });

  const resp = await fetch("https://api.mercadolibre.com/oauth/token", {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/x-www-form-urlencoded",
    },
    body: params,
  });

  const data = await resp.json();
  console.log("Status HTTP:", resp.status);
  console.log(data);
}

trocarCodePorToken().catch(console.error);