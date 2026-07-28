import { beforeEach, describe, expect, it, vi } from "vitest";

const invoke = vi.fn();
vi.mock("@tauri-apps/api/core", () => ({ invoke: (...a: unknown[]) => invoke(...a) }));

import { eventbridge } from "./eventbridge";

const profile = { id: "p1", name: "local" } as any;

beforeEach(() => {
  invoke.mockReset().mockResolvedValue(undefined);
});

describe("api/eventbridge wire contract", () => {
  it("listBuses calls events_list_buses with { profile }", async () => {
    await eventbridge.listBuses(profile);
    expect(invoke).toHaveBeenCalledWith("events_list_buses", { profile });
  });

  it("createBus calls events_create_bus with { profile, name }", async () => {
    await eventbridge.createBus(profile, "bus1");
    expect(invoke).toHaveBeenCalledWith("events_create_bus", { profile, name: "bus1" });
  });

  it("deleteBus calls events_delete_bus with { profile, name }", async () => {
    await eventbridge.deleteBus(profile, "bus1");
    expect(invoke).toHaveBeenCalledWith("events_delete_bus", { profile, name: "bus1" });
  });

  it("listRules calls events_list_rules with { profile, bus }", async () => {
    await eventbridge.listRules(profile, "bus1");
    expect(invoke).toHaveBeenCalledWith("events_list_rules", { profile, bus: "bus1" });
  });

  it("putRule calls events_put_rule with { profile, req }", async () => {
    const req = { name: "r1", bus: "bus1", enabled: true };
    await eventbridge.putRule(profile, req);
    expect(invoke).toHaveBeenCalledWith("events_put_rule", { profile, req });
  });

  it("deleteRule calls events_delete_rule with { profile, name, bus }", async () => {
    await eventbridge.deleteRule(profile, "r1", "bus1");
    expect(invoke).toHaveBeenCalledWith("events_delete_rule", { profile, name: "r1", bus: "bus1" });
  });

  it("enableRule calls events_enable_rule with { profile, name, bus }", async () => {
    await eventbridge.enableRule(profile, "r1", "bus1");
    expect(invoke).toHaveBeenCalledWith("events_enable_rule", { profile, name: "r1", bus: "bus1" });
  });

  it("disableRule calls events_disable_rule with { profile, name, bus }", async () => {
    await eventbridge.disableRule(profile, "r1", "bus1");
    expect(invoke).toHaveBeenCalledWith("events_disable_rule", {
      profile,
      name: "r1",
      bus: "bus1",
    });
  });

  it("listTargets calls events_list_targets with { profile, rule, bus }", async () => {
    await eventbridge.listTargets(profile, "r1", "bus1");
    expect(invoke).toHaveBeenCalledWith("events_list_targets", {
      profile,
      rule: "r1",
      bus: "bus1",
    });
  });

  it("putTarget calls events_put_target with profile/rule/bus/targetId/arn", async () => {
    await eventbridge.putTarget(profile, "r1", "bus1", "t1", "arn:target");
    expect(invoke).toHaveBeenCalledWith("events_put_target", {
      profile,
      rule: "r1",
      bus: "bus1",
      targetId: "t1",
      arn: "arn:target",
    });
  });

  it("removeTarget calls events_remove_target with { profile, rule, bus, targetId }", async () => {
    await eventbridge.removeTarget(profile, "r1", "bus1", "t1");
    expect(invoke).toHaveBeenCalledWith("events_remove_target", {
      profile,
      rule: "r1",
      bus: "bus1",
      targetId: "t1",
    });
  });

  it("putEvents calls events_put_events with profile/bus/source/detailType/detail", async () => {
    await eventbridge.putEvents(profile, "bus1", "my.src", "MyType", "{}");
    expect(invoke).toHaveBeenCalledWith("events_put_events", {
      profile,
      bus: "bus1",
      source: "my.src",
      detailType: "MyType",
      detail: "{}",
    });
  });
});
