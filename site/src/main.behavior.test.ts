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
    expect(toggle?.getAttribute("aria-expanded")).toBe("false");
    expect(toggle?.querySelector(".sr-only")?.textContent).toBe("Open menu");

    toggle?.click();

    expect(toggle?.getAttribute("aria-expanded")).toBe("true");
    expect(toggle?.querySelector(".sr-only")?.textContent).toBe("Close menu");

    toggle?.click();

    expect(toggle?.getAttribute("aria-expanded")).toBe("false");
    expect(toggle?.querySelector(".sr-only")?.textContent).toBe("Open menu");
  });
});
