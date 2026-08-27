export type SiteLanguage = "en" | "ja";
export type SiteRoute = "home" | "download" | "docs" | "support" | "privacy";
export type DownloadPlatform = "macos" | "windows" | "linux";
export type DownloadKind = "primary" | "secondary";

export const RELEASE_URL = "https://github.com/kta/aws-local-client/releases/latest";

export const DOWNLOADS: Record<DownloadPlatform, Record<DownloadKind, string>> = {
  macos: {
    primary: "neo-localstack-desktop-macos-universal.dmg",
    secondary: "",
  },
  windows: {
    primary: "neo-localstack-desktop-windows-x64.msi",
    secondary: "neo-localstack-desktop-windows-x64.exe",
  },
  linux: {
    primary: "neo-localstack-desktop-linux-x64.AppImage",
    secondary: "neo-localstack-desktop-linux-x64.deb",
  },
};

const ROUTES: Record<string, SiteRoute> = {
  "/": "home",
  "/download": "download",
  "/docs": "docs",
  "/support": "support",
  "/privacy": "privacy",
};

export function downloadUrl(platform: DownloadPlatform, kind: DownloadKind = "primary"): string {
  const filename = DOWNLOADS[platform][kind];
  if (!filename) {
    throw new Error("No " + kind + " download is configured for " + platform);
  }
  return RELEASE_URL + "/download/" + filename;
}

export function routeFromPath(pathname: string): SiteRoute {
  const normalized = pathname.replace(/\/+$/, "") || "/";
  return ROUTES[normalized] ?? "home";
}

export function initialLanguage(saved: string | null, browserLanguage: string): SiteLanguage {
  if (saved === "ja" || saved === "en") return saved;
  return browserLanguage.toLowerCase().startsWith("ja") ? "ja" : "en";
}

export function detectPlatform(userAgent: string): DownloadPlatform | "unknown" {
  if (/iPhone|iPad|iPod|Android/i.test(userAgent)) return "unknown";
  if (/Macintosh|Mac OS X/i.test(userAgent)) return "macos";
  if (/Windows/i.test(userAgent)) return "windows";
  if (/Linux/i.test(userAgent)) return "linux";
  return "unknown";
}
