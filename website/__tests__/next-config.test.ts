import { describe, it, expect, afterEach, vi } from "vitest";
import nextConfig from "@/next.config";

type Rewrite = { source: string; destination: string };

const rewrites = async (): Promise<Rewrite[]> => {
  const fn = nextConfig.rewrites;
  if (typeof fn !== "function") throw new Error("rewrites must be a function");
  return (await fn()) as Rewrite[];
};

describe("next.config", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("keeps the standalone server output", () => {
    expect(nextConfig.output).toBe("standalone");
  });

  it("proxies /api to the internal service", async () => {
    vi.stubEnv("API_INTERNAL_URL", "http://main-service:8000");
    expect(await rewrites()).toContainEqual({
      source: "/api/:path*",
      destination: "http://main-service:8000/api/:path*",
    });
  });

  it("falls back to the local API in dev", async () => {
    vi.stubEnv("API_INTERNAL_URL", "");
    expect(await rewrites()).toContainEqual({
      source: "/api/:path*",
      destination: "http://localhost:8000/api/:path*",
    });
  });
});
