import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { join, relative } from "node:path";

const DIST_DIR = "site/dist";

function listDistFiles(directory = DIST_DIR) {
  if (!existsSync(directory)) return [];

  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? listDistFiles(path) : [relative(DIST_DIR, path)];
  });
}

function readDistText(files = listDistFiles()) {
  return files
    .filter((file) => /\.(?:css|html|js|svg)$/i.test(file))
    .map((file) => readFileSync(join(DIST_DIR, file), "utf8"))
    .join("\n");
}

test("site build output contains the public shell and logo", () => {
  assert.equal(existsSync("site/dist/index.html"), true);
  assert.equal(existsSync("site/dist/assets/logo.svg"), true);
  const html = readFileSync("site/dist/index.html", "utf8");
  assert.match(html, /neo-localstack/);
});

test("site build output remains a static public distribution", () => {
  const files = listDistFiles();
  const text = readDistText(files);
  const runtimeText = files
    .filter((file) => /\.(?:css|html|js)$/i.test(file))
    .map((file) => readFileSync(join(DIST_DIR, file), "utf8"))
    .join("\n");
  const html = existsSync("site/dist/index.html") ? readFileSync("site/dist/index.html", "utf8") : "";

  assert.equal(files.some((file) => /\.map$/i.test(file)), false, "source maps must not be published");
  assert.equal(
    files.some((file) => /(?:src-tauri|cargo\.(?:toml|lock)|target\/|\.dylib$|\.dll$|\.exe$|\.app(?:\/|$))/i.test(file)),
    false,
    "Tauri internals must not be published",
  );
  assert.doesNotMatch(text, /sourceMappingURL=/i);
  assert.doesNotMatch(text, /<(?:script|link|img|image|iframe|video|audio)\b[^>]+(?:src|href)=['"]https?:\/\//i);

  const remoteUrls = [...runtimeText.matchAll(/https?:\/\/[^\s"'`<>]+/g)].map((match) => match[0].replace(/[),.;]+$/g, ""));
  for (const url of remoteUrls) {
    assert.match(
      url,
      /^https:\/\/github\.com\/kta\/aws-local-client(?:\/|#|$)|^http:\/\/localhost:4566(?:\/|#|$)/,
      `unexpected remote URL in static distribution: ${url}`,
    );
  }

  assert.doesNotMatch(text, /\b(?:XMLHttpRequest|WebSocket|EventSource|navigator\.sendBeacon)\b/);
  assert.doesNotMatch(text, /\bfetch\s*\(\s*['"`](?:https?:\/\/|\/(?:api|analytics|telemetry))/i);
  assert.doesNotMatch(text, /(?:googletagmanager|google-analytics|gtag\s*\(|dataLayer|plausible|posthog|segment|mixpanel|amplitude|umami|hotjar)/i);
  assert.doesNotMatch(text, /(?:process\.env|import\.meta\.env|\b[A-Z][A-Z0-9_]*(?:API[_-]?(?:KEY|TOKEN)|ACCESS[_-]?KEY|SECRET[_-]?(?:ACCESS[_-]?)?KEY|PASSWORD)\b|-----BEGIN [A-Z ]+PRIVATE KEY-----|\b(?:ghp_|github_pat_|sk-[A-Za-z0-9]))/i);
  assert.doesNotMatch(text, /\bAuthorization\s*:/i);
  assert.doesNotMatch(text, /(?:@tauri-apps\/|__TAURI__|tauri:\/\/)/i);
  assert.doesNotMatch(html, /<script\b[^>]+(?:src|href)=['"]https?:\/\//i);
});
