# 公開サイト・配布の運用手順

このリポジトリは、デスクトップアプリの配布をGitHub Releases、プロダクトサイトをCloudflare Workers Static Assetsで提供する。サイトは静的ファイルだけを配信し、ユーザーアカウント、課金、分析、AWSエミュレータへの接続は持たない。

## Cloudflareの初回設定

1. Cloudflare DashboardのAccount API tokensでCreate Tokenを選択する。
2. テンプレートはEdit Cloudflare Workersを選択し、対象アカウントを公開サイト用のアカウントだけに絞る。複数アカウント・不要なzoneへ権限を広げない。
3. 発行した値をローカルファイルやリポジトリへ保存せず、GitHub repositoryのSettings → Secrets and variables → Actionsへ次の2つとして登録する。

| Secret | 内容 |
| --- | --- |
| CLOUDFLARE_API_TOKEN | Cloudflare WorkersをデプロイできるAPI token |
| CLOUDFLARE_ACCOUNT_ID | デプロイ先Cloudflare account ID |

Cloudflare公式のGitHub Actionsは非対話環境でAPI tokenとaccount IDを使う。tokenはデプロイ先アカウントへ最小限にスコープし、値をrepositoryへ保存しない。

## ローカル検証

~~~bash
npm ci
npm run site:check
npm run site:build
~~~

プレビューは次で起動する。

~~~bash
npm run site:preview -- --host 127.0.0.1
~~~

認証済みのローカルCloudflare CLIを使う場合は、先にCloudflareの公式手順でログインし、次を実行する。tokenをコマンド引数、shell履歴、ファイルへ直接書かない。

~~~bash
npx wrangler deploy
~~~

本番のアカウントへ反映する前に、必ず担当者が対象アカウントと変更内容を確認する。

## GitHub Actionsの動き

- PR: site:check、ビルド成果物の契約テスト、`scripts/workflow-contract.node.mjs`を実行する。Cloudflareへは接続しない。
- mainへのサイト変更のpush: checkが成功した後に、site/distを neo-localstack-desktop-site へデプロイする。
- 手動実行: GitHub ActionsのPublic site workflowをmain refで実行する。別branchから手動実行してもdeploy jobは動かない。
- developへのpush: Cloudflareへはデプロイしない。

path filterは、`pull_request`ではサイト関連pathに加えて`.github/workflows/**`、`docs/deployment.md`、`scripts/workflow-contract.node.mjs`を対象にするため、workflow・docs・scriptの変更でも契約テストが走る。`push`では`site/**`、`wrangler.jsonc`、`package.json`、`package-lock.json`だけを対象にするため、docs、workflow、scriptだけの変更ではsite workflowを起動せず、Cloudflareへデプロイしない。

Public site workflowのdeploy jobは、`github.ref == refs/heads/main` かつ pull requestではない場合だけ動く。したがってPRではcheckだけが動き、developへのpushではこのworkflowのdeploy jobは動かず、Cloudflareへデプロイしない。認証情報は `CLOUDFLARE_API_TOKEN` と `CLOUDFLARE_ACCOUNT_ID` の2つをSecretsから渡す。

Release Tag workflowの既定権限は `contents: read` とし、jobごとに次の権限へ限定する。

- `prepare`: `contents: write`。タグの作成と、既存タグの再実行に必要な参照取得を行う。
- `build`: `contents: read`。Tauri bundleをビルドし、Releaseへ直接書き込まない。
- `publish`: `contents: write`。GitHub Releaseの作成とアセットのアップロードだけを行う。

カスタムドメインはCloudflare DashboardでWorkerに割り当てる。アカウント固有のworkers.dev URLをリポジトリへハードコードしない。

## GitHub Releaseの動き

package.jsonのversionを上げてmainへ反映すると、Release Tag workflowが対応するv<version> tagとReleaseを作成し、macOS Universal、Windows x64、Linux x64のbundleをアップロードする。現在の初回公開版は0.1.1。

サイトのDownloadリンクは次の固定名を使う。

- neo-localstack-desktop-macos-universal.dmg
- neo-localstack-desktop-windows-x64.msi
- neo-localstack-desktop-windows-x64.exe
- neo-localstack-desktop-linux-x64.AppImage
- neo-localstack-desktop-linux-x64.deb
- SHA256SUMS.txt

既存tagのビルドが途中で失敗した場合は、Release Tag workflowの `workflow_dispatch` をActions画面から手動実行し、version入力へ0.1.1のようにvなしで指定する。手動実行は指定した既存tagを再ビルドする。

既存タグ (`v<version>`) を再ビルドする場合、prepare jobはそのタグをfetchしてdetached checkoutし、タグ側の `package.json`、`src-tauri/tauri.conf.json`、`src-tauri/Cargo.toml` のversion一致を `release:check` で検証してからbuildする。workflow_dispatchを実行したブランチのversionではなく、指定タグのプロジェクトversionを検証対象にする。

指定したtagが存在しない場合、workflow_dispatchは失敗し、実行元branchからのtag作成、build、publishへ進まない。

初回bundleはコード署名・macOS notarizationをしていない。ユーザーにはOSの警告が表示される可能性と、Releaseのchecksum・ソースを確認することを案内する。署名済みとは表記しない。

## ロールバック

サイトだけを戻す場合は、問題のcommitをrevertしてPRを作成し、check後にmainへ反映する。デプロイ済みWorkerの以前のversionをCloudflare Dashboardから選択して戻す方法も使える。

配布物を戻す場合は、利用する以前のGitHub Releaseを明示して案内する。GitHub Releaseやtagを一括削除して履歴を失わせない。
