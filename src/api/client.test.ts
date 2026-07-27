import { beforeEach, describe, expect, it, vi } from "vitest";

const invoke = vi.fn();
vi.mock("@tauri-apps/api/core", () => ({ invoke: (...a: unknown[]) => invoke(...a) }));

import { api } from "./client";
import type { ConnectionProfile } from "./types";

const profile = {
  id: "p1",
  name: "local",
  endpointUrl: "http://localhost:4566",
  region: "us-east-1",
  accessKeyId: "test",
  secretAccessKey: "test",
} as ConnectionProfile;

beforeEach(() => {
  invoke.mockReset().mockResolvedValue(undefined);
});

describe("api/client connection wire contract", () => {
  it("listConnections calls list_connections with no args", async () => {
    await api.listConnections();
    expect(invoke).toHaveBeenCalledWith("list_connections");
  });

  it("saveConnection calls save_connection with { profile }", async () => {
    await api.saveConnection(profile);
    expect(invoke).toHaveBeenCalledWith("save_connection", { profile });
  });

  it("deleteConnection calls delete_connection with { id }", async () => {
    await api.deleteConnection("p1");
    expect(invoke).toHaveBeenCalledWith("delete_connection", { id: "p1" });
  });

  it("detectConnections calls detect_connections with no args", async () => {
    await api.detectConnections();
    expect(invoke).toHaveBeenCalledWith("detect_connections");
  });
});
