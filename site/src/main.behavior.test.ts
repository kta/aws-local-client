import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { startSite } from "./main";

describe("site browser behavior", () => {
  beforeEach(() => {
    document.body.innerHTML = '<main id="site-root"></main>';
    window.history.replaceState({}, "", "/");
    window.localStorage.clear();
    Object.defineProperty(window.navigator, "language", {
      configurable: true,
      value: "en-US",
    });
    vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("switches language immediately and persists the choice", () => {
    startSite();

    const toggle = document.querySelector<HTMLButtonElement>("[data-language]");
    expect(document.documentElement.lang).toBe("en");
    expect(toggle).not.toBeNull();

    toggle?.click();

    expect(document.documentElement.lang).toBe("ja");
    expect(window.localStorage.getItem("neo-localstack-site-language")).toBe("ja");
    expect(document.querySelector("#site-root")?.textContent).toContain("ローカルAWSを、もっと見やすく。");
  });

  it("identifies the current and target language in the language control", () => {
    startSite();

    let toggle = document.querySelector<HTMLButtonElement>("[data-language]");
    expect(toggle?.textContent).toContain("English");
    expect(toggle?.textContent).toContain("日本語");
    expect(toggle?.getAttribute("aria-label")).toBe("Current language: English. Switch to Japanese.");

    toggle?.click();

    toggle = document.querySelector<HTMLButtonElement>("[data-language]");
    expect(toggle?.textContent).toContain("日本語");
    expect(toggle?.textContent).toContain("English");
    expect(toggle?.getAttribute("aria-label")).toBe("現在の言語: 日本語。英語に切り替えます。");
  });

  it("navigates internal links without a full page reload", () => {
    startSite();

    const docsLink = document.querySelector<HTMLAnchorElement>('[data-route="/docs"]');
    expect(docsLink).not.toBeNull();

    docsLink?.click();

    expect(window.location.pathname).toBe("/docs");
    expect(document.querySelector("#site-root")?.textContent).toContain("What you need");
  });

  it("announces mobile menu state changes to assistive technology", () => {
    startSite();

    const toggle = document.querySelector<HTMLButtonElement>("[data-menu-toggle]");
    const navigation = document.querySelector<HTMLElement>("#site-navigation");
    expect(toggle?.getAttribute("aria-controls")).toBe("site-navigation");
    expect(toggle?.getAttribute("aria-expanded")).toBe("false");
    expect(toggle?.getAttribute("aria-label")).toBe("Open menu");
    expect(toggle?.querySelector(".sr-only")?.textContent).toBe("Open menu");
    expect(navigation?.classList.contains("is-open")).toBe(false);

    toggle?.click();

    expect(toggle?.getAttribute("aria-expanded")).toBe("true");
    expect(toggle?.getAttribute("aria-label")).toBe("Close menu");
    expect(toggle?.querySelector(".sr-only")?.textContent).toBe("Close menu");
    expect(navigation?.classList.contains("is-open")).toBe(true);

    toggle?.click();

    expect(toggle?.getAttribute("aria-expanded")).toBe("false");
    expect(toggle?.getAttribute("aria-label")).toBe("Open menu");
    expect(toggle?.querySelector(".sr-only")?.textContent).toBe("Open menu");
    expect(navigation?.classList.contains("is-open")).toBe(false);
  });
});
