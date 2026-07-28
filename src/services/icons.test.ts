import { describe, expect, it } from "vitest";
import { SERVICE_ICONS } from "./icons";

describe("SERVICE_ICONS", () => {
  it("is a non-empty record", () => {
    expect(typeof SERVICE_ICONS).toBe("object");
    expect(SERVICE_ICONS).not.toBeNull();
    expect(Object.keys(SERVICE_ICONS).length).toBeGreaterThan(0);
  });

  it("maps every id to a truthy string URL", () => {
    for (const [id, url] of Object.entries(SERVICE_ICONS)) {
      expect(typeof url, `icon for "${id}"`).toBe("string");
      expect(url.length, `icon for "${id}"`).toBeGreaterThan(0);
    }
  });

  it("has an entry for each implemented (Top20) service id", () => {
    for (const id of [
      "dynamodb",
      "sqs",
      "sns",
      "s3",
      "rds",
      "lambda",
      "api-gateway",
      "cognito",
      "eventbridge",
      "secrets-manager",
      "elasticache",
      "cloudformation",
      "ecs",
      "ecr",
      "cloudwatch",
      "step-functions",
      "opensearch",
      "athena",
      "msk",
      "ssm",
      "route53",
    ]) {
      expect(SERVICE_ICONS[id], `missing icon for "${id}"`).toBeTruthy();
    }
  });

  it("has no entry for ids the 2021 icon set predates (fall back to abbreviation tile)", () => {
    for (const id of ["bedrock", "memorydb", "billing", "cloud-control", "resource-groups"]) {
      expect(SERVICE_ICONS[id]).toBeUndefined();
    }
  });

  it("returns undefined for an unknown id (fallback path)", () => {
    expect(SERVICE_ICONS["definitely-not-a-service"]).toBeUndefined();
  });

  it("reuses the parent service's icon for sub-feature ids", () => {
    // Scheduler/Pipes reuse EventBridge; S3 Vectors reuses S3.
    expect(SERVICE_ICONS.scheduler).toBe(SERVICE_ICONS.eventbridge);
    expect(SERVICE_ICONS.pipes).toBe(SERVICE_ICONS.eventbridge);
    expect(SERVICE_ICONS["s3-vectors"]).toBe(SERVICE_ICONS.s3);
  });
});
