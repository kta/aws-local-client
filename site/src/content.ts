import type { DownloadPlatform, SiteLanguage } from "./downloads";

export type FeatureCopy = {
  eyebrow: string;
  title: string;
  body: string;
};

export type StepCopy = {
  number: string;
  title: string;
  body: string;
};

export type PlatformCopy = {
  label: string;
  architecture: string;
  primaryLabel: string;
  secondaryLabel: string;
  primaryMeta: string;
  secondaryMeta: string;
  installTitle: string;
  installBody: string;
};

export type SiteCopy = {
  language: SiteLanguage;
  tagline: string;
  nav: {
    features: string;
    download: string;
    docs: string;
    support: string;
    github: string;
    language: string;
    languageCurrent: string;
    languageAriaLabel: string;
    primary: string;
    menu: string;
    close: string;
  };
  home: {
    eyebrow: string;
    title: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
    previewLabel: string;
    previewDescription: string;
    previewConnection: string;
    previewEndpoint: string;
    previewConnected: string;
    previewTable: string;
    previewRows: string;
    previewSearchLabel: string;
    previewServices: string;
    supportedEyebrow: string;
    supportedTitle: string;
    supportedDescription: string;
    emulators: string[];
    featureEyebrow: string;
    featureTitle: string;
    featureDescription: string;
    features: FeatureCopy[];
    stepsEyebrow: string;
    stepsTitle: string;
    steps: StepCopy[];
    finalEyebrow: string;
    finalTitle: string;
    finalDescription: string;
    finalCta: string;
  };
  download: {
    eyebrow: string;
    title: string;
    description: string;
    recommended: string;
    allPlatforms: string;
    latest: string;
    checksum: string;
    checksumDescription: string;
    unsigned: string;
    unsignedDescription: string;
    githubRelease: string;
    platforms: Record<DownloadPlatform, PlatformCopy>;
  };
  docs: {
    eyebrow: string;
    title: string;
    description: string;
    requirementsTitle: string;
    requirements: string[];
    connectionTitle: string;
    connectionDescription: string;
    endpointLabel: string;
    emulatorTitle: string;
    emulatorDescription: string;
    servicesTitle: string;
    servicesDescription: string;
    services: string[];
    statusTitle: string;
    statusDescription: string;
  };
  support: {
    eyebrow: string;
    title: string;
    description: string;
    issueTitle: string;
    issueDescription: string;
    issueCta: string;
    readmeTitle: string;
    readmeDescription: string;
    readmeCta: string;
    reportTitle: string;
    reportItems: string[];
  };
  privacy: {
    eyebrow: string;
    title: string;
    description: string;
    sections: Array<{ title: string; body: string }>;
  };
  footer: {
    openSource: string;
    links: string;
    unofficial: string;
    license: string;
  };
};

const EN: SiteCopy = {
  language: "en",
  tagline: "Local AWS, clearly.",
  nav: {
    features: "Features",
    download: "Download",
    docs: "Docs",
    support: "Support",
    github: "GitHub",
    language: "日本語",
    languageCurrent: "English",
    languageAriaLabel: "Current language: English. Switch to Japanese.",
    primary: "Primary navigation",
    menu: "Open menu",
    close: "Close menu",
  },
  home: {
    eyebrow: "DESKTOP CONSOLE FOR LOCAL AWS",
    title: "Local AWS, clearly.",
    description:
      "A focused desktop client for exploring AWS-compatible emulators without the cloud noise. Keep your local resources visible, searchable, and close to the way you already think about AWS.",
    primaryCta: "Download the desktop app",
    secondaryCta: "View on GitHub",
    previewLabel: "LIVE LOCAL SURFACE",
    previewDescription: "Product surface, without the cloud noise.",
    previewConnection: "localstack-dev",
    previewEndpoint: "http://localhost:4566",
    previewConnected: "Connected",
    previewTable: "DynamoDB tables",
    previewRows: "3 resources",
    previewSearchLabel: "Search tables",
    previewServices: "Services",
    supportedEyebrow: "WORKS WITH YOUR EMULATOR",
    supportedTitle: "One console for the local stack you already run.",
    supportedDescription:
      "Connect by endpoint URL. No cloud account, proxy, or project migration required.",
    emulators: ["LocalStack", "floci", "ministack", "kumo", "DynamoDB Local"],
    featureEyebrow: "THE USEFUL SURFACE",
    featureTitle: "Fewer tabs. Better local signal.",
    featureDescription:
      "The interface keeps the important parts of a local environment in view, from the connection profile to the resource details.",
    features: [
      {
        eyebrow: "01 / CONNECTIONS",
        title: "Profiles that remember the local stack.",
        body: "Keep multiple emulator endpoints in one place, switch context without retyping, and spot localhost services quickly.",
      },
      {
        eyebrow: "02 / RESOURCES",
        title: "Inspect the resources that matter.",
        body: "Browse tables, buckets, queues, topics, and more through service screens shaped for local development.",
      },
      {
        eyebrow: "03 / SIGNAL",
        title: "An AWS-console rhythm, without the cloud.",
        body: "Use familiar navigation and precise resource views while keeping every request pointed at your local endpoint.",
      },
      {
        eyebrow: "04 / DISTRIBUTION",
        title: "Ready for the OS on your desk.",
        body: "Download a macOS Universal, Windows x64, or Linux x64 bundle from the latest GitHub Release.",
      },
    ],
    stepsEyebrow: "THREE STEPS TO A CLEARER LOCAL LOOP",
    stepsTitle: "Start where your emulator starts.",
    steps: [
      {
        number: "01",
        title: "Run an emulator",
        body: "Start LocalStack, floci, ministack, kumo, or DynamoDB Local on your machine.",
      },
      {
        number: "02",
        title: "Open the app",
        body: "Create a connection profile and use the endpoint URL your emulator exposes.",
      },
      {
        number: "03",
        title: "Explore the signal",
        body: "Move through local resources with a small, focused console built for the feedback loop.",
      },
    ],
    finalEyebrow: "MAKE LOCAL FEEL FIRST-CLASS",
    finalTitle: "Your emulator is already running. Give it a better window.",
    finalDescription:
      "Free, open source, and intentionally desktop-first. Start with the latest release or inspect the code behind it.",
    finalCta: "Choose your download",
  },
  download: {
    eyebrow: "GET THE DESKTOP APP",
    title: "A clean install for every local stack.",
    description:
      "Choose the bundle for your operating system. The links below always point to the latest GitHub Release.",
    recommended: "Recommended for this device",
    allPlatforms: "All desktop platforms",
    latest: "Download latest",
    checksum: "Verify the download",
    checksumDescription: "Compare the file hash with the SHA-256 list published alongside every release.",
    unsigned: "Initial bundles are unsigned",
    unsignedDescription:
      "Your operating system may show a security warning. Review the source and checksum before opening the installer.",
    githubRelease: "Open the full GitHub Release",
    platforms: {
      macos: {
        label: "macOS",
        architecture: "Universal · Apple Silicon + Intel",
        primaryLabel: "Download .dmg",
        secondaryLabel: "",
        primaryMeta: "Universal installer",
        secondaryMeta: "",
        installTitle: "Install on macOS",
        installBody: "Open the DMG, drag the app to Applications, then approve it in System Settings if macOS asks.",
      },
      windows: {
        label: "Windows",
        architecture: "x64 · Windows 10 or later",
        primaryLabel: "Download .msi",
        secondaryLabel: "Download .exe",
        primaryMeta: "MSI installer",
        secondaryMeta: "NSIS installer",
        installTitle: "Install on Windows",
        installBody: "Run the MSI for a managed install, or use the EXE when you want the standard NSIS installer flow.",
      },
      linux: {
        label: "Linux",
        architecture: "x64 · AppImage or Debian",
        primaryLabel: "Download AppImage",
        secondaryLabel: "Download .deb",
        primaryMeta: "Portable AppImage",
        secondaryMeta: "Debian / Ubuntu package",
        installTitle: "Install on Linux",
        installBody: "Make the AppImage executable before launching, or install the DEB on Debian-based distributions.",
      },
    },
  },
  docs: {
    eyebrow: "DOCUMENTATION",
    title: "A small guide for a local-first console.",
    description:
      "neo-localstack-desktop talks to an AWS-compatible emulator through its endpoint URL. It does not provision cloud infrastructure or require AWS credentials.",
    requirementsTitle: "What you need",
    requirements: [
      "A desktop running macOS, Windows, or Linux",
      "An AWS-compatible local emulator",
      "The emulator endpoint URL, such as http://localhost:4566",
    ],
    connectionTitle: "Connect by endpoint",
    connectionDescription:
      "Open the connection screen, give the profile a useful name, and enter the endpoint exposed by your emulator. You can keep more than one local stack and switch between them.",
    endpointLabel: "Example endpoint",
    emulatorTitle: "Supported emulator families",
    emulatorDescription:
      "The client is designed around the common AWS API surface shared by local emulators. Capability differences are handled per operation, so an unavailable feature is shown clearly instead of being assumed.",
    servicesTitle: "Service scope",
    servicesDescription:
      "DynamoDB is the core surface today. Additional service screens are being expanded around the local development workflow.",
    services: ["DynamoDB", "SQS", "SNS", "S3", "RDS", "Lambda", "API Gateway", "Cognito", "EventBridge", "and more"],
    statusTitle: "Desktop first, browser later",
    statusDescription:
      "The public website is a product and download site. The console itself runs as a Tauri desktop application; a browser console is not part of this release.",
  },
  support: {
    eyebrow: "SUPPORT",
    title: "Bring a reproducible local case.",
    description:
      "The fastest way to improve the client is to share the emulator, endpoint shape, operation, and a small reproduction.",
    issueTitle: "Open an issue",
    issueDescription:
      "Report a bug or request a feature in GitHub Issues. Please include the emulator and version so the behavior can be reproduced.",
    issueCta: "Go to GitHub Issues",
    readmeTitle: "Read the repository guide",
    readmeDescription:
      "The README contains development commands, emulator lifecycle notes, and the current test matrix.",
    readmeCta: "Read README",
    reportTitle: "Useful report details",
    reportItems: ["OS and app version", "Emulator name and version", "Endpoint URL with secrets removed", "Steps and expected versus actual behavior"],
  },
  privacy: {
    eyebrow: "PRIVACY",
    title: "No account. No tracking layer.",
    description:
      "The public site is a static product and download site. The desktop app keeps connection profiles on your machine for you to manage.",
    sections: [
      {
        title: "Information we collect",
        body: "This site does not collect personal information. It has no account system, billing, contact form, advertising SDK, or analytics SDK.",
      },
      {
        title: "Connection profiles",
        body: "Endpoint URLs and connection profiles are managed by the desktop application on your device. The public site does not receive or store them.",
      },
      {
        title: "External links",
        body: "Download and support links lead to GitHub. GitHub's own privacy policy and terms apply when you use that service.",
      },
      {
        title: "Open source",
        body: "The project is distributed under the MIT License. AWS, LocalStack, DynamoDB, and other names belong to their respective owners.",
      },
    ],
  },
  footer: {
    openSource: "Open source desktop tooling for local AWS-compatible development.",
    links: "Explore",
    unofficial: "This project is not affiliated with AWS or endorsed by any emulator vendor.",
    license: "Released under the MIT License.",
  },
};

const JA: SiteCopy = {
  language: "ja",
  tagline: "ローカルAWSを、もっと見やすく。",
  nav: {
    features: "機能",
    download: "ダウンロード",
    docs: "ドキュメント",
    support: "サポート",
    github: "GitHub",
    language: "English",
    languageCurrent: "日本語",
    languageAriaLabel: "現在の言語: 日本語。英語に切り替えます。",
    primary: "メインナビゲーション",
    menu: "メニューを開く",
    close: "メニューを閉じる",
  },
  home: {
    eyebrow: "ローカルAWS向けデスクトップコンソール",
    title: "ローカルAWSを、もっと見やすく。",
    description:
      "AWS互換エミュレータを、クラウドのノイズなしで確認するためのデスクトップクライアント。ローカルリソースを、見つけやすく、検索しやすく、AWSに近いリズムで扱えます。",
    primaryCta: "デスクトップアプリを入手",
    secondaryCta: "GitHubで見る",
    previewLabel: "ローカルの接続状態",
    previewDescription: "クラウドのノイズなしで、ローカルの状態をひとつの画面に。",
    previewConnection: "localstack-dev",
    previewEndpoint: "http://localhost:4566",
    previewConnected: "接続中",
    previewTable: "DynamoDBテーブル",
    previewRows: "3リソース",
    previewSearchLabel: "テーブルを検索",
    previewServices: "サービス",
    supportedEyebrow: "使い慣れたエミュレータに接続",
    supportedTitle: "いま動かしているローカルスタックを、ひとつの画面に。",
    supportedDescription: "エンドポイントURLで接続。AWSアカウント、プロキシ、プロジェクト移行は必要ありません。",
    emulators: ["LocalStack", "floci", "ministack", "kumo", "DynamoDB Local"],
    featureEyebrow: "必要な情報に集中",
    featureTitle: "タブを減らして、ローカルの状態を見やすく。",
    featureDescription: "接続プロファイルからリソースの詳細まで、ローカル環境に必要な情報を画面の中にまとめます。",
    features: [
      { eyebrow: "01 / 接続", title: "ローカルスタックをプロファイルで管理。", body: "複数のエンドポイントをひとつの場所に保存し、入力し直さずに切り替えられます。" },
      { eyebrow: "02 / リソース", title: "必要なリソースをすぐに確認。", body: "テーブル、バケット、キュー、トピックなどを、ローカル開発向けのサービス画面で操作できます。" },
      { eyebrow: "03 / 見通し", title: "AWSコンソールのリズムをローカルへ。", body: "慣れたナビゲーションと正確なリソース表示で、リクエスト先は常にローカルに保ちます。" },
      { eyebrow: "04 / 配布", title: "手元のOSに合わせて入手。", body: "macOS Universal、Windows x64、Linux x64向けの最新版をGitHub Releaseから取得できます。" },
    ],
    stepsEyebrow: "ローカルのループを3ステップで",
    stepsTitle: "エミュレータを起動するところから始める。",
    steps: [
      { number: "01", title: "エミュレータを起動", body: "LocalStack、floci、ministack、kumo、DynamoDB Localなどを起動します。" },
      { number: "02", title: "アプリを開く", body: "接続プロファイルを作成し、エミュレータが公開するエンドポイントURLを入力します。" },
      { number: "03", title: "状態を確認", body: "ローカル開発のフィードバックループに集中できる、小さなコンソールでリソースを確認します。" },
    ],
    finalEyebrow: "ローカルを主役にする",
    finalTitle: "エミュレータはもう動いている。見やすい窓を用意しよう。",
    finalDescription: "無料・オープンソース・デスクトップファースト。最新版を入手するか、コードを確認してください。",
    finalCta: "ダウンロードを選ぶ",
  },
  download: {
    eyebrow: "デスクトップアプリを入手",
    title: "ローカルスタックに合わせた、シンプルなインストール。",
    description: "OSに合うファイルを選択してください。以下のリンクは常に最新のGitHub Releaseを指します。",
    recommended: "この端末におすすめ",
    allPlatforms: "すべてのデスクトップOS",
    latest: "最新版をダウンロード",
    checksum: "ダウンロードを検証",
    checksumDescription: "各Releaseに公開されるSHA-256一覧とファイルのハッシュを比較できます。",
    unsigned: "初回バンドルは未署名です",
    unsignedDescription: "OSがセキュリティ警告を表示する場合があります。インストーラーを開く前にソースとchecksumを確認してください。",
    githubRelease: "GitHub Releaseの全ファイルを見る",
    platforms: {
      macos: { label: "macOS", architecture: "Universal · Apple Silicon + Intel", primaryLabel: ".dmgをダウンロード", secondaryLabel: "", primaryMeta: "Universalインストーラー", secondaryMeta: "", installTitle: "macOSにインストール", installBody: "DMGを開いてアプリケーションへドラッグします。macOSが確認を求めた場合はシステム設定から許可してください。" },
      windows: { label: "Windows", architecture: "x64 · Windows 10以降", primaryLabel: ".msiをダウンロード", secondaryLabel: ".exeをダウンロード", primaryMeta: "MSIインストーラー", secondaryMeta: "NSISインストーラー", installTitle: "Windowsにインストール", installBody: "管理しやすいインストールにはMSI、標準的なNSISの流れにはEXEを使ってください。" },
      linux: { label: "Linux", architecture: "x64 · AppImageまたはDebian", primaryLabel: "AppImageをダウンロード", secondaryLabel: ".debをダウンロード", primaryMeta: "ポータブルAppImage", secondaryMeta: "Debian / Ubuntuパッケージ", installTitle: "Linuxにインストール", installBody: "AppImageは実行権限を付けて起動するか、Debian系ではDEBをインストールしてください。" },
    },
  },
  docs: {
    eyebrow: "ドキュメント",
    title: "ローカルファーストなコンソールの使い方。",
    description: "neo-localstack-desktopはエンドポイントURLを通じてAWS互換エミュレータに接続します。クラウドインフラを作成せず、AWS認証情報も必要ありません。",
    requirementsTitle: "必要なもの",
    requirements: ["macOS、Windows、Linuxのデスクトップ", "AWS互換のローカルエミュレータ", "http://localhost:4566 のようなエンドポイントURL"],
    connectionTitle: "エンドポイントで接続",
    connectionDescription: "接続画面でプロファイル名とエミュレータのエンドポイントを入力します。複数のローカルスタックを保存し、切り替えて使えます。",
    endpointLabel: "エンドポイント例",
    emulatorTitle: "対応エミュレータ",
    emulatorDescription: "ローカルエミュレータに共通するAWS APIサーフェスを中心に設計しています。差分は操作単位で扱い、未対応機能を明示します。",
    servicesTitle: "対応サービス",
    servicesDescription: "現在の中心はDynamoDBです。ローカル開発の流れに合わせてサービス画面を拡張しています。",
    services: ["DynamoDB", "SQS", "SNS", "S3", "RDS", "Lambda", "API Gateway", "Cognito", "EventBridge", "など"],
    statusTitle: "まずはデスクトップから",
    statusDescription: "公開サイトはプロダクト・配布サイトです。コンソール本体はTauriデスクトップアプリとして動作し、ブラウザ版コンソールは今回のリリース対象ではありません。",
  },
  support: {
    eyebrow: "サポート",
    title: "再現できるローカルの事例を共有してください。",
    description: "エミュレータ、エンドポイントの形、操作、最小の再現手順を共有すると、改善につながりやすくなります。",
    issueTitle: "Issueを作成",
    issueDescription: "GitHub Issuesでバグ報告や機能要望を送れます。再現できるようエミュレータ名とバージョンを添えてください。",
    issueCta: "GitHub Issuesへ",
    readmeTitle: "リポジトリガイドを読む",
    readmeDescription: "READMEに開発コマンド、エミュレータの起動方法、現在のテストマトリクスをまとめています。",
    readmeCta: "READMEを読む",
    reportTitle: "あると助かる情報",
    reportItems: ["OSとアプリバージョン", "エミュレータ名とバージョン", "秘密情報を除いたエンドポイントURL", "期待した動作と実際の動作、再現手順"],
  },
  privacy: {
    eyebrow: "プライバシー",
    title: "アカウントなし。追跡レイヤーなし。",
    description: "公開サイトは静的なプロダクト・配布サイトです。デスクトップアプリの接続プロファイルはユーザーの端末で管理します。",
    sections: [
      { title: "収集する情報", body: "このサイトは個人情報を収集しません。アカウント、課金、問い合わせフォーム、広告SDK、分析SDKはありません。" },
      { title: "接続プロファイル", body: "エンドポイントURLと接続プロファイルは端末上のデスクトップアプリで管理します。公開サイトが受け取ったり保存したりすることはありません。" },
      { title: "外部リンク", body: "ダウンロードとサポートのリンクはGitHubへ移動します。サービス利用時はGitHubのプライバシーポリシーと規約が適用されます。" },
      { title: "オープンソース", body: "本プロジェクトはMIT Licenseで配布します。AWS、LocalStack、DynamoDBなどの名称は各権利者に帰属します。" },
    ],
  },
  footer: {
    openSource: "ローカルAWS互換開発のためのオープンソースデスクトップツール。",
    links: "リンク",
    unofficial: "AWSまたは各エミュレータ提供者と提携・承認された製品ではありません。",
    license: "MIT Licenseで公開しています。",
  },
};

const COPY: Record<SiteLanguage, SiteCopy> = { en: EN, ja: JA };

export function getCopy(language: SiteLanguage): SiteCopy {
  return COPY[language];
}
