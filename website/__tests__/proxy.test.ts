// @vitest-environment node
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";
import { createHmac } from "node:crypto";
import { proxy } from "@/proxy";

const SECRET = "test-secret";

const encode = (value: string) => Buffer.from(value).toString("base64url");

const token = (claims: Record<string, unknown>, secret = SECRET) => {
  const header = encode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = encode(JSON.stringify(claims));
  const signature = createHmac("sha256", secret)
    .update(`${header}.${payload}`)
    .digest("base64url");
  return `${header}.${payload}.${signature}`;
};

const request = (path: string, cookies: Record<string, string> = {}) => {
  const req = new NextRequest(`http://localhost${path}`);
  for (const [name, value] of Object.entries(cookies)) req.cookies.set(name, value);
  return req;
};

const isRedirect = (res: Response) =>
  res.status === 307 && res.headers.get("location") === "http://localhost/login?from=%2Fadmin";

describe("proxy", () => {
  beforeEach(() => {
    process.env.JWT_SECRET_KEY = SECRET;
  });

  afterEach(() => {
    delete process.env.JWT_SECRET_KEY;
  });

  it("redirects anonymous visitors away from /admin", async () => {
    const res = await proxy(request("/admin/users"));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("http://localhost/login?from=%2Fadmin%2Fusers");
  });

  it("lets a visitor with a valid token into /admin", async () => {
    const res = await proxy(
      request("/admin", {
        access_token: token({ sub: "1", exp: Math.floor(Date.now() / 1000) + 60 }),
      }),
    );
    expect(res.headers.get("x-middleware-next")).toBe("1");
  });

  it("rejects a token signed with another secret", async () => {
    const res = await proxy(
      request("/admin", { access_token: token({ exp: Date.now() / 1000 + 60 }, "other") }),
    );
    expect(isRedirect(res)).toBe(true);
  });

  it("rejects a forged signature", async () => {
    const [header, payload] = token({ exp: Math.floor(Date.now() / 1000) + 60 }).split(".");
    const res = await proxy(
      request("/admin", { access_token: `${header}.${payload}.forged` }),
    );
    expect(isRedirect(res)).toBe(true);
  });

  it("rejects an expired token", async () => {
    const res = await proxy(
      request("/admin", {
        access_token: token({ exp: Math.floor(Date.now() / 1000) - 1 }),
      }),
    );
    expect(isRedirect(res)).toBe(true);
  });

  it("rejects a token without an expiry", async () => {
    const res = await proxy(request("/admin", { access_token: token({ sub: "1" }) }));
    expect(isRedirect(res)).toBe(true);
  });

  it("fails closed when JWT_SECRET_KEY is unset", async () => {
    delete process.env.JWT_SECRET_KEY;
    const res = await proxy(
      request("/admin", { access_token: token({ exp: Math.floor(Date.now() / 1000) + 60 }) }),
    );
    expect(isRedirect(res)).toBe(true);
  });

  it("passes public routes through untouched", async () => {
    const res = await proxy(request("/notes"));
    expect(res.headers.get("x-middleware-next")).toBe("1");
  });
});
