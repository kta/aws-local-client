import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";

test("site build output contains the public shell and logo", () => {
  assert.equal(existsSync("site/dist/index.html"), true);
  assert.equal(existsSync("site/dist/assets/logo.svg"), true);
  const html = readFileSync("site/dist/index.html", "utf8");
  assert.match(html, /neo-localstack/);
});
