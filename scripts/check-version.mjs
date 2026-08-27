import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

export function readProjectVersions(root = process.cwd()) {
  const packageJson = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8"));
  const tauri = JSON.parse(readFileSync(resolve(root, "src-tauri/tauri.conf.json"), "utf8"));
  const cargoText = readFileSync(resolve(root, "src-tauri/Cargo.toml"), "utf8");
  const cargoMatch = cargoText.match(/^\[package\][\s\S]*?^version\s*=\s*"([^"]+)"/m);

  if (!cargoMatch) {
    throw new Error("Could not find the [package] version in src-tauri/Cargo.toml");
  }

  return {
    packageJson: packageJson.version,
    tauri: tauri.version,
    cargo: cargoMatch[1],
  };
}

export function assertVersionsMatch(versions) {
  const values = [
    ["package.json", versions.packageJson],
    ["tauri", versions.tauri],
    ["Cargo", versions.cargo],
  ];
  const unique = new Set(values.map(([, value]) => value));
  if (unique.size !== 1) {
    throw new Error(
      "Version mismatch: " +
        values.map(([name, value]) => name + "=" + value).join(", "),
    );
  }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    const versions = readProjectVersions();
    assertVersionsMatch(versions);
    console.log("Project versions match: " + versions.packageJson);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
