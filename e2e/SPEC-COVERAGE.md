# E2E 仕様トレーサビリティ表(SPEC-COVERAGE)

Phase 1 スペック + UI 改訂 + Phase 3(ダッシュボード / PartiQL / バックアップ)+
Phase 2(SQS / SNS / S3 / RDS)+ サービスコンソール拡充(R36〜R50)+ Top20 サービス拡充
(R51〜R98、本タスクは Cognito R60〜R62)から抽出した要件 ID と、
それを検証する E2E テストの対応表。
**全行に最低 1 テストが対応していること**が完了条件。仕様要件を変更した場合は
`docs/superpowers/specs/` と本表を同じ変更で更新すること。

テストは実バイナリ(`npm run e2e:build`)を WebdriverIO の Tauri 埋め込みドライバで起動し、
`E2E_ENDPOINT`(既定 `http://localhost:4566`)のエミュレータに対して実行する。同一スイートを
LocalStack / floci / ministack / kumo の 4 種に対して実行して緑を確認している。
さらに **iOS でも同一スイートを実行**する(`npm run e2e:ios`、Appium/XCUITest の
webview コンテキスト経由。CI の `e2e-ios` ジョブは ministack に対して実行)。

エミュレータごとの API 対応差は **capability ゲート**(`e2e/helpers/capabilities.ts`)で吸収する:
分岐するテストは自分が叩く操作の対応可否を実機プローブで宣言的に判定し(`gate()`)、
supported 側(実フロー検証)と unsupported 側(バナー / エラー UI 検証)が対で存在する。
各 spec の `after` のカバレッジガードが「その要件ファミリのテストが最低 1 本実行されたこと」を
アサートするため、どの capability の組み合わせでも要件が無検証のまま green になることはない。
詳細設計: `docs/superpowers/specs/2026-07-22-kumo-emulator-capability-gates-design.md`。

| 要件ID | 仕様文(1行) | テスト(ファイル#テスト名) |
| --- | --- | --- |
| R1 | 接続プロファイルの手動登録(既定 4566/ap-northeast-1/dummy)・編集・削除 | connections.e2e.ts#R1: registers a connection using the default field values / R1: edits an existing connection's name / R1: deletes a connection (with confirmation) |
| R2 | 自動検出(スキャンボタン → 検出結果から追加) | connections.e2e.ts#R2: detects the running emulator via スキャン and adds it |
| R3 | 接続切替(「この接続を使う」→ ホーム遷移、ヘッダーのセレクタ切替、接続色の反映) | connections.e2e.ts#R3: switches connection via use-button and header selector, reflecting color |
| R4 | テーブル一覧(名前・ステータス・PK/SK・インデックス数の表示) | tables.e2e.ts#R4: lists tables with name, status, keys and index count |
| R5 | テーブル作成(PK のみ / PK+SK / GSI 付き) | tables.e2e.ts#R5: creates a table with a partition key only / R5: creates a table with partition and sort keys / R5: creates a table with a GSI [^gsi] |
| R6 | テーブル削除(名前入力確認、一覧からの選択削除) | tables.e2e.ts#R6: deletes a table from the list (name confirmation) / R6: deletes a table from its detail page (name confirmation modal) |
| R7 | Scan(フィルタなし / 属性フィルタ =・contains) | items.e2e.ts#R7: scans a table with no filter / R7: scans with an attribute filter (=) / R7: scans with an attribute filter (contains) |
| R8 | Query(PK 指定、SK begins_with / =、GSI 指定) | items.e2e.ts#R8: queries by partition key / R8: queries with sort key begins_with / R8: queries with sort key = / R8: queries against a GSI [^gsi] |
| R9 | ページネーション(50件超で次へ/前へ、ページ番号) | items.e2e.ts#R9: paginates forward and back across 50+ items |
| R10 | アイテム作成(通常 JSON エディタ) | items.e2e.ts#R10: creates an item with the plain JSON editor |
| R11 | アイテム編集(通常 JSON ⇔ DynamoDB JSON トグル、保存) | items.e2e.ts#R11: edits an item and toggles plain <-> DynamoDB JSON |
| R12 | アイテム削除(チェック選択→アクション→削除、確認付き) | items.e2e.ts#R12: deletes an item via selection and the actions menu |
| R13 | エラーハンドリング(到達不能エンドポイントで接続エラーバナー + 再試行) | connections.e2e.ts#R13: shows an error banner with retry for an unreachable endpoint |
| R14 | 初期画面が接続管理、プロファイル 0 件時に他画面へ行けない | connections.e2e.ts#R14: boots into 接続管理 and blocks navigation while zero profiles exist |
| R15 | テーブル詳細: 概要タブ(PK/SK/容量モード/ステータス/項目数)・インデックスタブ(GSI/LSI) | tables.e2e.ts#R15: shows the overview tab (PK/SK, capacity, status, item count) / R15: shows the indexes tab with GSI/LSI sections |
| R16 | 「テーブルの項目を探索」ボタン → explore 画面へ ?table= 付き遷移 | tables.e2e.ts#R16: opens the item explorer with ?table= for the table |
| R17 | ヘッダーのリージョンセレクタでアクティブ接続のリージョン変更(永続化 + テーブル一覧の再取得) | connections.e2e.ts#R17: changes region from the header, persists it, and refetches tables |
| R18 | ダッシュボード: サマリ(テーブル数 / 合計アイテム数)が SDK 投入状態と一致・行クリックで詳細へ・「テーブルを作成」で /dynamodb/tables に作成モーダルを開いて遷移・サイドバー nav-dashboard で到達 | dashboard.e2e.ts#R18: shows a summary matching the SDK-seeded state / R18: navigates to table detail when a row is clicked / R18: 'テーブルを作成' quick action opens the create modal on the tables page / R18: sidebar nav-dashboard reaches the dashboard |
| R19 | PartiQL: テンプレート選択で `SELECT * FROM "<table>"` 挿入・SELECT で行描画・INSERT→SELECT で投入項目が出る(書込経路)・不正ステートメントでエラーバナー・ExecuteStatement 非対応エミュレータでは SELECT 実行でエラーバナー | partiql.e2e.ts#R19: template selector fills SELECT * FROM "<table>" / R19: runs a SELECT and renders the seeded rows / R19: INSERT then SELECT shows the inserted item (write path) / R19: an invalid statement shows the error banner / R19: a SELECT on a PartiQL-less emulator shows the error banner [^cap] |
| R20 | バックアップ(対応エミュレータ): UI で作成→行表示→新テーブルへ復元(SDK で存在+投入項目を検証)→確認付き削除で行消滅 | backups.e2e.ts#R20: creates a backup, restores it to a new table, then deletes it [^cap] |
| R21 | バックアップ非対応エミュレータ: `backups-unsupported` バナー表示 + 作成ボタン非表示 | backups.e2e.ts#R21: shows the unsupported banner and hides the create button [^cap] |
| R22 | SQS キュー一覧(SDK で 2 キュー seed → 名前・種別・メッセージ数概算の表示) | sqs.e2e.ts#R22: lists SDK-seeded queues with their (approximate) message count |
| R23 | SQS キュー作成(UI 作成 → SDK で属性検証)・属性編集(設定タブ → SDK 検証)・削除(名前入力確認) | sqs.e2e.ts#R23: UI create -> SDK verify attrs, UI edit -> SDK verify, UI delete |
| R24 | SQS メッセージ送信(UI 送信 + 属性 → SDK receive で本文・属性一致) | sqs.e2e.ts#R24: UI send -> SDK receive matches body and attribute |
| R25 | SQS メッセージ受信/削除/パージ(SDK send seed → UI ポーリング表示 → UI 削除 → SDK で消滅確認 → UI パージ → SDK で空確認) | sqs.e2e.ts#R25: UI poll shows seeded messages, UI delete one, UI purge empties it |
| R26 | SNS トピック作成/一覧/削除(名前入力確認、SDK で検証) | sns.e2e.ts#R26: UI creates, lists and deletes a topic |
| R27 | SNS SQS サブスクリプション追加(UI 追加 → 一覧表示 → SDK 検証)・解除(名前入力確認) | sns.e2e.ts#R27: UI adds an SQS subscription, shows it, then unsubscribes |
| R28 | SNS メッセージ発行(UI publish → SDK で SQS receive、envelope.Message 一致) | sns.e2e.ts#R28: UI publish is delivered to the subscribed SQS queue |
| R29 | S3 バケット作成/一覧/非空削除エラー/空削除 | s3.e2e.ts#R29: UI creates a bucket; non-empty delete errors, empty delete succeeds |
| R30 | S3 プレフィックスナビゲーション(SDK で `a/b.txt`,`a/c/d.txt`,`e.txt` seed → フォルダ移動・パンくず・`?prefix=`) | s3.e2e.ts#R30: navigates prefixes, breadcrumbs and ?prefix= |
| R31 | S3 オブジェクトのアップロード(パスシーム `__E2E_UPLOAD_PATH` → SDK GetObject 検証)/ダウンロード(`__E2E_SAVE_PATH` → ディスク内容検証) | s3.e2e.ts#R31/R46: uploads via the path seam (multipart-capable) and downloads to disk |
| R32 | S3 オブジェクト詳細パネル(メタデータ表示)・選択削除 | s3.e2e.ts#R32: shows object metadata and deletes it via selection |
| R33 | RDS(create 対応エミュレータ): UI 作成 → 一覧に `available` 表示 → UI 削除 | rds.e2e.ts#R33: UI creates an instance that becomes available, then deletes it [^cap] |
| R34 | RDS(describe 非対応エミュレータ): `rds-unsupported` バナー表示 + 作成ボタン非表示 | rds.e2e.ts#R34: shows the unsupported banner and hides the create action [^cap] |
| R35 | RDS(describe 可・create 不可エミュレータ): 一覧表示 + UI 作成でエラーバナー | rds.e2e.ts#R35: lists instances and surfaces an error when a create is rejected [^cap] |
| R36 | SQS ダッシュボード(`/sqs` 直下): SummaryCards(キュー数 / 可視 / 処理中 / FIFO)+ キュー一覧・「キューを作成」クイックアクションで作成モーダルを開いて遷移 | sqs.e2e.ts#R36: dashboard summarises seeded queues and quick action opens the create modal |
| R37 | SQS キュータグタブ: ListQueueTags 表示・行追加で TagQueue・行削除で UntagQueue | sqs.e2e.ts#R37: tags tab lists, adds and removes a queue tag |
| R38 | SQS デッドレタータブ: 自キューの RedrivePolicy 表示 + ソースキュー一覧(非対応エミュレータでは `dlq-sources-unsupported` 案内文) | sqs.e2e.ts#R38: dead-letter tab shows the redrive policy and source queues / R38: dead-letter tab shows the unsupported notice for source queues [^cap] |
| R39 | SNS ダッシュボード(`/sns` 直下): SummaryCards(トピック数 / サブスクリプション総数 / FIFO トピック数)+ トピック一覧・「トピックを作成」クイックアクションで作成モーダルを開いて遷移 | sns.e2e.ts#R39: dashboard summarises seeded topics and quick action opens the create modal |
| R40 | SNS 横断サブスクリプション一覧(`/sns/subscriptions`): ListSubscriptions を表で表示・行選択で解除(確認付き、`PendingConfirmation` は解除不可) | sns.e2e.ts#R40: cross-topic list shows a seeded subscription and can unsubscribe it |
| R41 | SNS トピック属性タブ: GetTopicAttributes 主要属性表示・DisplayName のみ編集可(SetTopicAttributes → 再取得) | sns.e2e.ts#R41: edits a topic's DisplayName and the SDK reflects it |
| R42 | SNS トピックタグタブ: ListTagsForResource 表示・TagResource で追加(floci は Rust 側リカバリ)・UntagResource で削除。タグが永続化されないエミュレータではタブが機能を維持 | sns.e2e.ts#R42: adds a topic tag (SDK verified), then removes it / R42: tags tab stays functional when tags do not persist [^cap] |
| R43 | S3 バケット詳細のタブ化 + プロパティ(バージョニングトグル・タグ編集・CORS/ポリシー JSON 保存。タグ API 非対応エミュレータでは保存時エラーバナー) | s3.e2e.ts#R43: properties tab toggles versioning and saves CORS/policy / R43: saves bucket tags (SDK verified) / R43: surfaces an error banner when bucket tagging is unsupported [^cap] |
| R44 | S3 バージョン表示トグル(ListObjectVersions を現在プレフィックスで一覧、versionId 指定 DL) | s3.e2e.ts#R44: versions view lists object versions for the current prefix |
| R45 | S3 オブジェクトのコピー(別キーへ CopyObject)・フォルダ作成(`<prefix>/` 0 バイト put。フォルダキーが保持されないエミュレータでは機能維持のみ検証) | s3.e2e.ts#R45: copies an object / R45: creates a folder / R45: folder creation stays functional when folder keys do not persist [^cap] |
| R46 | S3 マルチパート対応パス方式アップロード(8MB 超は Rust で multipart、旧 base64 経路廃止) | s3.e2e.ts#R31/R46: uploads via the path seam (multipart-capable) and downloads to disk |
| R47 | RDS ダッシュボード: インスタンス数 / available 数 / スナップショット数のサマリカード + 「データベースを作成」クイックアクション。describe 非対応なら rds-unsupported バナー | rds.e2e.ts#R47: shows summary cards on a describe-capable emulator / R47: shows the rds-unsupported banner on an unsupported emulator [^cap] |
| R48 | RDS インスタンス操作: 行アクションで停止 / 起動 / 再起動 / 変更(ApplyImmediately、storage 20→30 を SDK 検証)。操作 API 非対応環境では操作失敗を通常 ErrorBanner で表示 | rds.e2e.ts#R48: stops and starts an instance / R48: surfaces an error banner when stop/start is unsupported / R48: modifies an instance / R48: modify round-trips where the change is not applied / R48: reboots an instance without an error / R48: surfaces an error banner when reboot is unsupported / R48: surfaces an error banner when an operation is rejected (read-only) [^cap] |
| R49 | RDS スナップショット: UI 作成 → 復元(新インスタンスを SDK 検証)→ 確認付き削除で行消滅。describe 非対応なら snapshots-unsupported バナー。describe 可・ライフサイクル不可なら一覧が通常描画 | rds.e2e.ts#R49: creates, restores and deletes a snapshot / R49: renders the snapshot list on a describe-capable emulator without the full lifecycle / R49: shows the snapshots-unsupported banner on an unsupported emulator [^cap] |
| R50 | RDS パラメータグループ: UI 作成 → 一覧 → 行クリックでパラメータ表示。describe 非対応なら parameter-groups-unsupported バナー | rds.e2e.ts#R50: creates a group, lists it and shows its parameters / R50: shows the parameter-groups-unsupported banner on an unsupported emulator [^cap] |
| R51 | Lambda ダッシュボード: 関数数 / レイヤー数 / 合計コードサイズのサマリ + 関数一覧 + 「関数を作成」クイックアクション | lambda.e2e.ts#R51: dashboard summarises functions and the create quick action opens the modal |
| R52 | Lambda 関数一覧(名前/ランタイム/ハンドラ/更新日時)・作成(zip パスシーム、ロールは dummy ARN 自動)・削除(名前確認)。SDK 検証 | lambda.e2e.ts#R52: lists a seeded function, UI-creates one (SDK verify) and deletes it |
| R53 | Lambda 関数詳細: 概要タブ・設定編集(メモリ/タイムアウト/環境変数 → SDK 検証)・コード再アップロード(UpdateFunctionCode → CodeSha256 変化を SDK 検証) | lambda.e2e.ts#R53: detail overview, config edit (SDK verify) and code re-upload (sha changes) |
| R54 | Lambda テストタブ: JSON ペイロード → Invoke(LogType=Tail)→ ステータス / ペイロード / 末尾ログ表示。lambda.invoke 非対応(kumo)は invoke 実行でエラーバナー | lambda.e2e.ts#R54: test tab invokes the function and shows status, payload and logs / R54: shows an error banner when invoke is unsupported [^cap] |
| R55 | Lambda レイヤー: 一覧・公開(zip パスシーム + 互換ランタイム)・バージョン削除(名前確認)。lambda.layers 非対応(kumo)は lambda-layers-unsupported バナー | lambda.e2e.ts#R55: publishes a layer via the UI (SDK verify) and deletes it / R55: shows the unsupported banner when the layers API is unavailable [^cap] |
| R56 | API Gateway ダッシュボード(API 数 / API キー数)+ API 一覧・作成(名前・説明)・削除(名前確認)。SDK 検証 | api-gateway.e2e.ts#R56: lists a seeded API, dashboard summarises, UI create + delete round-trip |
| R57 | API 詳細「リソース」タブ: リソースツリー表示・リソース作成(親選択 + pathPart)・メソッド作成(HTTP メソッド × 統合タイプ MOCK / Lambda プロキシ)→ SDK GetMethod 検証 | api-gateway.e2e.ts#R57: UI create a resource + a MOCK GET method, SDK verifies both |
| R58 | API 詳細「ステージ」タブ: デプロイ作成(ステージ名)→ ステージ一覧 + 参考用の呼び出し URL 表示 → SDK GetStages 検証 | api-gateway.e2e.ts#R58: UI creates a deployment/stage; stages tab + SDK confirm it |
| R59 | API キー CRUD(一覧・作成・削除、SDK 検証)。作成/一覧のみ対応で削除非対応のエミュレータでは一覧が通常描画(削除は非実行)。API キー完全非対応エミュレータでは `api-gateway-unsupported` バナー + 作成非表示 | api-gateway.e2e.ts#R59: API-key CRUD round-trips through the UI (supported) / R59: API-key create + list work where delete is unsupported (partial) / R59: API-key page shows the unsupported notice (unsupported) [^cap] |
| R60 | Cognito ユーザープール: UI 作成 → SDK 検証 → 名前確認削除 + ダッシュボード(プール数 / 総ユーザー数)。localstack:3 は Pro 専用 → cognito-unsupported バナー + 作成非表示の対称テスト | cognito.e2e.ts#R60: UI creates a pool that the SDK sees, then deletes it / R60: shows the cognito-unsupported banner and hides create [^cap] |
| R61 | Cognito プール詳細「ユーザー」タブ: AdminCreateUser(ユーザー名・メール)→ 一覧(ステータス/有効)→ SDK 検証 → 削除。パスワード設定(permanent)・無効化/有効化は adminUserState 対応時のみ(非対応は set-password でエラーバナーの対称テスト) | cognito.e2e.ts#R61: creates a user via the UI, lists it, then deletes it / R61: sets a password and toggles enable/disable / R61: surfaces an error banner when set-password is unsupported [^cap] |
| R62 | Cognito プール詳細「アプリクライアント」タブ(作成・一覧・clientId 表示・削除)+「グループ」タブ(作成・一覧・削除)。グループ非対応(kumo)は cognito-groups-unsupported 案内文の対称テスト | cognito.e2e.ts#R62: app clients tab creates, lists and deletes a client / R62: groups tab creates and lists a group / R62: groups tab shows the unsupported notice when groups are unsupported [^cap] |
| R63 | EventBridge イベントバス一覧(default 含む)・作成・削除(名前確認)+ ダッシュボード(バス数 / ルール数)・「イベントバスを作成」クイックアクション | eventbridge.e2e.ts#R63: UI creates, lists and deletes an event bus / R63: dashboard summarises buses and the quick action opens the create modal |
| R64 | EventBridge ルール(バス選択セレクタ)一覧・作成(イベントパターン JSON)・有効/無効トグル・削除・ターゲット追加/削除(SQS キュー ARN)→ SDK 検証。トグルは `eventbridge.ruleState` でゲート(対称: kumo は InvalidAction をエラーバナー) | eventbridge.e2e.ts#R64: UI creates a rule and manages an SQS target / R64: UI toggles a rule enabled/disabled [^cap] / R64: surfaces an error when rule enable/disable is unsupported [^cap] |
| R65 | EventBridge「イベントを送信」(PutEvents)がパターン一致ルール経由で SQS ターゲットに実配信され、SDK receive で detail 一致を検証(4 エミュレータ全対応 = 無条件、SNS R28 と同型のリトライ) | eventbridge.e2e.ts#R65: UI PutEvents is delivered through a matching rule to the SQS target |
| R66 | Secrets Manager シークレット: 一覧(名前/説明/更新日時)・UI 作成(SDK 検証)・削除(即時 ForceDelete / 猶予日数の選択 + 名前確認、SDK で削除予定を検証) | secrets-manager.e2e.ts#R66: lists a seeded secret, UI-creates one (SDK verify), UI-deletes (recovery) |
| R67 | Secrets Manager 詳細: 値の伏せ字 ⇄ 表示トグル・新バージョン保存(PutSecretValue → SDK 検証 + バージョン一覧に 2 件)・タグ追加/削除(`secretsmanager.tags` ゲート、非対応エミュレータはタグ追加でエラーバナー) | secrets-manager.e2e.ts#R67: value is masked by default and the toggle reveals it / R67: UI put creates a new version (SDK verify) and the versions table shows two / R67: tags tab lists, adds and removes a tag / R67: tag add shows the error banner on emulators without tag support [^cap] |
| R68 | ElastiCache ダッシュボード: キャッシュ数 / エンジン別内訳(redis/valkey/memcached)のサマリカード + ReplicationGroup と CacheCluster を統合した一覧(ID/エンジン/ステータス/ノード数/エンドポイント)。describe 非対応なら elasticache-unsupported バナー | elasticache.e2e.ts#R68: shows summary cards and the SDK-seeded cache in the merged list / R68: shows the elasticache-unsupported banner on an unsupported emulator [^cap] |
| R69 | ElastiCache 作成: エンジン選択(redis/valkey → CreateReplicationGroup、memcached → CreateCacheCluster)・ノードタイプ・ノード数 → エンドポイント表示 → ID 入力確認削除。SDK 検証付き | elasticache.e2e.ts#R69: UI creates a redis cache, shows its endpoint, then deletes it [^cap] |
| R70 | ElastiCache 非対応エミュレータ(localstack:3 = Pro 専用): elasticache-unsupported バナー表示 + 作成ボタン非表示。describe 対応側は一覧が通常描画 | elasticache.e2e.ts#R70: shows the unsupported banner and hides the create action / R70: renders the caches list on a describe-capable emulator [^cap] |
| R71 | CloudFormation ダッシュボード(スタック数 / 完了 / 失敗 / エクスポート数のサマリ + 「スタックを作成」)+ スタック一覧(名前/ステータス/作成日時) | cloudformation.e2e.ts#R71: dashboard summarises stacks and the list shows a seeded stack |
| R72 | スタック作成(テンプレート textarea + パラメータ行)→ CREATE_COMPLETE → テンプレート内 SNS トピックが実際に生成されたことを SDK で裏取り。リソース非生成エミュレータ(kumo)では作成が機能維持(エラーなし・一覧掲載) | cloudformation.e2e.ts#R72: UI creates a stack whose SNS topic is really provisioned / R72: stack creation stays functional where resources are not provisioned [^cap] |
| R73 | スタック詳細タブ(リソース/出力/パラメータ/イベント/テンプレート): リソース(DescribeStackResources)・テンプレートは全エミュレータで裏取り、出力は `cloudformation.outputs` で分岐(非対応の kumo は空表示 `outputs-empty` を検証)、パラメータ/イベントは描画確認のみ(floci はパラメータ非返却) | cloudformation.e2e.ts#R73: detail tabs show resources, outputs, template, parameters and events [^cap] |
| R74 | スタック更新(テンプレート変更 → UpdateStack → SDK でトピック検証)+ 削除(名前確認 → 一覧から消滅 + トピック消滅を SDK 検証)。リソース非生成エミュレータでは更新/削除が機能維持 | cloudformation.e2e.ts#R74: UI updates the template then deletes the stack (resource verified) / R74: update and delete stay functional where resources are not provisioned [^cap] |
| R75 | ECS クラスター: UI 作成 → 一覧表示(SDK で ACTIVE 検証)→ 名前確認で削除 + ダッシュボード(クラスター数 / サービス数 / 実行中タスク数)。制御プレーン非対応(localstack:3 Pro)なら `ecs-unsupported` バナーで作成非表示 | ecs.e2e.ts#R75: UI creates a cluster, lists it, then deletes it / R75: dashboard shows summary cards on a control-plane-capable emulator / R75: shows the ecs-unsupported banner when the control plane is unsupported [^cap] |
| R76 | ECS タスク定義: containerDefinitions JSON で登録 → SDK で DescribeTaskDefinition 裏取り → ファミリー:リビジョン一覧 → 行クリックでリビジョン詳細(コンテナ表示)→ 名前確認で登録解除。`ecs.taskDefinitions` でゲート(ListTaskDefinitions 非対応なら `ecs-unsupported` バナー) | ecs.e2e.ts#R76: registers a task definition, shows its detail, then deregisters it [^cap] / R76: shows the ecs-unsupported banner when task definitions are unlistable [^cap] |
| R77 | ECS クラスター詳細: サービスタブ(desiredCount で作成 → 別の希望数に変更し DescribeServices で裏取り → 名前確認削除、`ecs.services` ゲート)+ タスクタブ(RunTask 実行 → 一覧表示 → UI StopTask を DescribeTasks で裏取り、`ecs.runTask` 機能ゲート、軽量 busybox で必ず停止・後片付け)。kumo は `ecs-services-unsupported` / `ecs-tasks-unsupported` の対称ノートで検証 | ecs.e2e.ts#R77: creates a service, edits its desired count, then deletes it [^cap] / R77: runs a task and stops it [^cap] / R77: shows the services-unsupported note where ListServices is unsupported [^cap] / R77: shows the tasks-unsupported note where ListTasks is unsupported [^cap] |
| R78 | ECR リポジトリ一覧(名前 / URI / 作成日時)・作成・URI コピー・削除(名前入力確認、force オプション)。describe 非対応なら ecr-unsupported バナー + 作成ボタン非表示。describe 可・create 不可なら一覧描画 + 作成でエラーバナー。SDK 検証付き | ecr.e2e.ts#R78: UI creates a repository, copies its URI, then deletes it / R78: shows the unsupported banner and hides the create action / R78: lists repositories and surfaces an error when a create is rejected [^cap] |
| R79 | ECR リポジトリ詳細: イメージ一覧(タグ / ダイジェスト / サイズ / push 日時。push はスコープ外のため空表を表示)。describe 非対応なら ecr-unsupported バナー | ecr.e2e.ts#R79: shows an empty image list for a repository / R79: shows the unsupported banner on the detail page [^cap] |
| R80 | CloudWatch ロググループ: 一覧(名前 / 保持期間 / サイズ)・UI 作成 → SDK 検証・確認付き削除で行消滅 + ダッシュボード(ロググループ数 / アラーム数サマリ + クイックアクション) | cloudwatch.e2e.ts#R80: lists seeded log groups, creates and deletes via the UI, dashboard summarises |
| R81 | CloudWatch ロググループ詳細: ストリーム一覧 → ストリーム内イベント閲覧(SDK で seed したイベントが UI に出る)+ フィルタパターン検索(FilterLogEvents) | cloudwatch.e2e.ts#R81: shows a stream's seeded events and filters them |
| R82 | CloudWatch メトリクス: 名前空間 → メトリクス → 選択メトリクスの統計テーブル(GetMetricStatistics)。PutMetricData した値が反映。メトリクス非対応なら cloudwatch-unsupported バナー | cloudwatch.e2e.ts#R82: metrics namespace -> metric -> statistics reflect a seeded datapoint / R82: metrics page shows the unsupported banner where metrics are unavailable [^cap] |
| R83 | CloudWatch アラーム: 一覧(名前 / 状態 / メトリクス)・作成(メトリクス・しきい値・比較演算子)・確認付き削除。アラーム非対応なら cloudwatch-unsupported バナー | cloudwatch.e2e.ts#R83: creates and deletes an alarm via the UI / R83: alarms page shows the unsupported banner where alarms are unavailable [^cap] |
| R84 | Step Functions ステートマシン一覧(名前/タイプ/作成日時)+ ダッシュボード(ステートマシン数)。SDK seed を一覧表示・UI 作成(名前 + ASL JSON、ロールは dummy ARN 自動)→ SDK 検証・名前確認削除 → SDK 検証 | step-functions.e2e.ts#R84: lists a seeded state machine, creates + deletes via the UI |
| R85 | Step Functions 実行タブ: 実行開始(JSON 入力)→ 実行一覧 → 実行詳細(ステータス / 入力 / 出力 / イベント履歴テーブル)。Pass ステートで入力 `{"hello":"world"}` が出力に伝播することを検証(ポーリングで SUCCEEDED 待ち) | step-functions.e2e.ts#R85: starts an execution and the Pass output echoes the input |
| R86 | Step Functions 定義タブ: ASL 表示 + 更新(UpdateStateMachine → SDK 検証)。UpdateStateMachine 非対応エミュレータ(floci / kumo)では `sfn-update-unsupported` 案内文を表示 | step-functions.e2e.ts#R86: definition tab updates the ASL (supported) / R86: definition tab shows the unsupported notice [^cap] |
| R87 | OpenSearch ドメイン: UI 作成(名前)→ 一覧に行表示(SDK DescribeDomain で実在検証)→ 詳細でエンドポイント / ステータス / エンジンバージョン表示 → 名前確認付き削除で行消滅 | opensearch.e2e.ts#R87: UI creates a domain (SDK-verified), shows its detail, then deletes it [^cap] |
| R88 | OpenSearch cap ゲート: domains describe 非対応(kumo)なら opensearch-unsupported バナー + 作成非表示。describe 可・create 不可(socket 無し floci)なら一覧は通常描画し UI 作成でエラーバナー(RDS R35 と同型) | opensearch.e2e.ts#R88: shows the opensearch-unsupported banner and hides the create action / R88: lists domains but surfaces an error banner when a create is rejected [^cap] |
| R89 | Athena クエリエディタ: ステートメント入力 → 実行(StartQueryExecution → 状態ポーリング → GetQueryResults)→ 結果テーブル(非同期実行の「実行中...」状態あり)。結果値はエミュレータ依存のため「行が 1 行以上」で検証。`athena.query` 非対応(localstack:3 = Pro)なら `athena-unsupported` バナー | athena.e2e.ts#R89: runs SELECT 1 and renders at least one result row / R89: a SELECT on an Athena-less emulator shows the unsupported banner [^cap] |
| R90 | Athena ワークグループ CRUD: SDK seed をUI一覧で確認 + UI 作成(SDK 裏取り)+ 名前確認付き UI 削除。`athena.workgroups` 非対応(kumo)なら `athena-unsupported` バナー | athena.e2e.ts#R90: creates and deletes a workgroup (verified via the SDK) / R90: shows the unsupported banner on a workgroup-less emulator [^cap] |
| R91 | Athena 保存したクエリ: エディタから NamedQuery 保存(SDK 裏取り)→ 一覧 → エディタへ挿入(ステートメント復元)→ 名前確認付き削除。`athena.namedQueries` 非対応(floci/kumo/localstack)なら `athena-unsupported` バナー | athena.e2e.ts#R91: saves from the editor, recalls into the editor, and deletes / R91: shows the unsupported banner on a named-query-less emulator [^cap] |
| R92 | MSK(kafka 対応エミュレータ): UI でクラスター作成 → 一覧が `ACTIVE` 表示 → 詳細でブートストラップブローカー文字列表示 → UI 削除(SDK 裏取り)。BrokerNodeGroupInfo は最小構成(kafka.t3.small / subnet-1 / Kafka 3.6.0)を Rust 側でハードコード | msk.e2e.ts#R92: creates a cluster, shows its bootstrap brokers, then deletes it [^cap] |
| R93 | MSK(kafka 非対応エミュレータ = localstack Pro / kumo): `msk-unsupported` バナー表示 + 作成ボタン非表示(クラスターページ・ダッシュボードの対称テスト) | msk.e2e.ts#R93: shows the msk-unsupported banner and hides create on the clusters page / R93: shows the msk-unsupported banner on the dashboard [^cap] |
| R94 | SSM パラメータストア一覧(名前 / タイプ / バージョン)・作成(名前 `/path/` 形式・タイプ String\|StringList\|SecureString・値)・削除(名前入力確認)・パス prefix フィルタ入力(DescribeParameters の ParameterFilters BeginsWith) | ssm.e2e.ts#R94: UI creates String/StringList/SecureString params (SDK verified), prefix filter narrows the list, UI delete removes it |
| R95 | SSM パラメータ詳細: 値表示(SecureString は伏せ字 ⇄ 表示トグル `ssm-value-toggle`、WithDecryption)・値の更新(Overwrite → バージョン増加)は無条件。バージョン履歴テーブル(GetParameterHistory で v1/v2 が並ぶ)は `ssm.history` でゲート(対称: kumo は `ssm-history-unsupported` ノート) | ssm.e2e.ts#R95: masks a SecureString then reveals it, and overwrite bumps the version / R95: version history table lists v1 and v2 [^cap] / R95: shows the history-unsupported note where GetParameterHistory is unsupported [^cap] |
| R96 | Route 53 ホストゾーン: UI 作成 → 一覧(ドメイン名/タイプ/レコード数)→ 名前入力確認で削除(SDK 検証)+ ダッシュボード(ゾーン数 / ヘルスチェック数、非対応時は「-」) | route53.e2e.ts#R96: UI creates, lists and deletes a hosted zone / R96: dashboard summarises zones and the quick action opens the create modal |
| R97 | Route 53 ゾーン詳細: レコード一覧(NS/SOA 含む)・作成(名前・タイプ A/AAAA/CNAME/TXT/MX・TTL・複数行の値)・編集(UPSERT)・削除を各 SDK 検証 | route53.e2e.ts#R97: zone detail creates, edits (UPSERT) and deletes a record |
| R98 | Route 53 ヘルスチェック: 一覧・作成(IP/ドメイン・ポート・タイプ HTTP/TCP・パス)・確認付き削除。非対応エミュレータ(kumo は 404)では route53-unsupported バナー表示 + 作成ボタン非表示 | route53.e2e.ts#R98: UI creates and deletes a health check / R98: seeds a health check via the SDK and lists it in the UI / R98: health checks page shows the unsupported banner when not implemented [^cap] |

[^cap]: capability ゲートによる自動分岐(`e2e/helpers/capabilities.ts`)。各テストは自分が叩く
操作の対応可否を実機プローブで判定し(supported 側は「叩く全操作の AND」でゲート)、条件を
満たさない側は自己スキップする。カバレッジガードにより、どのエミュレータでも各要件ファミリの
テストが最低 1 本は実行される。**2026-07-22 実測の capability マトリクス**:

    | capability | localstack:3 | floci | ministack | kumo |
    | --- | --- | --- | --- | --- |
    | dynamodb.partiql (R19) | ○ | ○ | ○ | × |
    | dynamodb.backups (R20/R21) | × | × | ○ | × |
    | rds.instances.describe (R33〜R35/R47/R48) | × | ○ | ○ | ○ |
    | rds.instances.create (R33/R48/R49) | × | × | ○ | ○ |
    | rds.instances.reboot (R48) | × | ○ | ○ | × |
    | rds.instances.stopStart (R48) | ○ | ×(UnsupportedOperation) | ○ | ×(CI 検証) |
    | rds.instances.modifyApplies (R48) | ○ | ×(受理するが storage 未適用) | ○ | ×(CI 検証) |
    | rds.snapshots.describe (R49) | × | ○ | ○ | × |
    | rds.snapshots.restore (R49) | × | × | ○ | × |
    | rds.parameterGroups.describe (R50) | × | ○ | ○ | × |
    | elasticache.describe (R68〜R70) | ×(Pro) | ○ | ○ | ○ |
    | opensearch.domains (R87/R88) | ○ | ○ | ○ | × |
    | opensearch.create (R87/R88) | ○ | △(docker.sock 必須) | ○ | × |
    | sqs.dlqSources (R38) | ○ | ○ | × | × |
    | sfn.updateStateMachine (R86) | ○ | ×(UnsupportedOperation) | ○ | ×(InvalidAction) |
    | sns.topicTags (R42) | ○ | ○ | ○ | ×(成功応答だが未保存) |
    | s3.bucketTagging (R43) | ○ | ○ | ○ | × |
    | s3.folderKeys (R45) | △(非決定的に剥離) | ○ | ○ | ×(末尾スラッシュ剥離) |
    | lambda.invoke (R54) | ○(docker.sock マウント、Active 待ち後) | ○ | ○ | ×(no runtime handler) |
    | lambda.layers (R55) | ×(ListLayers が 500 "list index out of range") | ○ | ○ | ×(ListLayers が NoSuchBucket/404) |
    | apigateway.apiKeys (R59, 作成/一覧) | ○ | ○ | ○ | ×(S3 へ誤ルーティング) |
    | apigateway.apiKeyDelete (R59, 削除) | ○ | ×(delete を S3 へ誤ルーティング) | ○ | × |
    | cognito.userPools (R60〜R62) | ×(Pro) | ○ | ○ | ○ |
    | cognito.groups (R62) | × | ○ | ○ | ×(InvalidAction) |
    | cognito.adminUserState (R61) | × | ○ | ○ | ×(InvalidAction) |
    | secretsmanager.tags (R67) | ○ | ○ | ○ | ×(TagResource/UntagResource が InvalidAction) |
    | cloudformation.resourceCreation (R72/R74) | ○ | ○ | ○ | ×(制御プレーンのみ・リソース未生成) |
    | cloudformation.resourceReplacement (R74) | ×(UPDATE_COMPLETE だが置換未実行) | ○ | ○ | ×(CI 検証) |
    | cloudformation.outputs (R73) | ○ | ○ | ○ | ×(DescribeStacks が Outputs を返さない) |
    | ecs.clusters (R75〜R77) | ×(Pro 専用) | ○ | ○ | ○(制御プレーンのみ) |
    | ecs.taskDefinitions (R76) | ×(Pro 専用) | ○ | ○ | ×(ListTaskDefinitions が UnknownOperation) |
    | ecs.services (R77 サービス) | ×(Pro 専用) | ○ | ○ | ×(ListServices が UnknownOperation) |
    | ecs.tasks (R77 タスク一覧) | ×(Pro 専用) | ○ | ○ | ×(ListTasks が UnknownOperation) |
    | ecs.runTask (R77 タスク実行) | ×(Pro 専用) | ○ | ○ | ×(ListTasks 非対応・実タスク未生成) |
    | eventbridge.ruleState (R64 トグル) | ○ | ○ | ○ | ×(DisableRule が InvalidAction) |
    | ssm.history (R95 履歴) | ○ | ○ | ○ | ×(GetParameterHistory が「is not valid」) |
    | ecr.repositories (R78/R79) | ×(pro) | ○ | ○ | ○ |
    | ecr.create (R78/R79) | ×(pro) | ○(docker.sock マウント時) | ○ | ○ |
    | cloudwatch.metrics (R82) | ○(旧 Query プロトコル) | ○ | ○ | ×(monitoring 未ルーティング) |
    | cloudwatch.alarms (R83) | ○(旧 Query プロトコル) | ○ | ○ | ×(monitoring 未ルーティング) |
    | kafka.clusters (R92/R93) | ×(Pro) | ○ | ○(create 実測で対応) | ×(404) |
    | route53.healthChecks (R98) | ○ | ○ | ○ | ×(404 Not Found) |

    これにより各エミュレータで実行される分岐は:
    R60 = ministack・floci・kumo が UI 作成/削除、localstack が cognito-unsupported バナー。
    R61 = ministack・floci がユーザー作成/削除 + パスワード設定 + 有効/無効切替、
    kumo がユーザー作成/削除 + set-password エラーバナー(adminUserState 非対応)、
    localstack は R60 で takeover 検証済みのため対象外(expectCoveredIf が userPools 対応時のみ要求)。
    R62 = ministack・floci がアプリクライアント CRUD + グループ CRUD、
    kumo がアプリクライアント CRUD + cognito-groups-unsupported 案内文(groups 非対応)、
    localstack は対象外。
    R33 系 = ministack・kumo が R33、localstack が R34、floci が R35。
    R48 = ministack が stop/start/modify + reboot 成功、kumo が stop/start/modify +
    reboot エラーバナー、floci が read-only エラーバナー(localstack は R34 で takeover
    検証済みのため対象外 — カバレッジガードも describe 対応時のみ R48 を要求する)。
    R49 = ministack がフルライフサイクル、floci が一覧描画(中間ケース)、
    localstack・kumo が unsupported バナー。
    R50 = ministack・floci が CRUD(delete は spec R50 により失敗許容 = best-effort)、
    localstack・kumo がバナー。
    R87/R88 = ministack・localstack がドメインのフルライフサイクル(R87)、
    socket 無し floci が describe 可・create 不可の中間ケース(R88 エラーバナー)、
    kumo が unsupported バナー(R88)。R19 の SELECT 行描画は kumo のみスキップし、代わりに
    エラーバナー検証が走る。R20/R21・R38・R43 のタグ節も同様に対で分岐する。
    R59 = localstack・floci・ministack が API キー CRUD、kumo が
    `api-gateway-unsupported` バナー(kumo は API キー呼び出しを S3 へ誤ルーティングする)。
    R56〜R58 は 4 エミュレータ無条件(REST v1 は全対応)。
    R72/R74 = localstack:3・floci・ministack が実リソース裏取り(supported)、
    kumo が「機能維持(エラーなし)」側(unsupported)。空 Parameters 配列を
    kumo が拒否する(「Failed to parse request body」)ため、アプリは空パラメータ時に
    `Parameters` フィールド自体を省略する(他エミュレータにも無害)。R71・R73 は無条件で
    常に実行され、R73 内で出力行を `cloudformation.outputs` で対称分岐する(対応エミュレータは
    `output-row-TopicRef`、非対応の kumo は空表示 `outputs-empty`)。
    リソース/テンプレートは DescribeStackResources / GetTemplate で全 4 種対応。
    R75〜R77 = ministack・floci が ECS 制御プレーンフル(クラスター/タスク定義 CRUD、
    サービス、RunTask/StopTask)、localstack が `ecs-unsupported` バナー(Pro 専用)。
    kumo は制御プレーン部分対応(ListClusters/RegisterTaskDefinition/CreateService/RunTask は
    通るが ListTaskDefinitions/ListServices/ListTasks が UnknownOperation)なので、
    R76 は `ecs.taskDefinitions` でゲートし kumo は `ecs-unsupported` バナー側、
    R77 のサービス作成/希望数変更は `ecs.services`、タスク実行/停止は機能プローブ
    `ecs.runTask`(RunTask が ListTasks に現れる実タスクを生成する)でゲートし、
    kumo は `ecs-services-unsupported` / `ecs-tasks-unsupported` の対称ノートで検証する。
    R64 のルール有効/無効トグルは `eventbridge.ruleState` でゲートし、ministack・floci・
    localstack が SDK で DISABLED/ENABLED を裏取り、kumo は InvalidAction をエラーバナーに
    出す対称テストで検証する(R63 バス CRUD・R64 ルール/ターゲット CRUD・R65 配信は無条件)。
    R95 のバージョン履歴テーブルは `ssm.history` でゲートし、3 エミュレータが v1/v2 を並べ、
    kumo は `ssm-history-unsupported` ノート(値の伏せ字/更新は無条件)で検証する。
    R82/R83 は cloudwatch.metrics / cloudwatch.alarms でゲートし、localstack:3・floci・
    ministack がフル(Query プロトコル)、kumo が cloudwatch-unsupported バナー分岐となる。

[^gsi]: GSI 固有テスト(R5「with a GSI」/ R8「against a GSI」/ R15 のインデックス名アサート)。
**2026-07-13 の検証では LocalStack / floci / ministack の 3 種すべてが GSI をサポートし、全テストが green**
(スキップ 0)。エミュレータが GSI 非対応の場合に備え、環境変数 `E2E_NO_GSI=1` を指定すると
これらのアサートをスキップできる安全弁を用意している(既定では有効)。詳細はタスク P2-4 レポート参照。

## R-id 対象外の UI 仕様

Home サービスグリッド(ロゴ+名前のみ / 有効サービス先頭 / floci 対応全サービス掲載 /
公式アイコン / 検索ボックス)とリージョン一覧拡充は
`docs/superpowers/specs/2026-07-14-home-service-grid-design.md` の確定仕様だが、
R-id は採番しない。回帰ガードは smoke.e2e.ts(Home 経由遷移)+ `src/pages/Home.test.tsx`
(検索・enabled 先頭ソート)+ connections.e2e.ts#R17(リージョン切替)が担う。
