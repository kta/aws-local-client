import { beforeEach, describe, expect, it, vi } from "vitest";

const invoke = vi.fn();
vi.mock("@tauri-apps/api/core", () => ({ invoke: (...a: unknown[]) => invoke(...a) }));

import { ecs } from "./ecs";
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

describe("api/ecs wire contract", () => {
  it("listClusters calls ecs_list_clusters with { profile }", async () => {
    await ecs.listClusters(profile);
    expect(invoke).toHaveBeenCalledWith("ecs_list_clusters", { profile });
  });

  it("createCluster calls ecs_create_cluster with { profile, name }", async () => {
    await ecs.createCluster(profile, "c");
    expect(invoke).toHaveBeenCalledWith("ecs_create_cluster", { profile, name: "c" });
  });

  it("deleteCluster calls ecs_delete_cluster with { profile, name }", async () => {
    await ecs.deleteCluster(profile, "c");
    expect(invoke).toHaveBeenCalledWith("ecs_delete_cluster", { profile, name: "c" });
  });

  it("listTaskDefinitions calls ecs_list_task_definitions with { profile }", async () => {
    await ecs.listTaskDefinitions(profile);
    expect(invoke).toHaveBeenCalledWith("ecs_list_task_definitions", { profile });
  });

  it("registerTaskDefinition calls ecs_register_task_definition with { profile, family, containerDefsJson }", async () => {
    await ecs.registerTaskDefinition(profile, "fam", "[]");
    expect(invoke).toHaveBeenCalledWith("ecs_register_task_definition", {
      profile,
      family: "fam",
      containerDefsJson: "[]",
    });
  });

  it("describeTaskDefinition calls ecs_describe_task_definition with { profile, arn }", async () => {
    await ecs.describeTaskDefinition(profile, "arn:td");
    expect(invoke).toHaveBeenCalledWith("ecs_describe_task_definition", { profile, arn: "arn:td" });
  });

  it("deregisterTaskDefinition calls ecs_deregister_task_definition with { profile, arn }", async () => {
    await ecs.deregisterTaskDefinition(profile, "arn:td");
    expect(invoke).toHaveBeenCalledWith("ecs_deregister_task_definition", {
      profile,
      arn: "arn:td",
    });
  });

  it("listServices calls ecs_list_services with { profile, cluster }", async () => {
    await ecs.listServices(profile, "c");
    expect(invoke).toHaveBeenCalledWith("ecs_list_services", { profile, cluster: "c" });
  });

  it("createService calls ecs_create_service with { profile, cluster, name, taskDef, desired }", async () => {
    await ecs.createService(profile, "c", "s", "arn:td", 2);
    expect(invoke).toHaveBeenCalledWith("ecs_create_service", {
      profile,
      cluster: "c",
      name: "s",
      taskDef: "arn:td",
      desired: 2,
    });
  });

  it("updateService calls ecs_update_service with { profile, cluster, name, desired }", async () => {
    await ecs.updateService(profile, "c", "s", 3);
    expect(invoke).toHaveBeenCalledWith("ecs_update_service", {
      profile,
      cluster: "c",
      name: "s",
      desired: 3,
    });
  });

  it("deleteService calls ecs_delete_service with { profile, cluster, name }", async () => {
    await ecs.deleteService(profile, "c", "s");
    expect(invoke).toHaveBeenCalledWith("ecs_delete_service", { profile, cluster: "c", name: "s" });
  });

  it("listTasks calls ecs_list_tasks with { profile, cluster }", async () => {
    await ecs.listTasks(profile, "c");
    expect(invoke).toHaveBeenCalledWith("ecs_list_tasks", { profile, cluster: "c" });
  });

  it("runTask calls ecs_run_task with { profile, cluster, taskDef }", async () => {
    await ecs.runTask(profile, "c", "arn:td");
    expect(invoke).toHaveBeenCalledWith("ecs_run_task", {
      profile,
      cluster: "c",
      taskDef: "arn:td",
    });
  });

  it("stopTask calls ecs_stop_task with { profile, cluster, taskArn }", async () => {
    await ecs.stopTask(profile, "c", "arn:task");
    expect(invoke).toHaveBeenCalledWith("ecs_stop_task", {
      profile,
      cluster: "c",
      taskArn: "arn:task",
    });
  });
});
