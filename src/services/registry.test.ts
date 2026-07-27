import { describe, expect, it } from "vitest";
import { SERVICES, serviceForPath } from "./registry";
import { SERVICE_ICONS } from "./icons";

const ENABLED_IDS = [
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
];

describe("SERVICES", () => {
  it("is a non-empty array", () => {
    expect(Array.isArray(SERVICES)).toBe(true);
    expect(SERVICES.length).toBeGreaterThan(0);
  });

  it("has unique service ids", () => {
    const ids = SERVICES.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("lists every enabled service exactly once, in the documented order, first", () => {
    const enabled = SERVICES.filter((s) => s.enabled).map((s) => s.id);
    expect(enabled).toEqual(ENABLED_IDS);
    // Enabled services occupy the head of the list (before any coming-soon card).
    expect(SERVICES.slice(0, ENABLED_IDS.length).map((s) => s.id)).toEqual(ENABLED_IDS);
  });

  it("places all coming-soon placeholders after the enabled services", () => {
    const firstDisabled = SERVICES.findIndex((s) => !s.enabled);
    const lastEnabled = SERVICES.map((s) => s.enabled).lastIndexOf(true);
    expect(firstDisabled).toBeGreaterThan(lastEnabled);
  });

  it("shapes coming-soon placeholders as inert cards (no nav/routes/home)", () => {
    for (const s of SERVICES.filter((s) => !s.enabled)) {
      expect(s.description).toBe("coming soon");
      expect(s.basePath).toBe(`/${s.id}`);
      expect(s.home).toBe("");
      expect(s.nav).toEqual([]);
      expect(s.routes).toEqual([]);
    }
  });

  it("never shadows an enabled service with a coming-soon placeholder of the same id", () => {
    const enabledIds = new Set(SERVICES.filter((s) => s.enabled).map((s) => s.id));
    for (const s of SERVICES.filter((s) => !s.enabled)) {
      expect(enabledIds.has(s.id)).toBe(false);
    }
  });

  it("gives every service an id, name, and basePath", () => {
    for (const s of SERVICES) {
      expect(s.id.length).toBeGreaterThan(0);
      expect(s.name.length).toBeGreaterThan(0);
      expect(s.basePath.startsWith("/")).toBe(true);
    }
  });

  it("assigns the official icon whenever SERVICE_ICONS has a mapping for the id", () => {
    for (const s of SERVICES) {
      if (SERVICE_ICONS[s.id] !== undefined) {
        expect(s.icon).toBe(SERVICE_ICONS[s.id]);
      }
    }
  });

  it("leaves icon undefined for ids with no SERVICE_ICONS mapping", () => {
    for (const s of SERVICES) {
      if (SERVICE_ICONS[s.id] === undefined) {
        expect(s.icon).toBeUndefined();
      }
    }
  });

  it("resolves an icon for every enabled service", () => {
    for (const s of SERVICES.filter((s) => s.enabled)) {
      expect(s.icon, `enabled service "${s.id}" has no icon`).toBeTruthy();
    }
  });
});

describe("serviceForPath", () => {
  it("returns the enabled service whose basePath prefixes the pathname", () => {
    const found = serviceForPath("/dynamodb/tables");
    expect(found?.id).toBe("dynamodb");
  });

  it("matches on the basePath itself (exact)", () => {
    const found = serviceForPath("/s3");
    expect(found?.id).toBe("s3");
  });

  it("returns undefined for an unknown path", () => {
    expect(serviceForPath("/no-such-service/whatever")).toBeUndefined();
  });

  it("returns undefined for the root path", () => {
    expect(serviceForPath("/")?.enabled).not.toBe(true);
    // "/" is a prefix of nothing here except via basePath "/..." — no enabled
    // service has basePath "/", so this must be undefined.
    expect(serviceForPath("/")).toBeUndefined();
  });

  it("never resolves to a coming-soon (disabled) service", () => {
    const disabled = SERVICES.find((s) => !s.enabled);
    expect(disabled).toBeDefined();
    if (disabled) {
      expect(serviceForPath(disabled.basePath)).toBeUndefined();
    }
  });

  it("resolves each enabled service from its own basePath", () => {
    for (const s of SERVICES.filter((s) => s.enabled)) {
      const found = serviceForPath(s.basePath);
      expect(found, `basePath "${s.basePath}" did not resolve`).toBeDefined();
      // A resolved service must itself be enabled and be a prefix match.
      expect(found?.enabled).toBe(true);
      expect(s.basePath.startsWith(found!.basePath)).toBe(true);
    }
  });
});
