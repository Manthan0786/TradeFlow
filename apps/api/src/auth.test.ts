import { describe, expect, it } from "vitest";
import { signAuthToken, verifyAuthToken } from "./auth.js";

describe("auth token helpers", () => {
  it("signs and verifies valid claims", async () => {
    const token = await signAuthToken(
      {
        companyId: "company-a",
        userId: "user-a",
        role: "ADMIN"
      },
      "test-secret"
    );

    const claims = await verifyAuthToken(token, ["test-secret"]);
    expect(claims).toMatchObject({
      companyId: "company-a",
      userId: "user-a",
      role: "ADMIN"
    });
  });

  it("rejects token with wrong secret", async () => {
    const token = await signAuthToken(
      {
        companyId: "company-a",
        userId: "user-a",
        role: "MANAGER"
      },
      "test-secret"
    );

    const claims = await verifyAuthToken(token, ["bad-secret"]);
    expect(claims).toBeNull();
  });

  it("accepts token signed by previous rotating key", async () => {
    const token = await signAuthToken(
      {
        companyId: "company-a",
        userId: "user-a",
        role: "TECHNICIAN"
      },
      "old-secret"
    );

    const claims = await verifyAuthToken(token, ["new-secret", "old-secret"]);
    expect(claims?.role).toBe("TECHNICIAN");
  });
});
