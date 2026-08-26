import { test } from "node:test";
import assert from "node:assert/strict";
import { assertVersionsMatch } from "./check-version.mjs";

test("accepts matching project versions", () => {
  assert.doesNotThrow(() =>
    assertVersionsMatch({ packageJson: "0.1.1", tauri: "0.1.1", cargo: "0.1.1" }),
  );
});

test("reports every mismatching version", () => {
  assert.throws(
    () =>
      assertVersionsMatch({
        packageJson: "0.1.1",
        tauri: "0.1.0",
        cargo: "0.2.0",
      }),
    /package\.json=0\.1\.1.*tauri=0\.1\.0.*Cargo=0\.2\.0/s,
  );
});
