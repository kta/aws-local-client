import { beforeEach, describe, expect, it, vi } from "vitest";

const invoke = vi.fn();
vi.mock("@tauri-apps/api/core", () => ({ invoke: (...a: unknown[]) => invoke(...a) }));

import { secretsManager } from "./secretsmanager";

const profile = { id: "p1", name: "local" } as any;

beforeEach(() => {
  invoke.mockReset().mockResolvedValue(undefined);
});

describe("api/secretsManager wire contract", () => {
  it("list calls secrets_list with { profile }", async () => {
    await secretsManager.list(profile);
    expect(invoke).toHaveBeenCalledWith("secrets_list", { profile });
  });

  it("create passes description as undefined when omitted", async () => {
    await secretsManager.create(profile, "sec1", "value");
    expect(invoke).toHaveBeenCalledWith("secrets_create", {
      profile,
      name: "sec1",
      secretString: "value",
      description: undefined,
    });
  });

  it("create passes description when provided", async () => {
    await secretsManager.create(profile, "sec1", "value", "desc");
    expect(invoke).toHaveBeenCalledWith("secrets_create", {
      profile,
      name: "sec1",
      secretString: "value",
      description: "desc",
    });
  });

  it("describe calls secrets_describe with { profile, id }", async () => {
    await secretsManager.describe(profile, "sec1");
    expect(invoke).toHaveBeenCalledWith("secrets_describe", { profile, id: "sec1" });
  });

  it("getValue calls secrets_get_value with { profile, id }", async () => {
    await secretsManager.getValue(profile, "sec1");
    expect(invoke).toHaveBeenCalledWith("secrets_get_value", { profile, id: "sec1" });
  });

  it("putValue calls secrets_put_value with { profile, id, secretString }", async () => {
    await secretsManager.putValue(profile, "sec1", "value");
    expect(invoke).toHaveBeenCalledWith("secrets_put_value", {
      profile,
      id: "sec1",
      secretString: "value",
    });
  });

  it("listVersions calls secrets_list_versions with { profile, id }", async () => {
    await secretsManager.listVersions(profile, "sec1");
    expect(invoke).toHaveBeenCalledWith("secrets_list_versions", { profile, id: "sec1" });
  });

  it("delete passes recoveryDays as undefined when omitted", async () => {
    await secretsManager.delete(profile, "sec1", true);
    expect(invoke).toHaveBeenCalledWith("secrets_delete", {
      profile,
      id: "sec1",
      force: true,
      recoveryDays: undefined,
    });
  });

  it("delete passes recoveryDays when provided", async () => {
    await secretsManager.delete(profile, "sec1", false, 7);
    expect(invoke).toHaveBeenCalledWith("secrets_delete", {
      profile,
      id: "sec1",
      force: false,
      recoveryDays: 7,
    });
  });

  it("tag calls secrets_tag with { profile, id, key, value }", async () => {
    await secretsManager.tag(profile, "sec1", "env", "prod");
    expect(invoke).toHaveBeenCalledWith("secrets_tag", {
      profile,
      id: "sec1",
      key: "env",
      value: "prod",
    });
  });

  it("untag calls secrets_untag with { profile, id, key }", async () => {
    await secretsManager.untag(profile, "sec1", "env");
    expect(invoke).toHaveBeenCalledWith("secrets_untag", { profile, id: "sec1", key: "env" });
  });
});
