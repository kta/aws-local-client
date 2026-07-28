import { beforeEach, describe, expect, it, vi } from "vitest";

const invoke = vi.fn();
vi.mock("@tauri-apps/api/core", () => ({ invoke: (...a: unknown[]) => invoke(...a) }));

import { opensearch } from "./opensearch";

const profile = { id: "p1", name: "local" } as any;

beforeEach(() => {
  invoke.mockReset().mockResolvedValue(undefined);
});

describe("api/opensearch wire contract", () => {
  it("listDomains calls opensearch_list_domains with { profile }", async () => {
    await opensearch.listDomains(profile);
    expect(invoke).toHaveBeenCalledWith("opensearch_list_domains", { profile });
  });

  it("createDomain calls opensearch_create_domain with { profile, name }", async () => {
    await opensearch.createDomain(profile, "dom1");
    expect(invoke).toHaveBeenCalledWith("opensearch_create_domain", { profile, name: "dom1" });
  });

  it("deleteDomain calls opensearch_delete_domain with { profile, name }", async () => {
    await opensearch.deleteDomain(profile, "dom1");
    expect(invoke).toHaveBeenCalledWith("opensearch_delete_domain", { profile, name: "dom1" });
  });

  it("getDomain calls opensearch_get_domain with { profile, name }", async () => {
    await opensearch.getDomain(profile, "dom1");
    expect(invoke).toHaveBeenCalledWith("opensearch_get_domain", { profile, name: "dom1" });
  });
});
