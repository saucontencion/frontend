import {
  createPrivateKey,
  sign as cryptoSign,
  type KeyObject,
} from "crypto";

const INTERNAL_ISSUER = "bff";
const INTERNAL_AUDIENCE = "internal-api";
const INTERNAL_SUBJECT = "bff";
const INTERNAL_ALGORITHM = "EdDSA";
const INTERNAL_TOKEN_TTL_SECONDS = 30;

let cachedKey: { raw: string; key: KeyObject } | null = null;

function getPrivateKey(): KeyObject | null {
  const raw = process.env.INTERNAL_JWT_PRIVATE_KEY;
  if (!raw) {
    return null;
  }

  if (cachedKey?.raw === raw) {
    return cachedKey.key;
  }

  try {
    const key = createPrivateKey({
      key: Buffer.from(raw, "base64"),
      format: "der",
      type: "pkcs8",
    });
    cachedKey = { raw, key };
    return key;
  } catch {
    return null;
  }
}

function encodeJson(value: unknown): string {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

// Firma un JWT interno de vida corta (EdDSA) para llamadas BFF -> Nest.
// Devuelve el valor completo del header Authorization o null si falta config.
export function createInternalAuthHeader(scope: string): string | null {
  const kid = process.env.INTERNAL_JWT_KID;
  const privateKey = getPrivateKey();
  if (!kid || !privateKey) {
    return null;
  }

  try {
    const issuedAt = Math.floor(Date.now() / 1000);
    const header = encodeJson({
      alg: INTERNAL_ALGORITHM,
      typ: "JWT",
      kid,
    });
    const payload = encodeJson({
      iss: INTERNAL_ISSUER,
      aud: INTERNAL_AUDIENCE,
      sub: INTERNAL_SUBJECT,
      scope,
      iat: issuedAt,
      exp: issuedAt + INTERNAL_TOKEN_TTL_SECONDS,
    });
    const signingInput = `${header}.${payload}`;
    const signature = cryptoSign(null, Buffer.from(signingInput), privateKey)
      .toString("base64url");
    return `Bearer ${signingInput}.${signature}`;
  } catch {
    return null;
  }
}
