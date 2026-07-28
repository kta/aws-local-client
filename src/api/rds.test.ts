import { beforeEach, describe, expect, it, vi } from "vitest";

const invoke = vi.fn();
vi.mock("@tauri-apps/api/core", () => ({ invoke: (...a: unknown[]) => invoke(...a) }));

import { rds } from "./rds";

const profile = { id: "p1", name: "local" } as any;

beforeEach(() => {
  invoke.mockReset().mockResolvedValue(undefined);
});

describe("api/rds wire contract", () => {
  it("listInstances calls rds_list_instances with { profile }", async () => {
    await rds.listInstances(profile);
    expect(invoke).toHaveBeenCalledWith("rds_list_instances", { profile });
  });

  it("createInstance calls rds_create_instance with { profile, req }", async () => {
    const req = {
      id: "db1",
      engine: "postgres",
      instanceClass: "db.t3.micro",
      masterUsername: "admin",
      masterPassword: "secret",
      allocatedStorage: 20,
    };
    await rds.createInstance(profile, req);
    expect(invoke).toHaveBeenCalledWith("rds_create_instance", { profile, req });
  });

  it("deleteInstance calls rds_delete_instance with { profile, id }", async () => {
    await rds.deleteInstance(profile, "db1");
    expect(invoke).toHaveBeenCalledWith("rds_delete_instance", { profile, id: "db1" });
  });

  it("stopInstance calls rds_stop_instance with { profile, id }", async () => {
    await rds.stopInstance(profile, "db1");
    expect(invoke).toHaveBeenCalledWith("rds_stop_instance", { profile, id: "db1" });
  });

  it("startInstance calls rds_start_instance with { profile, id }", async () => {
    await rds.startInstance(profile, "db1");
    expect(invoke).toHaveBeenCalledWith("rds_start_instance", { profile, id: "db1" });
  });

  it("rebootInstance calls rds_reboot_instance with { profile, id }", async () => {
    await rds.rebootInstance(profile, "db1");
    expect(invoke).toHaveBeenCalledWith("rds_reboot_instance", { profile, id: "db1" });
  });

  it("modifyInstance calls rds_modify_instance with { profile, id, req }", async () => {
    const req = { instanceClass: "db.t3.small" };
    await rds.modifyInstance(profile, "db1", req);
    expect(invoke).toHaveBeenCalledWith("rds_modify_instance", { profile, id: "db1", req });
  });

  it("listSnapshots calls rds_list_snapshots with { profile }", async () => {
    await rds.listSnapshots(profile);
    expect(invoke).toHaveBeenCalledWith("rds_list_snapshots", { profile });
  });

  it("createSnapshot calls rds_create_snapshot with { profile, instanceId, snapshotId }", async () => {
    await rds.createSnapshot(profile, "db1", "snap1");
    expect(invoke).toHaveBeenCalledWith("rds_create_snapshot", {
      profile,
      instanceId: "db1",
      snapshotId: "snap1",
    });
  });

  it("restoreSnapshot calls rds_restore_snapshot with { profile, snapshotId, newInstanceId }", async () => {
    await rds.restoreSnapshot(profile, "snap1", "db2");
    expect(invoke).toHaveBeenCalledWith("rds_restore_snapshot", {
      profile,
      snapshotId: "snap1",
      newInstanceId: "db2",
    });
  });

  it("deleteSnapshot calls rds_delete_snapshot with { profile, snapshotId }", async () => {
    await rds.deleteSnapshot(profile, "snap1");
    expect(invoke).toHaveBeenCalledWith("rds_delete_snapshot", { profile, snapshotId: "snap1" });
  });

  it("listParameterGroups calls rds_list_parameter_groups with { profile }", async () => {
    await rds.listParameterGroups(profile);
    expect(invoke).toHaveBeenCalledWith("rds_list_parameter_groups", { profile });
  });

  it("createParameterGroup calls rds_create_parameter_group with profile/name/family/description", async () => {
    await rds.createParameterGroup(profile, "pg1", "postgres15", "desc");
    expect(invoke).toHaveBeenCalledWith("rds_create_parameter_group", {
      profile,
      name: "pg1",
      family: "postgres15",
      description: "desc",
    });
  });

  it("deleteParameterGroup calls rds_delete_parameter_group with { profile, name }", async () => {
    await rds.deleteParameterGroup(profile, "pg1");
    expect(invoke).toHaveBeenCalledWith("rds_delete_parameter_group", { profile, name: "pg1" });
  });

  it("listParameters passes marker as undefined when omitted", async () => {
    await rds.listParameters(profile, "pg1");
    expect(invoke).toHaveBeenCalledWith("rds_list_parameters", {
      profile,
      groupName: "pg1",
      marker: undefined,
    });
  });

  it("listParameters passes marker when provided", async () => {
    await rds.listParameters(profile, "pg1", "tok");
    expect(invoke).toHaveBeenCalledWith("rds_list_parameters", {
      profile,
      groupName: "pg1",
      marker: "tok",
    });
  });
});
