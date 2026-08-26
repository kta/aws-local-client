import { describe, expect, it } from "vitest";
import { renderMarkup } from "./main";

describe("public site markup", () => {
  it("renders the Console Signal hero and product preview", () => {
    const html = renderMarkup("en", "home", "unknown");
    expect(html).toContain("Local AWS, clearly.");
    expect(html).toContain("Product surface, without the cloud noise.");
    expect(html).toContain('data-testid="product-preview"');
    expect(html).toMatch(/class="button button--primary" data-route="\/download"/);
    expect(html).toContain("LocalStack");
  });

  it("renders Japanese docs and all five navigation paths", () => {
    const html = renderMarkup("ja", "docs", "unknown");
    expect(html).toContain("ローカルAWSを、もっと見やすく。");
    expect(html).toContain("必要なもの");
    expect(["/", "/download", "/docs", "/support", "/privacy"].every((path) => html.includes(path))).toBe(true);
  });

  it("orders the detected platform first and includes assets/checksum/warning", () => {
    const html = renderMarkup("en", "download", "linux");
    expect(html.indexOf("Linux")).toBeLessThan(html.indexOf("macOS"));
    expect(html).toContain("neo-localstack-desktop-linux-x64.AppImage");
    expect(html).toContain("neo-localstack-desktop-windows-x64.msi");
    expect(html).toContain("SHA256SUMS.txt");
    expect(html).toContain("unsigned");
  });

  it("always exposes privacy, MIT, and unofficial AWS notices", () => {
    const html = renderMarkup("en", "privacy", "unknown");
    expect(html).toContain("MIT");
    expect(html).toContain("does not collect personal information");
    expect(html).toContain("not affiliated with AWS");
  });

  it("localizes non-visible control labels with the page language", () => {
    const html = renderMarkup("ja", "home", "unknown");
    expect(html).toContain('aria-label="メインナビゲーション"');
    expect(html).toContain('aria-label="テーブルを検索"');
  });
});
