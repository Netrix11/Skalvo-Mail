import { createHash, randomBytes } from "node:crypto";

export function createPublicKey(prefix: string) {
  return `${prefix}_${randomBytes(12).toString("hex")}`;
}

export function createSecretToken(prefix: string) {
  return `${prefix}_${randomBytes(24).toString("hex")}`;
}

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function getTokenPrefix(token: string) {
  return token.slice(0, 14);
}
