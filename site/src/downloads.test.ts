import { describe, expect, it } from "vitest";
import { detectPlatform, downloadUrl, initialLanguage, routeFromPath } from "./downloads";

describe("site routing and preferences", () => {
  it("maps known paths and falls back unknown paths to home", () => {
    expect(routeFromPath("/")).toBe("home");
    expect(routeFromPath("/download")).toBe("download");
    expect(routeFromPath("/docs")).toBe("docs");
    expect(routeFromPath("/support")).toBe("support");
    expect(routeFromPath("/privacy")).toBe("privacy");
    expect(routeFromPath("/not-found")).toBe("home");
  });

  it("prefers saved language and only auto-selects Japanese for Japanese browsers", () => {
    expect(initialLanguage("ja", "en-US")).toBe("ja");
    expect(initialLanguage("en", "ja-JP")).toBe("en");
    expect(initialLanguage(null, "ja-JP")).toBe("ja");
    expect(initialLanguage(null, "en-US")).toBe("en");
    expect(initialLanguage("fr", "en-US")).toBe("en");
  });
});

describe("download targets", () => {
  it("detects desktop platforms and rejects mobile", () => {
    expect(detectPlatform("Macintosh; Intel Mac OS X 13_6")).toBe("macos");
    expect(detectPlatform("Windows NT 10.0; Win64; x64")).toBe("windows");
    expect(detectPlatform("X11; Linux x86_64")).toBe("linux");
    expect(detectPlatform("iPhone; CPU iPhone OS 17_0 like Mac OS X")).toBe("unknown");
  });

  it("uses stable latest-release asset names", () => {
    expect(downloadUrl("macos")).toContain("neo-localstack-desktop-macos-universal.dmg");
    expect(downloadUrl("windows", "secondary")).toContain("neo-localstack-desktop-windows-x64.exe");
    expect(downloadUrl("linux")).toContain("neo-localstack-desktop-linux-x64.AppImage");
  });
});
