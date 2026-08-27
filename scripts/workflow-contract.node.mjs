import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import assert from "node:assert/strict";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function read(relativePath) {
  return readFileSync(resolve(root, relativePath), "utf8");
}

function jobBlock(workflow, jobName) {
  const marker = `\n  ${jobName}:\n`;
  const start = workflow.indexOf(marker);
  assert.notEqual(start, -1, `missing jobs.${jobName}`);

  const bodyStart = start + marker.length;
  const remainder = workflow.slice(bodyStart);
  const nextJob = remainder.search(/\n  [A-Za-z0-9_-]+:\n/);
  return nextJob === -1 ? remainder : remainder.slice(0, nextJob);
}

function eventBlock(workflow, eventName) {
  const marker = `\n  ${eventName}:\n`;
  const start = workflow.indexOf(marker);
  assert.notEqual(start, -1, `missing on.${eventName}`);

  const bodyStart = start + marker.length;
  const remainder = workflow.slice(bodyStart);
  const nextEvent = remainder.search(/\n  (?:push|pull_request|workflow_dispatch):\n/);
  return nextEvent === -1 ? remainder : remainder.slice(0, nextEvent);
}

const releaseWorkflow = read(".github/workflows/release-tag.yml");
const siteWorkflow = read(".github/workflows/site.yml");
const deploymentDocs = read("docs/deployment.md");

test("manual release reruns validate the selected tag before release checks", () => {
  const dispatch = releaseWorkflow.indexOf(
    'elif [ "$EVENT_NAME" = "workflow_dispatch" ]; then',
  );
  assert.notEqual(dispatch, -1, "missing workflow_dispatch branch");

  const remoteTagCheck = releaseWorkflow.indexOf(
    'git ls-remote --exit-code origin "refs/tags/$tag"',
    dispatch,
  );
  const fetchTag = releaseWorkflow.indexOf(
    'git fetch --no-tags origin "refs/tags/$tag:refs/tags/$tag"',
    dispatch,
  );
  const checkoutTag = releaseWorkflow.indexOf(
    'git checkout --detach "$tag"',
    dispatch,
  );
  const releaseCheck = releaseWorkflow.indexOf("npm run release:check", dispatch);

  assert.ok(remoteTagCheck > dispatch, "manual runs must check the remote tag");
  assert.ok(fetchTag > remoteTagCheck, "manual runs must fetch the selected tag");
  assert.ok(checkoutTag > fetchTag, "manual runs must check out the selected tag");
  assert.ok(
    releaseCheck > checkoutTag,
    "release version validation must run against the selected tag",
  );
});

test("manual release reruns reject a missing tag without creating one", () => {
  const dispatchBranch = releaseWorkflow.match(
    /elif \[ "\$EVENT_NAME" = "workflow_dispatch" \]; then([\s\S]*?)\n\s*else\n\s*version="\$\(node -p/,
  )?.[1];
  assert.ok(dispatchBranch, "missing workflow_dispatch version branch");

  const missingTagBranch = dispatchBranch.match(
    /if git ls-remote --exit-code origin "refs\/tags\/\$tag" >\/dev\/null 2>&1; then[\s\S]*?\n\s*else\n([\s\S]*?)\n\s*fi/,
  )?.[1];
  assert.ok(missingTagBranch, "missing workflow_dispatch missing-tag branch");
  assert.match(
    missingTagBranch,
    /echo "::error::[^"\n]*tag[^"\n]*(?:does not exist|not exist)/i,
    "missing tags must produce a clear workflow error",
  );
  assert.match(missingTagBranch, /\bexit 1\b/);
  assert.doesNotMatch(missingTagBranch, /\bgit\s+(?:tag|push)\b/);

  const mainPushBranch = releaseWorkflow.match(
    /\n\s*else\n\s*version="\$\(node -p "require\('\.\/package\.json'\)\.version"\)"([\s\S]*?)\n\s*fi/,
  )?.[1];
  assert.ok(mainPushBranch, "missing main push version branch");
  assert.match(mainPushBranch, /create_tag=true/);
  assert.match(
    releaseWorkflow,
    /if \[ "\$create_tag" = "true" \]; then[\s\S]*git tag "\$tag"[\s\S]*git push origin "\$tag"/,
    "main missing-tag handling must retain tag creation",
  );
});

test("release docs describe existing-tag manual rebuilds", () => {
  assert.match(deploymentDocs, /workflow_dispatch.*既存tag.*再ビルド/s);
  assert.match(
    deploymentDocs,
    /指定したtagが存在しない場合.*失敗.*tag作成.*build.*publish/s,
  );
});

test("release write permissions are limited to tag preparation and publishing", () => {
  assert.match(releaseWorkflow, /^permissions:\n  contents: read$/m);

  const prepare = jobBlock(releaseWorkflow, "prepare");
  const build = jobBlock(releaseWorkflow, "build");
  const publish = jobBlock(releaseWorkflow, "publish");

  assert.match(prepare, /^    permissions:\n      contents: write$/m);
  assert.match(build, /^    permissions:\n      contents: read$/m);
  assert.match(publish, /^    permissions:\n      contents: write$/m);
  assert.doesNotMatch(build, /contents: write/);
});

test("Cloudflare deployment gate, secrets, and docs stay aligned", () => {
  const deploy = jobBlock(siteWorkflow, "deploy");

  assert.match(
    deploy,
    /if: github\.ref == 'refs\/heads\/main' && github\.event_name != 'pull_request'/,
  );
  assert.match(siteWorkflow, /node --test site\/build-contract\.test\.mjs scripts\/workflow-contract\.node\.mjs/);
  assert.match(siteWorkflow, /apiToken: \$\{\{ secrets\.CLOUDFLARE_API_TOKEN \}\}/);
  assert.match(siteWorkflow, /accountId: \$\{\{ secrets\.CLOUDFLARE_ACCOUNT_ID \}\}/);

  const secretNames = [
    ...siteWorkflow.matchAll(/secrets\.([A-Za-z_][A-Za-z0-9_]*)/g),
  ].map((match) => match[1]);
  assert.deepEqual(
    [...new Set(secretNames)].sort(),
    ["CLOUDFLARE_ACCOUNT_ID", "CLOUDFLARE_API_TOKEN"],
  );

  assert.match(deploymentDocs, /CLOUDFLARE_API_TOKEN/);
  assert.match(deploymentDocs, /CLOUDFLARE_ACCOUNT_ID/);
  assert.match(deploymentDocs, /workflow-contract\.node\.mjs/);
  assert.match(deploymentDocs, /PR:.*Cloudflareへは接続しない/);
  assert.match(deploymentDocs, /developへのpush: Cloudflareへはデプロイしない/);
  assert.match(deploymentDocs, /pull_request.*workflow.*docs.*script.*契約テスト/s);
  assert.match(deploymentDocs, /push.*site.*docs.*workflow.*デプロイしない/s);
  assert.match(deploymentDocs, /prepare.*contents: write/s);
  assert.match(deploymentDocs, /build.*contents: read/s);
  assert.match(deploymentDocs, /publish.*contents: write/s);
  assert.match(
    deploymentDocs,
    /既存タグ.*タグ側.*package\.json.*tauri\.conf\.json.*Cargo\.toml/s,
  );
});

test("site checks run when workflow contract inputs change", () => {
  const contractPaths = [
    ".github/workflows/**",
    "docs/deployment.md",
    "scripts/workflow-contract.node.mjs",
  ];
  const sitePaths = [
    "site/**",
    "wrangler.jsonc",
    "package.json",
    "package-lock.json",
  ];

  const push = eventBlock(siteWorkflow, "push");
  for (const path of sitePaths) {
    assert.equal(push.includes(`- "${path}"`), true, `push path filter must include ${path}`);
  }
  for (const path of contractPaths) {
    assert.equal(
      push.includes(`- "${path}"`),
      false,
      `push path filter must not deploy for ${path} alone`,
    );
  }

  const pullRequest = eventBlock(siteWorkflow, "pull_request");
  for (const path of [...sitePaths, ...contractPaths]) {
    assert.equal(
      pullRequest.includes(`- "${path}"`),
      true,
      `pull_request path filter must include ${path}`,
    );
  }
});
