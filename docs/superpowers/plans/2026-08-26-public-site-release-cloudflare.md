# 公開サイト・配布・Cloudflare Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** US-PUBLIC-001として、neo-localstack-desktopの無料公開サイト、OS別配布導線、GitHub Releases自動化、Cloudflare Workers Static Assetsデプロイ設定を追加する。

**Architecture:** 既存のTauri/Reactアプリとは独立した site/ のvanilla TypeScript SPAをViteで site/dist にビルドする。サイトはGitHub Releasesの固定アセットURLだけを参照し、Cloudflareは静的ファイルを配信する。mainへのリリースでは同じタグワークフロー内でmacOS・Windows・LinuxのTauri bundleを作り、固定名とchecksumをGitHub Releaseへアップロードする。

**Tech Stack:** TypeScript 7、Vite 8、既存npm/Vitest、Tauri 2、Rust stable、GitHub Actions、Cloudflare Workers Static Assets/Wrangler。

**Spec:** docs/superpowers/specs/2026-08-26-public-site-release-cloudflare-design.md

## Global Constraints

- 作業ブランチは feat/public-release-site。PR関連IDは US-PUBLIC-001。
- Web版コンソール、Tauri IPCのWeb実装、APIプロキシ、アカウント、課金、分析SDKは追加しない。
- サイトは日本語・英語を提供し、日本語ブラウザだけ初回日本語、それ以外は英語にする。
- 配布対象はmacOS Universal、Windows x64、Linux x64。初回公開版は 0.1.1 とし、package.json、Tauri設定、Cargo packageを一致させる。
- 固定名は neo-localstack-desktop-macos-universal.dmg、neo-localstack-desktop-windows-x64.msi、neo-localstack-desktop-windows-x64.exe、neo-localstack-desktop-linux-x64.AppImage、neo-localstack-desktop-linux-x64.deb、SHA256SUMS.txt。
- GitHub Secretsは CLOUDFLARE_API_TOKEN と CLOUDFLARE_ACCOUNT_ID だけを使い、リポジトリや成果物へ書き出さない。
- npm run build と既存Rustチェックを維持し、サイトは site:typecheck、site:test、site:build で独立検査する。
- 初回配布物は未署名で、サイトとリリースノートにOS警告を明記する。
- pushとPR作成はユーザー許可済み。Cloudflare本番デプロイは別途実行前に確認する。

## File Map

- Create: site/index.html, site/vite.config.ts, site/tsconfig.json
- Create: site/src/downloads.ts, downloads.test.ts, content.ts, main.ts, main.test.ts, styles.css, assets/logo.svg
- Create: site/build-contract.test.mjs
- Modify: package.json, package-lock.json, src-tauri/tauri.conf.json, src-tauri/Cargo.toml, src-tauri/Cargo.lock
- Create: scripts/check-version.mjs, scripts/check-version.test.mjs
- Create: wrangler.jsonc, .github/workflows/site.yml, LICENSE, docs/deployment.md
- Modify: .github/workflows/ci.yml, .github/workflows/build.yml, .github/workflows/release-tag.yml, README.md

### Task 1: 固定URLとサイト純粋ロジックをテスト先行で作る

**Files:**
- Create: site/src/downloads.test.ts
- Create: site/src/downloads.ts

**Interfaces:**
- Types: SiteLanguage, SiteRoute, DownloadPlatform, DownloadKind.
- Exports: RELEASE_URL, DOWNLOADS, routeFromPath(pathname), initialLanguage(saved, browserLanguage), detectPlatform(userAgent), downloadUrl(platform, kind).

- [x] Step 1: Write the failing tests

~~~ts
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
~~~

- [x] Step 2: Run npx vitest run site/src/downloads.test.ts and verify it fails because downloads.ts does not exist.
- [x] Step 3: Implement the pure module with exact filenames from the spec. Strip one trailing slash in routeFromPath, accept only saved ja/en, recognize Japanese browser prefixes, reject mobile user agents before desktop matching, and build URLs from RELEASE_URL plus download and the selected filename.
- [x] Step 4: Run npx vitest run site/src/downloads.test.ts and verify all tests pass.

### Task 2: 日英コピー、5ルート、history routingを実装する

**Files:**
- Create: site/src/content.ts, site/src/main.test.ts, site/src/main.ts

**Interfaces:**
- content.ts exports getCopy(language): SiteCopy and stores every user-facing string in both languages.
- main.ts exports renderMarkup(language, route, detected): string and startSite(): void.
- Markup contains data-route internal links, a data-language toggle, stable download URLs, and legal notices without network requests.

- [x] Step 1: Write the failing tests

~~~ts
import { describe, expect, it } from "vitest";
import { renderMarkup } from "./main";

describe("public site markup", () => {
  it("renders the Console Signal hero and product preview", () => {
    const html = renderMarkup("en", "home", "unknown");
    expect(html).toContain("Local AWS, clearly.");
    expect(html).toContain("Product surface, without the cloud noise.");
    expect(html).toContain('data-testid="product-preview"');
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
});
~~~

- [x] Step 2: Run npx vitest run site/src/main.test.ts and verify it fails because main.ts and content.ts do not exist.
- [x] Step 3: Implement SiteCopy for nav, home, download, docs, support, and privacy. The home body includes a navy product window with localstack-dev, http://localhost:4566, a DynamoDB table list, service cards, and decorative grid. Download renders every non-empty asset and SHA256SUMS.txt. Docs explains endpoint connections and current service scope. Support links to GitHub Issues and README. Privacy states no account, no billing, no analytics SDK, and user-managed desktop profiles.
- [x] Step 4: Implement startSite with localStorage key neo-localstack-site-language inside try/catch, initialLanguage, detectPlatform, root rendering, document language, internal pushState links, popstate, mobile-menu close, and immediate language persistence. Leave external anchors untouched and guard browser startup for Vitest imports.
- [x] Step 5: Run npx vitest run site/src/downloads.test.ts site/src/main.test.ts and verify all tests pass.

### Task 3: Console Signal visual systemとサイトビルドを追加する

**Files:**
- Create: site/index.html, site/vite.config.ts, site/tsconfig.json, site/src/styles.css, site/src/assets.d.ts, site/src/assets/logo.svg, site/src/downloads.ts, site/src/downloads.test.ts, site/src/content.ts, site/src/main.ts, site/src/main.test.ts, site/src/main.behavior.test.ts, site/build-contract.test.mjs
- Modify: package.json, package-lock.json, vite.config.ts

- [x] Step 1: Create site/build-contract.test.mjs using node:test. It asserts site/dist/index.html, site/dist/assets/logo.svg, and the neo-localstack string. Run node --test site/build-contract.test.mjs before the build and verify it fails.
- [x] Step 2: Create index.html with lang, viewport, title, description, theme-color #111827, and root id site-root. Configure Vite root site, base /, publicDir false, build.outDir dist, emptyOutDir true, and assetFileNames assets/[name][extname] so the imported logo is emitted as assets/logo.svg. Configure site tsconfig to extend the root config and include src/**/*.ts. Add site:typecheck, site:test, site:build, site:check scripts without changing existing build. Import the existing IsoStack geometry from a site-local logo asset.
- [x] Step 3: Implement CSS variables --ink #111827, --navy #232f3e, --violet #7c4dff, --blue #0972d3, --paper #f5f7fa, --muted #667085; navy hero, violet/blue grid glow, product preview, 1180px max width, responsive two-column/one-column layout at 760px, mobile menu, focus-visible, reduced-motion, badges, cards, endpoint surfaces, and legal footer. Do not load external fonts, images, analytics, or runtime APIs.
- [x] Step 4: Run npm run site:typecheck && npm run site:test && npm run site:build && node --test site/build-contract.test.mjs and verify generated HTML, hashed JS/CSS, and logo.

### Task 4: Legal、README、Cloudflare設定、CIを追加する

**Files:**
- Create: LICENSE, wrangler.jsonc, .github/workflows/site.yml, docs/deployment.md
- Modify: README.md, .github/workflows/ci.yml, .github/workflows/build.yml

- [x] Step 1: Add MIT License for Tetsuya Sakakibara, 2026. Update README with public site/distribution links, fixed asset names, unsigned warnings, unofficial AWS/emulator notice, and deployment documentation. Add deployment instructions covering scoped Cloudflare token, both Secrets, local checks, authenticated deploy, main behavior, manual release rebuild, and rollback without deleting releases.
- [x] Step 2: Create wrangler.jsonc with name neo-localstack-desktop-site, compatibility_date 2026-08-26, assets.directory ./site/dist, and assets.not_found_handling single-page-application. Do not add a Worker script, binding, API, or data store.
- [x] Step 3: Create site.yml with a Node 22 npm ci site:check job on PR/main site changes and workflow_dispatch. Add a deploy job only when ref is main, after check, running site:build and cloudflare/wrangler-action@v3 with CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID. Use contents: read, timeout 15 minutes, and cancellable public-site concurrency.
- [x] Step 4: Add a site check job to ci.yml. Preserve the existing mocked Tauri web build in build.yml, clearly label it as separate from the public site, and do not invoke Cloudflare from PR or develop.
- [x] Step 5: Run npm run site:check and npx vitest run site/src. Run Wrangler dry-run only when locally installed and never expose credentials.

### Task 5: バージョン検査とGitHub Releases自動化を実装する

**Files:**
- Create: scripts/check-version.mjs, scripts/check-version.test.mjs
- Modify: package.json, package-lock.json, src-tauri/tauri.conf.json, src-tauri/Cargo.toml, src-tauri/Cargo.lock, .github/workflows/release-tag.yml

**Interfaces:**
- readProjectVersions(root) returns packageJson, tauri, cargo.
- assertVersionsMatch(versions) throws an error containing all values on mismatch.
- CLI exits 0 for matching files and 1 with a useful error.

- [x] Step 1: Write the failing node:test cases for matching 0.1.1 and mismatching package 0.1.1 / tauri 0.1.0 / Cargo 0.2.0. Run node --test scripts/check-version.test.mjs and verify failure because the module is absent.
- [x] Step 2: Implement the reader using node:fs, node:path, and node:url. Parse package JSON and Tauri JSON; read the first [package] version in Cargo.toml; export the two functions; run CLI validation only for direct execution.
- [x] Step 3: Set all three project versions and root lock metadata to 0.1.1, update the matching Cargo.lock package entry, then run node --test scripts/check-version.test.mjs and npm run release:check.
- [x] Step 4: Replace release-tag.yml with a reliable pipeline triggered by main pushes, v*.*.* tag pushes, and workflow_dispatch with required version input. Prepare must enforce major < 1, create missing tags, build new main releases, use tag names for tag events, and rebuild existing tags for manual retries. The matrix is macos-latest universal, windows-latest, ubuntu-24.04. Install Node 22/Rust; add macOS universal targets; add Linux Tauri dependencies.
- [x] Step 5: Normalize generated bundles into exact five installer names, fail on missing source files, produce SHA256SUMS.txt with basenames, upload release-macos/release-windows/release-linux artifacts, verify all six final files in publish, and upload them with softprops/action-gh-release@v2 using contents: write.
- [x] Step 6: Run node --test scripts/check-version.test.mjs, npm run release:check, and rg for every fixed filename, checksum, Cloudflare secret name, and absence of secret values.

### Task 6: 全検証、セルフレビュー、コミット、push、PR

**Files:**
- Modify: docs/superpowers/plans/2026-08-26-public-site-release-cloudflare.md to mark executed steps.
- Modify the spec only if implementation reveals a documented mismatch.

- [x] Step 1: Run npm run site:check, node --test site/build-contract.test.mjs, node --test scripts/check-version.test.mjs, npx tsc --noEmit, npx vitest run, npm run e2e:typecheck, and the existing Rust fmt/clippy/test block. All must exit 0.
- [x] Step 2: Build and inspect site/dist. Verify the five paths, fixed GitHub URLs, absence of source/secrets, responsive CSS, and SPA fallback configuration. Do not claim ignored Rust integration coverage unless Docker tests ran.
- [x] Step 3: Run git diff --check, git status --short, git diff --stat, inspect workflows, compare every spec section, and leave e2e/SPEC-COVERAGE.md unchanged because app behavior is unchanged.
- [x] Step 4: Commit with feat: add public site and release distribution (US-PUBLIC-001).
- [x] Step 5: Re-run the full pre-push checks, then push feat/public-release-site to origin.
- [x] Step 6: Create the PR with gh pr create, including US-PUBLIC-001, summary, asset matrix, Cloudflare setup, test evidence, and the note that production deploy remains gated. Do not run wrangler deploy.
- [ ] Step 7: Report PR URL and post-merge setup, then request one-time confirmation immediately before the first Cloudflare production deployment after the two GitHub Secrets exist.

## Follow-up hardening tasks (2026-08-27)

The implementation tasks above are already present on `feat/public-release-site`. These follow-up tasks are limited to concrete launch-readiness gaps found during re-audit; they do not add a browser console, API, account, billing, analytics, or production deployment.

### Task 8: Release/Cloudflare Actionsの再実行性と権限を固める

**Files:**
- Modify: `.github/workflows/release-tag.yml`, `.github/workflows/site.yml`, `docs/deployment.md`
- Add tests only when a workflow contract can be checked deterministically without network access.

**Acceptance criteria:**
- `workflow_dispatch` で既存タグを指定した再ビルドが、タグ側の package/Tauri/Cargo version を検証対象にできる。
- Release workflowの権限は必要なjobに限定され、build jobへ不要な書き込み権限を渡さない。
- Cloudflare本番デプロイの条件、Secrets名、PR/developでの非デプロイ条件が設定・ドキュメント・テスト間で一致する。
- 実際のGitHub API変更、push、Release作成、Cloudflareデプロイ、Secretsの読み出しは行わない。

### Task 9: 公開サイトのアクセシビリティと配布契約を再監査する

**Files:**
- Modify: `site/src/main.ts`, `site/src/content.ts`, `site/src/main.behavior.test.ts`, `site/src/main.test.ts`, `site/src/styles.css`, `site/build-contract.test.mjs`

**Acceptance criteria:**
- キーボード・支援技術からヘッダー、言語切り替え、モバイルナビゲーション、主要CTAの状態とラベルを判別できる。
- 5ルート、日英切り替え、固定GitHub Release asset URL、未署名・AWS非公式・個人情報非収集の表示を維持する。
- 新しい挙動変更が必要な場合は、先に失敗するテストを追加してから最小実装する。
- サイトは外部ランタイムAPI、分析、アカウント、課金、Web版コンソールを追加しない。

#### Task 9a: ヘッダー操作のアクセシブルな状態表示

- [x] `site/src/main.ts`、必要な`site/src/content.ts`、behavior/unit test、CSSだけを対象にする。
- [x] モバイルメニュー、言語切り替え、主要リンクのキーボード操作と支援技術向け状態・ラベルをテスト先行で監査する。

#### Task 9b: 静的配布・法務表示の契約監査

- [x] `site/src/main.ts`、`site/src/content.ts`、unit/build contract testだけを対象にする。
- [x] 5ルート、固定Release asset名/URL、checksum、未署名、AWS非公式、個人情報非収集の表示と外部ランタイムAPI非使用を決定的に検査する。

### Task 10: Follow-up全体検証

- [x] Step 1: Task 8/9の差分をレビューし、ローカルのsite・TypeScript・Vitest・Rust・workflow構文チェックを実行する。
- [x] Step 2: `git diff --check` と公開成果物のsecret/source-map/API混入検査を実行する。
- [x] Step 3: push・merge・Cloudflare本番デプロイは別途ユーザー確認があるまで行わない。
