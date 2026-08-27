# neo-localstack-desktop 公開サイト・配布設計

**Task ID:** US-PUBLIC-001
**Date:** 2026-08-26
**Status:** 承認済み設計。実装対象。

## 1. 目的

neo-localstack-desktop を初見のユーザーが理解し、対応OSのインストーラーを迷わず取得できる公開導線を作る。既存のTauriデスクトップアプリを変更せず、プロダクトサイトとリリース自動化を同じリポジトリで管理し、無料で公開できる状態にする。

## 2. スコープ

### 対象

- A / Console Signal のビジュアル方針で、既存アプリの濃紺・紫・AWS系の信頼感を引き継ぐ公開サイト。
- 日本語・英語の切り替え。初回表示はブラウザ言語が日本語の場合のみ日本語、それ以外は英語。
- `/`, `/download`, `/docs`, `/support`, `/privacy` のクライアントサイドルート。
- macOS Universal、Windows x64、Linux x64 の配布導線。
- GitHub Releasesへの自動ビルド・アップロードとSHA-256 checksum。
- Cloudflare Workers Static AssetsへのGitHub Actionsデプロイ設定。
- MITライセンス、AWS商標に関する注意書き、プライバシー説明。

### 対象外

- ブラウザ版コンソール、Tauri IPCのWeb実装、ローカルエミュレータへのブラウザ接続。
- ユーザーアカウント、課金、決済、分析SDK、広告、問い合わせフォームのバックエンド。
- Cloudflare Workers上のAPI、DB、R2、KV、D1、認証。
- コード署名・macOS notarization。初回リリースは未署名で、OS別の警告と検証方法を案内する。
- 実際のCloudflareアカウントへの本番デプロイ。この変更では設定とCIを用意し、認証情報はGitHub Secretsに登録する。

## 3. アーキテクチャ

### 3.1 サイト

サイトは既存Tauri用のViteエントリと分離した、依存追加のない軽量TypeScript SPAとする。

- ソース: `site/index.html`, `site/src/main.ts`, `site/src/styles.css`, `site/src/content.ts`, `site/src/downloads.ts`
- ビルド: `vite build --config site/vite.config.ts`
- 出力: `site/dist/`
- 共通ルート `tsconfig.json` の `include: ["src"]` は変更せず、`site/tsconfig.json` でサイトだけを型検査する。
- 既存の `npm run build` はTauriアプリのビルドとして維持する。
- ロゴは既存の `docs/design/logo.svg` と同じIsoStack意匠を `site/src/assets/logo.svg` に同梱する。

ページは1つのHTMLシェルを共有し、`history.pushState` と `popstate` で表示を切り替える。Cloudflare側は未一致のナビゲーションに `/index.html` を返すSPAフォールバックを有効にする。

### 3.2 Cloudflare

リポジトリ直下の `wrangler.jsonc` で、Workers Static Assetsの配信ディレクトリを `./site/dist` に固定する。

```jsonc
{
  "$schema": "./node_modules/wrangler/config-schema.json",
  "name": "neo-localstack-desktop-site",
  "compatibility_date": "2026-08-26",
  "assets": {
    "directory": "./site/dist",
    "not_found_handling": "single-page-application"
  }
}
```

`site/dist` だけを公開し、`src-tauri/`, `e2e/`, Git履歴、接続プロファイル、Cloudflareトークンは公開対象に含めない。CloudflareのGitHub Actionsは `main` のサイト変更時または手動実行時に起動し、`CLOUDFLARE_API_TOKEN` と `CLOUDFLARE_ACCOUNT_ID` をSecretsから読む。Secretsはリポジトリファイル・ログ・サイトに書き出さない。

Workers Static Assetsの `assets.directory` とSPA用 `assets.not_found_handling` を利用する。これはCloudflareの現行Workers Static Assets / SPAルーティング仕様に沿う。

参照:

- https://developers.cloudflare.com/workers/static-assets/
- https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/
- https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/

### 3.3 配布

GitHub Releasesを配布ファイルの正本とする。サイトはGitHub APIを呼ばず、次の `releases/latest/download` 固定URLへリンクする。これによりサイトの再デプロイなしで最新版へ切り替わる。

| OS | 表示 | 固定ファイル名 |
| --- | --- | --- |
| macOS | Universal `.dmg` | `neo-localstack-desktop-macos-universal.dmg` |
| Windows | MSI installer | `neo-localstack-desktop-windows-x64.msi` |
| Windows | NSIS installer | `neo-localstack-desktop-windows-x64.exe` |
| Linux | AppImage | `neo-localstack-desktop-linux-x64.AppImage` |
| Linux | Debian/Ubuntu | `neo-localstack-desktop-linux-x64.deb` |
| 全OS | 検証用 | `SHA256SUMS.txt` |

既存のTauriビルドが生成するバージョン付きファイルをリリースジョブ内で上記の固定名にコピーする。サイトのダウンロードリンク、リリースワークフロー、テストで同じ定数を使い、ファイル名の不一致による404を防ぐ。

初回公開用の次バージョンは `0.1.1` とし、`package.json`、`src-tauri/tauri.conf.json`、`src-tauri/Cargo.toml` のバージョンを一致させる。既存の `release-tag.yml` を拡張し、mainへの反映で `v0.1.1` タグとReleaseを作成し、macOS・Windows・Linuxのビルドを同一ワークフロー内で実行してアセットをアップロードする。既存タグの再ビルドは `workflow_dispatch` の `version` 入力で可能にする。

リリースジョブは次を保証する。

1. package.json / Tauri設定 / Cargo package のバージョンが一致する。
2. macOS Universal、Windows x64、Linux x64の期待ファイルがすべて存在する。
3. 固定名へコピーした全ファイルを `SHA256SUMS.txt` に記録する。
4. Release作成・アセットアップロードに必要な `contents: write` だけを付与する。
5. 署名情報がない場合は署名済みと表示しない。

## 4. サイトUI

### 4.1 共通レイアウト

- ヘッダー: IsoStackロゴ、`neo-localstack desktop`、Features / Download / Docs / Support、GitHubリンク、JA/EN切り替え。
- Hero: 英語では `Local AWS, clearly.`、日本語では `ローカルAWSを、もっと見やすく。`。主CTAはDownload、次CTAはGitHub。
- プロダクト画面を主役にしたCSSモック。濃紺のアプリウィンドウ、接続プロファイル、サービスカード、DynamoDBテーブル情報を表示する。
- 対応エミュレータ帯: LocalStack、floci、ministack、kumo、DynamoDB Local。
- 機能カード: 接続プロファイル、リソース操作、AWSコンソール風ナビゲーション、macOS/Windows/Linux対応。
- How it works: エミュレータを起動 → アプリをダウンロード → endpoint URLで接続。
- フッター: GitHub、Docs、Privacy、MIT、AWS非公式ツールの注意書き。

### 4.2 ダウンロードページ

- User-AgentからmacOS / Windows / Linuxを推測し、推測OSを先頭に表示する。判定不能時はmacOSを自動選択せず、全OS一覧を表示する。
- 各OSカードに推奨ファイル、代替ファイル、インストール手順、未署名警告を表示する。
- `releases/latest` の固定リンクを使用し、GitHub APIや実行時の外部データ取得は行わない。
- checksumリンクと「GitHub Releaseで全ファイルを見る」リンクを提供する。

### 4.3 ドキュメント・サポート

`/docs` は必要条件、対応エミュレータ、接続の考え方、対応サービスの現状を説明する。`/support` は再現情報を含むIssueの作り方、GitHub Issues、READMEへのリンクを案内する。問い合わせフォームは持たない。

### 4.4 アクセシビリティとレスポンシブ

- キーボードフォーカスを視認できる。
- ボタン・リンクは要素の役割とラベルを持つ。
- ロゴと装飾画像には適切なaltまたは空altを付ける。
- 375px幅からデスクトップ幅まで、ナビゲーション・ヒーロー・カードが横スクロールなしで表示される。
- `prefers-reduced-motion: reduce` では装飾アニメーションを停止する。

## 5. 法務・プライバシー

- ルートにMIT `LICENSE`を追加する。
- `/privacy` に「アカウント不要、サイト上で個人情報を収集しない、分析・広告SDKなし、接続先情報はデスクトップアプリ内でユーザーが管理する」と明記する。
- AWS、LocalStack、DynamoDB等は各権利者の商標であり、本プロジェクトはAWSまたは各エミュレータ提供者の公式製品ではないと明記する。
- サイトで使用するアイコンや依存ライセンスは、各ライセンス条件に従う。既存のアプリ依存関係は今回のサイトへ追加しない。

## 6. CI・検証

PRではサイトの型検査・単体テスト・ビルドを実行する。mainへの反映後だけCloudflareデプロイを実行する。

サイトの自動検証対象:

- `routeFromPath` が既知ルートを正しく識別し、未知ルートをhomeへ戻す。
- 日本語ブラウザだけ初期言語が日本語になり、保存済み言語が優先される。
- User-Agent判定がmacOS / Windows / Linux / unknownを正しく返す。
- 全プラットフォームの固定ダウンロードURLが期待ファイル名を含む。
- `site:build` が `site/dist/index.html`、JS、CSS、ロゴを生成する。
- `wrangler.jsonc` が `site/dist` とSPAフォールバックを指定する。

実装後は既存のAGENTS.mdに定められたフロントエンド・Rustの全チェックに加え、サイトの型検査・テスト・ビルドを実行する。Dockerが必要な統合テストは利用可能な環境で実行し、未実行の場合は理由を明記する。

## 7. 受け入れ条件

- `site/` を単独ビルドでき、既存Tauriの `npm run build` が壊れない。
- ローカルプレビューでトップ、ダウンロード、Docs、Support、Privacyの5ルートを直接表示できる。
- 日英切り替えが即時反映され、リロード後も選択言語が維持される。
- ダウンロードページのリンクが全てGitHub Releasesの固定ファイル名を指す。
- macOS / Windows / Linuxのリリースアセットとchecksumを作れるワークフローが存在する。
- Cloudflare ActionsがSecrets経由で `site/dist` をWorkers Static Assetsへデプロイできる。
- シークレット、ユーザー情報、課金機能、Web版コンソールを追加していない。
- MIT、プライバシー、商標の説明がサイトとリポジトリに存在する。
