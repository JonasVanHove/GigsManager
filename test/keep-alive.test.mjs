import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/lib/prisma", () => ({
  prisma: { $queryRaw: vi.fn() },
}));

import { prisma } from "../src/lib/prisma";
import { GET } from "../src/app/api/health/route";

describe("Supabase keep-alive", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://test-project.supabase.co");
    vi.stubEnv("SUPABASE_URL", "");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-service-key");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    vi.stubEnv("SUPABASE_ACCESS_TOKEN", "");
    vi.stubEnv("KEEP_ALIVE_URL", "https://app.example/api/health");
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("runs a real PostgREST query and skips the health fallback when it succeeds", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("[]", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const { handler } = await import("../netlify/functions/keep-supabase-alive.mjs");

    const result = await handler();
    const [url, options] = fetchMock.mock.calls[0];

    expect(result.statusCode).toBe(200);
    expect(url).toBe("https://test-project.supabase.co/rest/v1/bands?select=id&limit=1");
    expect(options.headers.apikey).toBe("test-service-key");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("records non-200 responses and returns failure when the DB and health fallback both fail", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response("unauthorized", { status: 401 }))
      .mockResolvedValueOnce(new Response("unavailable", { status: 503 }));
    vi.stubGlobal("fetch", fetchMock);
    const { handler } = await import("../netlify/functions/keep-supabase-alive.mjs");

    const result = await handler();
    const steps = JSON.parse(result.body);

    expect(result.statusCode).toBe(500);
    expect(steps).toMatchObject({
      databaseQuery: false,
      databaseQueryHttpStatus: 401,
      healthEndpoint: false,
      healthEndpointHttpStatus: 503,
      restore: false,
    });
  });

  it("keeps health responses uncached and omits database failure details", async () => {
    vi.mocked(prisma.$queryRaw).mockRejectedValue(new Error("postgres://private-host/secret"));

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(body).toMatchObject({ status: "unhealthy", database: "disconnected" });
    expect(JSON.stringify(body)).not.toContain("private-host");
  });
});
