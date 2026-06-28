const PBKDF2_ITERATIONS = 100_000;
const SALT_BYTES = 16;

function toBase64(bytes) {
  const bin = String.fromCharCode(...bytes);
  return btoa(bin);
}

function fromBase64(base64) {
  const bin = atob(base64);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

async function deriveKey(password, salt) {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256'
    },
    keyMaterial,
    256
  );
  return new Uint8Array(bits);
}

export async function hashPassword(plain) {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const hash = await deriveKey(plain, salt);
  return {
    passwordHash: toBase64(hash),
    passwordSalt: toBase64(salt)
  };
}

export async function verifyPassword(plain, passwordHash, passwordSalt) {
  if (!plain || !passwordHash || !passwordSalt) return false;
  try {
    const salt = fromBase64(passwordSalt);
    const expected = fromBase64(passwordHash);
    const actual = await deriveKey(plain, salt);
    if (actual.length !== expected.length) return false;
    let diff = 0;
    for (let i = 0; i < actual.length; i += 1) {
      diff |= actual[i] ^ expected[i];
    }
    return diff === 0;
  } catch {
    return false;
  }
}

export async function hashUserPasswordFields(user) {
  if (!user?.password) return user;
  const { passwordHash, passwordSalt } = await hashPassword(user.password);
  const { password, ...rest } = user;
  return { ...rest, passwordHash, passwordSalt };
}
