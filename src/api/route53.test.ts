import { beforeEach, describe, expect, it, vi } from "vitest";

const invoke = vi.fn();
vi.mock("@tauri-apps/api/core", () => ({ invoke: (...a: unknown[]) => invoke(...a) }));

import { route53 } from "./route53";

const profile = { id: "p1", name: "local" } as any;

beforeEach(() => {
  invoke.mockReset().mockResolvedValue(undefined);
});

describe("api/route53 wire contract", () => {
  it("listHostedZones calls route53_list_hosted_zones with { profile }", async () => {
    await route53.listHostedZones(profile);
    expect(invoke).toHaveBeenCalledWith("route53_list_hosted_zones", { profile });
  });

  it("createHostedZone calls route53_create_hosted_zone with { profile, name }", async () => {
    await route53.createHostedZone(profile, "example.com");
    expect(invoke).toHaveBeenCalledWith("route53_create_hosted_zone", {
      profile,
      name: "example.com",
    });
  });

  it("deleteHostedZone calls route53_delete_hosted_zone with { profile, id }", async () => {
    await route53.deleteHostedZone(profile, "z1");
    expect(invoke).toHaveBeenCalledWith("route53_delete_hosted_zone", { profile, id: "z1" });
  });

  it("listRecordSets calls route53_list_record_sets with { profile, zoneId }", async () => {
    await route53.listRecordSets(profile, "z1");
    expect(invoke).toHaveBeenCalledWith("route53_list_record_sets", { profile, zoneId: "z1" });
  });

  it("changeRecordSet calls route53_change_record_set with profile/zoneId/action/record", async () => {
    const record = { name: "a.example.com", recordType: "A", ttl: 300, values: ["1.2.3.4"] };
    await route53.changeRecordSet(profile, "z1", "UPSERT", record);
    expect(invoke).toHaveBeenCalledWith("route53_change_record_set", {
      profile,
      zoneId: "z1",
      action: "UPSERT",
      record,
    });
  });

  it("listHealthChecks calls route53_list_health_checks with { profile }", async () => {
    await route53.listHealthChecks(profile);
    expect(invoke).toHaveBeenCalledWith("route53_list_health_checks", { profile });
  });

  it("createHealthCheck calls route53_create_health_check with { profile, req }", async () => {
    const req = { target: "1.2.3.4", port: 80, checkType: "HTTP" };
    await route53.createHealthCheck(profile, req);
    expect(invoke).toHaveBeenCalledWith("route53_create_health_check", { profile, req });
  });

  it("deleteHealthCheck calls route53_delete_health_check with { profile, id }", async () => {
    await route53.deleteHealthCheck(profile, "hc1");
    expect(invoke).toHaveBeenCalledWith("route53_delete_health_check", { profile, id: "hc1" });
  });
});
