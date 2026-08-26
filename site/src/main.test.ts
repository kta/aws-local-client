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

  it("identifies the current and target language in the static header markup", () => {
    const english = document.createElement("template");
    english.innerHTML = renderMarkup("en", "home", "unknown");
    const englishToggle = english.content.querySelector<HTMLButtonElement>("[data-language]");
    expect(englishToggle?.textContent).toContain("English");
    expect(englishToggle?.textContent).toContain("日本語");
    expect(englishToggle?.getAttribute("aria-label")).toBe("Current language: English. Switch to Japanese.");

    const japanese = document.createElement("template");
    japanese.innerHTML = renderMarkup("ja", "home", "unknown");
    const japaneseToggle = japanese.content.querySelector<HTMLButtonElement>("[data-language]");
    expect(japaneseToggle?.textContent).toContain("日本語");
    expect(japaneseToggle?.textContent).toContain("English");
    expect(japaneseToggle?.getAttribute("aria-label")).toBe("現在の言語: 日本語。英語に切り替えます。");
  });

  it("keeps internal routes and GitHub CTAs keyboard navigable", () => {
    const template = document.createElement("template");
    template.innerHTML = renderMarkup("en", "home", "unknown");

    const internalLink = template.content.querySelector<HTMLAnchorElement>('[data-route="/download"]');
    expect(internalLink?.getAttribute("href")).toBe("/download");
    expect(internalLink?.getAttribute("target")).toBeNull();

    const githubLinks = template.content.querySelectorAll<HTMLAnchorElement>(
      'a[href="https://github.com/kta/aws-local-client"]',
    );
    expect(githubLinks.length).toBeGreaterThan(0);
    for (const githubLink of githubLinks) {
      expect(githubLink.getAttribute("target")).toBe("_blank");
      expect(githubLink.getAttribute("rel")).toBe("noreferrer");
    }
  });
});
