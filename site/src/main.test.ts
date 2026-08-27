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

  it("renders all five public routes in both supported languages", () => {
    const routeCopy = [
      ["home", "Local AWS, clearly.", "ローカルAWSを、もっと見やすく。"],
      ["download", "A clean install for every local stack.", "ローカルスタックに合わせた、シンプルなインストール。"],
      ["docs", "A small guide for a local-first console.", "ローカルファーストなコンソールの使い方。"],
      ["support", "Bring a reproducible local case.", "再現できるローカルの事例を共有してください。"],
      ["privacy", "No account. No tracking layer.", "アカウントなし。追跡レイヤーなし。"],
    ] as const;

    for (const [route, englishMarker, japaneseMarker] of routeCopy) {
      expect(renderMarkup("en", route, "unknown")).toContain(englishMarker);
      expect(renderMarkup("ja", route, "unknown")).toContain(japaneseMarker);
    }
  });

  it("keeps fixed GitHub Release assets, checksum, and unsigned warning", () => {
    const template = document.createElement("template");
    template.innerHTML = renderMarkup("en", "download", "unknown");
    const links = [...template.content.querySelectorAll<HTMLAnchorElement>("a")];
    const hrefs = links.map((link) => link.getAttribute("href"));
    const releaseBase = "https://github.com/kta/aws-local-client/releases/latest/download/";
    const installers = [
      "neo-localstack-desktop-macos-universal.dmg",
      "neo-localstack-desktop-windows-x64.msi",
      "neo-localstack-desktop-windows-x64.exe",
      "neo-localstack-desktop-linux-x64.AppImage",
      "neo-localstack-desktop-linux-x64.deb",
    ];

    for (const installer of installers) {
      expect(hrefs).toContain(releaseBase + installer);
    }
    expect(hrefs).toContain(releaseBase + "SHA256SUMS.txt");
    expect(hrefs).toContain("https://github.com/kta/aws-local-client/releases/latest");
    expect(template.content.textContent).toContain("Initial bundles are unsigned");
    expect(template.content.textContent).toContain("security warning");
  });

  it("keeps legal and product disclosures in both supported languages", () => {
    const englishPrivacy = renderMarkup("en", "privacy", "unknown");
    for (const statement of [
      "not affiliated with AWS",
      "does not collect personal information",
      "no account system",
      "billing",
      "analytics SDK",
    ]) {
      expect(englishPrivacy).toContain(statement);
    }
    expect(renderMarkup("en", "docs", "unknown")).toContain("a browser console is not part of this release");

    const japanesePrivacy = renderMarkup("ja", "privacy", "unknown");
    for (const statement of ["AWSまたは各エミュレータ提供者と提携・承認された製品ではありません", "個人情報を収集しません", "アカウント、課金", "分析SDKはありません"]) {
      expect(japanesePrivacy).toContain(statement);
    }
    expect(renderMarkup("ja", "docs", "unknown")).toContain("ブラウザ版コンソールは今回のリリース対象ではありません");
  });
});
