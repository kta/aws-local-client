import { beforeEach, describe, expect, it, vi } from "vitest";

const invoke = vi.fn();
vi.mock("@tauri-apps/api/core", () => ({ invoke: (...a: unknown[]) => invoke(...a) }));

import { ssm } from "./ssm";

const profile = { id: "p1", name: "local" } as any;

beforeEach(() => {
  invoke.mockReset().mockResolvedValue(undefined);
});

describe("api/ssm wire contract", () => {
  it("listParameters passes prefix as null when omitted", async () => {
    await ssm.listParameters(profile);
    expect(invoke).toHaveBeenCalledWith("ssm_list_parameters", { profile, prefix: null });
  });

  it("listParameters passes prefix when provided", async () => {
    await ssm.listParameters(profile, "/app");
    expect(invoke).toHaveBeenCalledWith("ssm_list_parameters", { profile, prefix: "/app" });
  });

  it("getParameter calls ssm_get_parameter with { profile, name, withDecryption }", async () => {
    await ssm.getParameter(profile, "/app/key", true);
    expect(invoke).toHaveBeenCalledWith("ssm_get_parameter", {
      profile,
      name: "/app/key",
      withDecryption: true,
    });
  });

  it("putParameter calls ssm_put_parameter with { profile, req }", async () => {
    const req = { name: "/app/key", value: "v", type: "String" as const, overwrite: true };
    await ssm.putParameter(profile, req);
    expect(invoke).toHaveBeenCalledWith("ssm_put_parameter", { profile, req });
  });

  it("deleteParameter calls ssm_delete_parameter with { profile, name }", async () => {
    await ssm.deleteParameter(profile, "/app/key");
    expect(invoke).toHaveBeenCalledWith("ssm_delete_parameter", { profile, name: "/app/key" });
  });

  it("getParameterHistory calls ssm_get_parameter_history with { profile, name }", async () => {
    await ssm.getParameterHistory(profile, "/app/key");
    expect(invoke).toHaveBeenCalledWith("ssm_get_parameter_history", {
      profile,
      name: "/app/key",
    });
  });
});
