import { beforeEach, describe, expect, it, vi } from "vitest";

const invoke = vi.fn();
vi.mock("@tauri-apps/api/core", () => ({ invoke: (...a: unknown[]) => invoke(...a) }));

import { athena } from "./athena";

const profile = { id: "p1", name: "local" } as any;

beforeEach(() => {
  invoke.mockReset().mockResolvedValue(undefined);
});

describe("api/athena wire contract", () => {
  it("startQuery passes workgroup as undefined when omitted", async () => {
    await athena.startQuery(profile, "SELECT 1");
    expect(invoke).toHaveBeenCalledWith("athena_start_query", {
      profile,
      query: "SELECT 1",
      workgroup: undefined,
    });
  });

  it("startQuery passes workgroup when provided", async () => {
    await athena.startQuery(profile, "SELECT 1", "wg1");
    expect(invoke).toHaveBeenCalledWith("athena_start_query", {
      profile,
      query: "SELECT 1",
      workgroup: "wg1",
    });
  });

  it("getQueryExecution calls athena_get_query_execution with { profile, executionId }", async () => {
    await athena.getQueryExecution(profile, "ex1");
    expect(invoke).toHaveBeenCalledWith("athena_get_query_execution", {
      profile,
      executionId: "ex1",
    });
  });

  it("getQueryResults calls athena_get_query_results with { profile, executionId }", async () => {
    await athena.getQueryResults(profile, "ex1");
    expect(invoke).toHaveBeenCalledWith("athena_get_query_results", { profile, executionId: "ex1" });
  });

  it("listWorkgroups calls athena_list_workgroups with { profile }", async () => {
    await athena.listWorkgroups(profile);
    expect(invoke).toHaveBeenCalledWith("athena_list_workgroups", { profile });
  });

  it("createWorkgroup passes description as undefined when omitted", async () => {
    await athena.createWorkgroup(profile, "wg1");
    expect(invoke).toHaveBeenCalledWith("athena_create_workgroup", {
      profile,
      name: "wg1",
      description: undefined,
    });
  });

  it("createWorkgroup passes description when provided", async () => {
    await athena.createWorkgroup(profile, "wg1", "desc");
    expect(invoke).toHaveBeenCalledWith("athena_create_workgroup", {
      profile,
      name: "wg1",
      description: "desc",
    });
  });

  it("deleteWorkgroup calls athena_delete_workgroup with { profile, name }", async () => {
    await athena.deleteWorkgroup(profile, "wg1");
    expect(invoke).toHaveBeenCalledWith("athena_delete_workgroup", { profile, name: "wg1" });
  });

  it("listNamedQueries calls athena_list_named_queries with { profile }", async () => {
    await athena.listNamedQueries(profile);
    expect(invoke).toHaveBeenCalledWith("athena_list_named_queries", { profile });
  });

  it("createNamedQuery passes database as undefined when omitted", async () => {
    await athena.createNamedQuery(profile, "q1", "SELECT 1");
    expect(invoke).toHaveBeenCalledWith("athena_create_named_query", {
      profile,
      name: "q1",
      query: "SELECT 1",
      database: undefined,
    });
  });

  it("createNamedQuery passes database when provided", async () => {
    await athena.createNamedQuery(profile, "q1", "SELECT 1", "db1");
    expect(invoke).toHaveBeenCalledWith("athena_create_named_query", {
      profile,
      name: "q1",
      query: "SELECT 1",
      database: "db1",
    });
  });

  it("deleteNamedQuery calls athena_delete_named_query with { profile, id }", async () => {
    await athena.deleteNamedQuery(profile, "q1");
    expect(invoke).toHaveBeenCalledWith("athena_delete_named_query", { profile, id: "q1" });
  });
});
