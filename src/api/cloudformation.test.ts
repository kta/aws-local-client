import { beforeEach, describe, expect, it, vi } from "vitest";

const invoke = vi.fn();
vi.mock("@tauri-apps/api/core", () => ({ invoke: (...a: unknown[]) => invoke(...a) }));

import { cloudformation } from "./cloudformation";

const profile = { id: "p1", name: "local" } as any;

beforeEach(() => {
  invoke.mockReset().mockResolvedValue(undefined);
});

describe("api/cloudformation wire contract", () => {
  it("listStacks calls cfn_list_stacks with { profile }", async () => {
    await cloudformation.listStacks(profile);
    expect(invoke).toHaveBeenCalledWith("cfn_list_stacks", { profile });
  });

  it("createStack calls cfn_create_stack with profile/name/templateBody/parameters", async () => {
    const parameters = [{ key: "K", value: "V" }];
    await cloudformation.createStack(profile, "stk", "TEMPLATE", parameters);
    expect(invoke).toHaveBeenCalledWith("cfn_create_stack", {
      profile,
      name: "stk",
      templateBody: "TEMPLATE",
      parameters,
    });
  });

  it("updateStack calls cfn_update_stack with profile/name/templateBody/parameters", async () => {
    const parameters = [{ key: "K", value: "V" }];
    await cloudformation.updateStack(profile, "stk", "TEMPLATE", parameters);
    expect(invoke).toHaveBeenCalledWith("cfn_update_stack", {
      profile,
      name: "stk",
      templateBody: "TEMPLATE",
      parameters,
    });
  });

  it("deleteStack calls cfn_delete_stack with { profile, name }", async () => {
    await cloudformation.deleteStack(profile, "stk");
    expect(invoke).toHaveBeenCalledWith("cfn_delete_stack", { profile, name: "stk" });
  });

  it("getStack calls cfn_get_stack with { profile, name }", async () => {
    await cloudformation.getStack(profile, "stk");
    expect(invoke).toHaveBeenCalledWith("cfn_get_stack", { profile, name: "stk" });
  });

  it("listResources calls cfn_list_resources with { profile, name }", async () => {
    await cloudformation.listResources(profile, "stk");
    expect(invoke).toHaveBeenCalledWith("cfn_list_resources", { profile, name: "stk" });
  });

  it("listEvents calls cfn_list_events with { profile, name }", async () => {
    await cloudformation.listEvents(profile, "stk");
    expect(invoke).toHaveBeenCalledWith("cfn_list_events", { profile, name: "stk" });
  });

  it("getTemplate calls cfn_get_template with { profile, name }", async () => {
    await cloudformation.getTemplate(profile, "stk");
    expect(invoke).toHaveBeenCalledWith("cfn_get_template", { profile, name: "stk" });
  });

  it("listExports calls cfn_list_exports with { profile }", async () => {
    await cloudformation.listExports(profile);
    expect(invoke).toHaveBeenCalledWith("cfn_list_exports", { profile });
  });
});
