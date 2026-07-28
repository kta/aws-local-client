import { beforeEach, describe, expect, it, vi } from "vitest";

const invoke = vi.fn();
vi.mock("@tauri-apps/api/core", () => ({ invoke: (...a: unknown[]) => invoke(...a) }));

import { elasticache } from "./elasticache";

const profile = { id: "p1", name: "local" } as any;

beforeEach(() => {
  invoke.mockReset().mockResolvedValue(undefined);
});

describe("api/elasticache wire contract", () => {
  it("listCaches calls elasticache_list_caches with { profile }", async () => {
    await elasticache.listCaches(profile);
    expect(invoke).toHaveBeenCalledWith("elasticache_list_caches", { profile });
  });

  it("createCache calls elasticache_create_cache with { profile, req }", async () => {
    const req = { id: "c1", engine: "redis" as const, nodeType: "cache.t3.micro", numNodes: 1 };
    await elasticache.createCache(profile, req);
    expect(invoke).toHaveBeenCalledWith("elasticache_create_cache", { profile, req });
  });

  it("deleteCache calls elasticache_delete_cache with { profile, id, kind }", async () => {
    await elasticache.deleteCache(profile, "c1", "replicationGroup");
    expect(invoke).toHaveBeenCalledWith("elasticache_delete_cache", {
      profile,
      id: "c1",
      kind: "replicationGroup",
    });
  });

  it("getCache calls elasticache_get_cache with { profile, id, kind }", async () => {
    await elasticache.getCache(profile, "c1", "cacheCluster");
    expect(invoke).toHaveBeenCalledWith("elasticache_get_cache", {
      profile,
      id: "c1",
      kind: "cacheCluster",
    });
  });
});
