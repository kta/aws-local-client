import { beforeEach, describe, expect, it, vi } from "vitest";

const invoke = vi.fn();
vi.mock("@tauri-apps/api/core", () => ({ invoke: (...a: unknown[]) => invoke(...a) }));

import { msk } from "./msk";

const profile = { id: "p1", name: "local" } as any;

beforeEach(() => {
  invoke.mockReset().mockResolvedValue(undefined);
});

describe("api/msk wire contract", () => {
  it("listClusters calls msk_list_clusters with { profile }", async () => {
    await msk.listClusters(profile);
    expect(invoke).toHaveBeenCalledWith("msk_list_clusters", { profile });
  });

  it("createCluster calls msk_create_cluster with { profile, name, numBrokers }", async () => {
    await msk.createCluster(profile, "cl1", 3);
    expect(invoke).toHaveBeenCalledWith("msk_create_cluster", {
      profile,
      name: "cl1",
      numBrokers: 3,
    });
  });

  it("deleteCluster calls msk_delete_cluster with { profile, arn }", async () => {
    await msk.deleteCluster(profile, "arn:cl");
    expect(invoke).toHaveBeenCalledWith("msk_delete_cluster", { profile, arn: "arn:cl" });
  });

  it("describeCluster calls msk_describe_cluster with { profile, arn }", async () => {
    await msk.describeCluster(profile, "arn:cl");
    expect(invoke).toHaveBeenCalledWith("msk_describe_cluster", { profile, arn: "arn:cl" });
  });

  it("getBootstrapBrokers calls msk_get_bootstrap_brokers with { profile, arn }", async () => {
    await msk.getBootstrapBrokers(profile, "arn:cl");
    expect(invoke).toHaveBeenCalledWith("msk_get_bootstrap_brokers", { profile, arn: "arn:cl" });
  });
});
