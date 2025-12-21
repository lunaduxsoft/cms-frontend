import forge from "node-forge";

const PUBLIC_KEY = import.meta.env.VITE_LOGIN_PUBLIC_KEY as string | undefined;

/**
 * Encrypt a password using RSA-OAEP with SHA-256.
 * Returns a Base64 encoded ciphertext string.
 */
export function encryptText(password: string): string {
  if (!PUBLIC_KEY) {
    throw new Error("VITE_LOGIN_PUBLIC_KEY is not defined in .env");
  }
  if (!password || typeof password !== "string") {
    throw new Error("Invalid password provided for encryption");
  }

  try {
    // Clean PEM if it's missing headers
    let pem = PUBLIC_KEY.trim();
    if (!pem.includes("BEGIN PUBLIC KEY")) {
      pem = `-----BEGIN PUBLIC KEY-----\n${pem}\n-----END PUBLIC KEY-----`;
    }

    const publicKey = forge.pki.publicKeyFromPem(pem);

    const encrypted = publicKey.encrypt(password, "RSA-OAEP", {
      md: forge.md.sha256.create(), // Must match backend oaepHash
      mgf1: forge.mgf.mgf1.create(forge.md.sha256.create()),
    });

    return forge.util.encode64(encrypted);
  } catch (err) {
    console.error("Encryption failed", err);
    throw new Error("Password encryption failed");
  }
}
