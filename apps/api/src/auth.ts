import { randomUUID } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";

export type UserRole = "ADMIN" | "MANAGER" | "TECHNICIAN";

export type AuthClaims = {
  companyId: string;
  userId: string;
  role: UserRole;
};

const encoder = new TextEncoder();

export async function signAuthToken(claims: AuthClaims, secret: string): Promise<string> {
  return await new SignJWT(claims)
    .setProtectedHeader({ alg: "HS256" })
    .setJti(randomUUID())
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(encoder.encode(secret));
}

export async function verifyAuthToken(token: string, secrets: string[]): Promise<AuthClaims | null> {
  for (const secret of secrets) {
    try {
      const { payload } = await jwtVerify(token, encoder.encode(secret));
      if (
        typeof payload.companyId !== "string" ||
        typeof payload.userId !== "string" ||
        (payload.role !== "ADMIN" && payload.role !== "MANAGER" && payload.role !== "TECHNICIAN")
      ) {
        continue;
      }
      return {
        companyId: payload.companyId,
        userId: payload.userId,
        role: payload.role
      };
    } catch {
      // Try next rotating key if available.
    }
  }
  return null;
}
