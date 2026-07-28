import { describe, expect, it } from "vitest";
import { domainStatusLabel } from "./status";

describe("domainStatusLabel", () => {
  it("returns '処理中' when processing is true", () => {
    expect(domainStatusLabel({ processing: true, created: false })).toBe("処理中");
  });

  it("returns 'アクティブ' when created and not processing", () => {
    expect(domainStatusLabel({ processing: false, created: true })).toBe("アクティブ");
  });

  it("returns '保留中' when neither processing nor created", () => {
    expect(domainStatusLabel({ processing: false, created: false })).toBe("保留中");
  });

  it("gives processing precedence when both processing and created are true", () => {
    expect(domainStatusLabel({ processing: true, created: true })).toBe("処理中");
  });
});
