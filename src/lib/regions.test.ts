import { describe, expect, it } from "vitest";
import { AWS_REGIONS } from "./regions";

// The documented priority order (usage order) that must lead the list.
const PRIORITY = ["ap-northeast-1", "us-east-1", "us-west-2", "ap-northeast-3"];

describe("AWS_REGIONS", () => {
  it("is a non-empty array of strings", () => {
    expect(Array.isArray(AWS_REGIONS)).toBe(true);
    expect(AWS_REGIONS.length).toBeGreaterThan(0);
    for (const r of AWS_REGIONS) {
      expect(typeof r).toBe("string");
    }
  });

  it("leads with the priority regions in the documented usage order", () => {
    expect(AWS_REGIONS.slice(0, PRIORITY.length)).toEqual(PRIORITY);
  });

  it("keeps ap-northeast-1 and us-east-1 near the top (the app defaults)", () => {
    expect(AWS_REGIONS.indexOf("ap-northeast-1")).toBeLessThan(2);
    expect(AWS_REGIONS.indexOf("us-east-1")).toBeLessThan(2);
  });

  it("has no duplicate regions", () => {
    expect(new Set(AWS_REGIONS).size).toBe(AWS_REGIONS.length);
  });

  it("orders the tail (everything after the priority block) alphabetically", () => {
    const tail = AWS_REGIONS.slice(PRIORITY.length);
    const sorted = [...tail].sort((a, b) => a.localeCompare(b));
    expect(tail).toEqual(sorted);
  });

  it("does not include priority regions again in the tail", () => {
    const tail = AWS_REGIONS.slice(PRIORITY.length);
    for (const p of PRIORITY) {
      expect(tail).not.toContain(p);
    }
  });

  it("contains well-known commercial regions", () => {
    for (const known of [
      "ap-northeast-1",
      "us-east-1",
      "us-east-2",
      "us-west-1",
      "us-west-2",
      "eu-west-1",
      "eu-central-1",
      "ap-southeast-1",
      "sa-east-1",
    ]) {
      expect(AWS_REGIONS).toContain(known);
    }
  });

  it("excludes GovCloud and China partition regions", () => {
    for (const r of AWS_REGIONS) {
      expect(r.startsWith("us-gov-")).toBe(false);
      expect(r.startsWith("cn-")).toBe(false);
    }
  });

  it("uses the AWS region id shape (<geo>-<area>-<n>)", () => {
    const shape = /^[a-z]{2}-[a-z]+-\d+$/;
    for (const r of AWS_REGIONS) {
      expect(r).toMatch(shape);
    }
  });
});
