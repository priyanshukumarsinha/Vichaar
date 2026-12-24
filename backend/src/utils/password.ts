// Password hashing with PBKDF2 from Web Crypto, which Cloudflare Workers support natively.
// Stored format: pbkdf2$<iterations>$<salt, base64>$<hash, base64>

// Workers reject PBKDF2 above 100,000 iterations.
const ITERATIONS = 100_000;
const SALT_BYTES = 16;
const HASH_BITS = 256;
const PREFIX = "pbkdf2";

const toBase64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));

const fromBase64 = (value: string) =>
  Uint8Array.from(atob(value), (char) => char.charCodeAt(0));

const derive = async (
  password: string,
  salt: BufferSource,
  iterations: number
) => {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );

  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations },
    key,
    HASH_BITS
  );

  return new Uint8Array(bits);
};

// Compares every byte, so timing does not reveal where two values differ.
const isEqual = (a: Uint8Array, b: Uint8Array) => {
  if (a.length !== b.length) return false;

  let difference = 0;
  for (let i = 0; i < a.length; i++) difference |= a[i] ^ b[i];

  return difference === 0;
};

export const isHashed = (stored: string) => stored.startsWith(`${PREFIX}$`);

export const hashPassword = async (password: string) => {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const hash = await derive(password, salt, ITERATIONS);

  return [PREFIX, ITERATIONS, toBase64(salt), toBase64(hash)].join("$");
};

export const verifyPassword = async (password: string, stored: string) => {
  // Accounts created before hashing was added still hold plain text.
  // loginUser replaces it with a hash the next time they sign in.
  if (!isHashed(stored)) {
    const encoder = new TextEncoder();
    return isEqual(encoder.encode(password), encoder.encode(stored));
  }

  const [, iterations, salt, hash] = stored.split("$");
  const actual = await derive(password, fromBase64(salt), Number(iterations));

  return isEqual(actual, fromBase64(hash));
};
