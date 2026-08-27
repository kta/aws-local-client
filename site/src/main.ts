import {
  DOWNLOADS,
  detectPlatform,
  downloadUrl,
  initialLanguage,
  routeFromPath,
  type DownloadPlatform,
  type SiteLanguage,
  type SiteRoute,
} from "./downloads";
import { getCopy, type PlatformCopy, type SiteCopy } from "./content";
import logoUrl from "./assets/logo.svg";

const LOGO_URL = logoUrl;
const LANGUAGE_STORAGE_KEY = "neo-localstack-site-language";
const GITHUB_URL = "https://github.com/kta/aws-local-client";
const ISSUES_URL = GITHUB_URL + "/issues";
const REPOSITORY_README_URL = GITHUB_URL + "#readme";

const PLATFORM_ORDER: DownloadPlatform[] = ["macos", "windows", "linux"];

function link(
  href: string,
  label: string,
  className: string,
  external = false,
): string {
  const target = external ? ' target="_blank" rel="noreferrer"' : "";
  const route = !external && href.startsWith("/") ? ' data-route="' + href + '"' : "";
  return '<a class="' + className + '"' + route + ' href="' + href + '"' + target + ">" + label + "</a>";
}

function routeLink(current: SiteRoute, route: SiteRoute, label: string): string {
  const href = route === "home" ? "/" : "/" + route;
  const active = current === route ? ' aria-current="page"' : "";
  return '<a class="site-nav__link" data-route="' + href + '" href="' + href + '"' + active + ">" + label + "</a>";
}

function icon(name: "arrow" | "external" | "terminal" | "layers" | "search" | "spark"): string {
  const paths: Record<typeof name, string> = {
    arrow: '<path d="M5 12h13M13 6l6 6-6 6"/>',
    external: '<path d="M14 5h5v5M19 5l-9 9"/><path d="M18 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    terminal: '<path d="m5 7 5 5-5 5M12 17h7"/>',
    layers: '<path d="m12 3 8 4.5-8 4.5-8-4.5L12 3Z"/><path d="m4 12.5 8 4.5 8-4.5"/><path d="m4 17 8 4 8-4"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/>',
    spark: '<path d="m12 3 1.7 6.3L20 11l-6.3 1.7L12 19l-1.7-6.3L4 11l6.3-1.7L12 3Z"/>',
  };
  return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + paths[name] + "</svg>";
}

function renderHeader(copy: SiteCopy, current: SiteRoute): string {
  return [
    '<header class="site-header">',
    '<div class="container site-header__inner">',
    '<a class="brand" data-route="/" href="/" aria-label="neo-localstack desktop">',
    '<img class="brand__mark" src="' + LOGO_URL + '" alt="" width="34" height="34">',
    '<span class="brand__wordmark">neo-localstack<small>desktop</small></span>',
    '<span class="brand__tagline">' + copy.tagline + "</span>",
    "</a>",
    '<button class="menu-toggle" type="button" data-menu-toggle aria-expanded="false" aria-controls="site-navigation" aria-label="' + copy.nav.menu + '">',
    '<span class="sr-only">' + copy.nav.menu + "</span>",
    '<span class="menu-toggle__bars" aria-hidden="true"><i></i><i></i></span>',
    "</button>",
    '<nav class="site-nav" id="site-navigation" data-mobile-nav aria-label="' + copy.nav.primary + '">',
    '<div class="site-nav__links">',
    routeLink(current, "home", copy.nav.features),
    routeLink(current, "download", copy.nav.download),
    routeLink(current, "docs", copy.nav.docs),
    routeLink(current, "support", copy.nav.support),
    "</div>",
    link(GITHUB_URL, copy.nav.github + " " + icon("external"), "site-nav__github", true),
    '<button class="language-toggle" type="button" data-language aria-label="' + copy.nav.languageAriaLabel + '">',
    '<span class="language-toggle__dot" aria-hidden="true"></span>',
    '<span class="language-toggle__current">' + copy.nav.languageCurrent + "</span>",
    '<span aria-hidden="true">→</span><span>' + copy.nav.language + "</span>",
    "</button>",
    "</nav>",
    "</div>",
    "</header>",
  ].join("");
}

function renderProductPreview(copy: SiteCopy): string {
  const tableRows = ["orders-dev", "users-local", "feature-flags"];
  return [
    '<div class="product-window" data-testid="product-preview" aria-label="' + copy.home.previewLabel + '">',
    '<div class="product-window__topbar">',
    '<div class="window-dots"><i></i><i></i><i></i></div>',
    '<span class="product-window__title">neo-localstack <b>desktop</b></span>',
    '<span class="product-window__status"><i></i>' + copy.home.previewConnected + "</span>",
    "</div>",
    '<div class="product-window__body">',
    '<aside class="product-sidebar">',
    '<div class="product-sidebar__brand"><span class="mini-mark">' + icon("layers") + '</span><span>' + copy.home.previewServices + "</span></div>",
    '<div class="product-sidebar__connection"><span class="connection-pulse"></span><div><b>' + copy.home.previewConnection + '</b><small>' + copy.home.previewEndpoint + "</small></div></div>",
    '<div class="product-sidebar__label">SERVICES</div>',
    '<div class="product-sidebar__item is-active"><span class="service-glyph">D</span>DynamoDB</div>',
    '<div class="product-sidebar__item"><span class="service-glyph">S</span>S3</div>',
    '<div class="product-sidebar__item"><span class="service-glyph">Q</span>SQS</div>',
    '<div class="product-sidebar__item"><span class="service-glyph">λ</span>Lambda</div>',
    "</aside>",
    '<div class="product-main">',
    '<div class="product-main__crumb">DynamoDB <span>/</span> Tables</div>',
    '<div class="product-main__heading"><div><h3>' + copy.home.previewTable + '</h3><p>' + copy.home.previewRows + '</p></div><button type="button" aria-label="' + copy.home.previewSearchLabel + '">' + icon("search") + "</button></div>",
    '<div class="product-table">',
    '<div class="product-table__head"><span>Name</span><span>Key schema</span><span>Items</span></div>',
    tableRows.map((name, index) => '<div class="product-table__row"><span><i class="table-dot"></i>' + name + '</span><span class="mono">' + (index === 1 ? "pk · sk" : "pk") + '</span><span class="mono">' + (index === 0 ? "128" : index === 1 ? "42" : "16") + "</span></div>").join(""),
    "</div>",
    '<div class="product-main__footer"><span><i class="live-dot"></i>' + copy.home.previewConnected + '</span><span class="mono">' + copy.home.previewEndpoint + "</span></div>",
    "</div>",
    "</div>",
    "</div>",
    '<p class="product-window__caption">' + copy.home.previewDescription + "</p>",
    '<div class="product-window__glow" aria-hidden="true"></div>',
    "</div>",
  ].join("");
}

function renderHome(copy: SiteCopy): string {
  return [
    '<main class="page page--home">',
    '<section class="hero"><div class="container hero__grid">',
    '<div class="hero__copy">',
    '<p class="eyebrow eyebrow--light">' + copy.home.eyebrow + "</p>",
    '<h1>' + copy.home.title + "</h1>",
    '<p class="hero__lead">' + copy.home.description + "</p>",
    '<div class="hero__actions">',
    link("/download", copy.home.primaryCta + " " + icon("arrow"), "button button--primary"),
    link(GITHUB_URL, copy.home.secondaryCta + " " + icon("external"), "button button--ghost", true),
    "</div>",
    '<div class="hero__meta"><span><i class="meta-check">✓</i> Free &amp; open source</span><span><i class="meta-check">✓</i> Desktop-first</span></div>',
    "</div>",
    '<div class="hero__visual">' + renderProductPreview(copy) + "</div>",
    "</div></section>",
    '<section class="supported section"><div class="container">',
    '<div class="section-heading section-heading--split"><div><p class="eyebrow">' + copy.home.supportedEyebrow + "</p><h2>" + copy.home.supportedTitle + '</h2></div><p>' + copy.home.supportedDescription + "</p></div>",
    '<div class="emulator-strip">' + copy.home.emulators.map((emulator, index) => '<span class="emulator-chip"><i class="emulator-chip__icon">' + (index === 0 ? "◈" : index === 4 ? "D" : "·") + "</i>" + emulator + "</span>").join("") + "</div>",
    "</div></section>",
    '<section class="features section section--tint"><div class="container">',
    '<div class="section-heading"><p class="eyebrow">' + copy.home.featureEyebrow + "</p><h2>" + copy.home.featureTitle + '</h2><p>' + copy.home.featureDescription + "</p></div>",
    '<div class="feature-grid">' + copy.home.features.map((feature, index) => '<article class="feature-card"><div class="feature-card__top"><span class="feature-card__icon">' + [icon("layers"), icon("search"), icon("terminal"), icon("spark")][index] + '</span><span class="feature-card__number">' + feature.eyebrow + '</span></div><h3>' + feature.title + '</h3><p>' + feature.body + "</p></article>").join("") + "</div>",
    "</div></section>",
    '<section class="steps section"><div class="container steps__layout">',
    '<div class="section-heading"><p class="eyebrow">' + copy.home.stepsEyebrow + "</p><h2>" + copy.home.stepsTitle + "</h2></div>",
    '<div class="steps-list">' + copy.home.steps.map((step) => '<article class="step"><span class="step__number">' + step.number + '</span><div><h3>' + step.title + '</h3><p>' + step.body + "</p></div></article>").join("") + "</div>",
    "</div></section>",
    '<section class="final-cta"><div class="container final-cta__inner"><div><p class="eyebrow eyebrow--light">' + copy.home.finalEyebrow + "</p><h2>" + copy.home.finalTitle + "</h2><p>" + copy.home.finalDescription + "</p></div>" + link("/download", copy.home.finalCta + " " + icon("arrow"), "button button--light") + "</div></section>",
    "</main>",
  ].join("");
}

function renderPlatformCard(copy: SiteCopy, platform: DownloadPlatform, recommended: boolean): string {
  const data: PlatformCopy = copy.download.platforms[platform];
  const primary = downloadUrl(platform);
  const secondary = DOWNLOADS[platform].secondary ? link(downloadUrl(platform, "secondary"), data.secondaryLabel + " " + icon("arrow"), "download-card__secondary") : "";
  return [
    '<article class="download-card' + (recommended ? " is-recommended" : "") + '">',
    recommended ? '<span class="download-card__recommended">' + copy.download.recommended + "</span>" : "",
    '<div class="download-card__header"><span class="platform-icon platform-icon--' + platform + '">' + (platform === "macos" ? "⌘" : platform === "windows" ? "⊞" : "◌") + '</span><div><h2>' + data.label + '</h2><p>' + data.architecture + "</p></div></div>",
    '<div class="download-card__actions">',
    link(primary, data.primaryLabel + " " + icon("arrow"), "button button--dark", false),
    secondary,
    "</div>",
    '<div class="download-card__install"><b>' + data.installTitle + "</b><p>" + data.installBody + "</p></div>",
    '<div class="download-card__files"><span>' + data.primaryMeta + '</span>' + (data.secondaryMeta ? "<span>" + data.secondaryMeta + "</span>" : "") + "</div>",
    "</article>",
  ].join("");
}

function renderDownload(copy: SiteCopy, detected: DownloadPlatform | "unknown"): string {
  const platforms = detected === "unknown" ? PLATFORM_ORDER : [detected, ...PLATFORM_ORDER.filter((platform) => platform !== detected)];
  return [
    '<main class="page page--subpage page--download"><section class="subpage-hero"><div class="container subpage-hero__inner"><p class="eyebrow">' + copy.download.eyebrow + '</p><h1>' + copy.download.title + '</h1><p>' + copy.download.description + "</p></div></section>",
    '<section class="section download-section"><div class="container">',
    '<div class="download-grid">' + platforms.map((platform, index) => renderPlatformCard(copy, platform, index === 0 && detected !== "unknown")).join("") + "</div>",
    '<div class="download-notes"><div class="download-note"><span class="download-note__icon">' + icon("search") + '</span><div><h3>' + copy.download.checksum + '</h3><p>' + copy.download.checksumDescription + '</p>' + link("https://github.com/kta/aws-local-client/releases/latest/download/SHA256SUMS.txt", "SHA256SUMS.txt " + icon("arrow"), "text-link", true) + "</div></div>",
    '<div class="download-note download-note--warning"><span class="download-note__icon">!</span><div><h3>' + copy.download.unsigned + '</h3><p>' + copy.download.unsignedDescription + "</p></div></div></div>",
    '<div class="download-release-link">' + link("https://github.com/kta/aws-local-client/releases/latest", copy.download.githubRelease + " " + icon("external"), "text-link", true) + "</div>",
    "</div></section></main>",
  ].join("");
}

function renderDocs(copy: SiteCopy): string {
  return [
    '<main class="page page--subpage"><section class="subpage-hero"><div class="container subpage-hero__inner"><p class="eyebrow">' + copy.docs.eyebrow + '</p><h1>' + copy.docs.title + '</h1><p>' + copy.docs.description + "</p></div></section>",
    '<section class="section docs-section"><div class="container docs-layout">',
    '<article class="docs-card docs-card--requirements"><p class="eyebrow">' + copy.docs.requirementsTitle + '</p><h2>' + copy.docs.connectionTitle + '</h2><p>' + copy.docs.connectionDescription + '</p><div class="endpoint-box"><span>' + copy.docs.endpointLabel + '</span><code>http://localhost:4566</code><i>' + icon("terminal") + "</i></div><ul>" + copy.docs.requirements.map((item) => "<li><span>✓</span>" + item + "</li>").join("") + "</ul></article>",
    '<div class="docs-stack"><article class="info-panel"><span class="info-panel__icon">' + icon("layers") + '</span><div><h2>' + copy.docs.emulatorTitle + '</h2><p>' + copy.docs.emulatorDescription + "</p></div></article>",
    '<article class="info-panel"><span class="info-panel__icon">' + icon("spark") + '</span><div><h2>' + copy.docs.servicesTitle + '</h2><p>' + copy.docs.servicesDescription + '</p><div class="service-list">' + copy.docs.services.map((service) => "<span>" + service + "</span>").join("") + "</div></div></article>",
    '<article class="info-panel info-panel--muted"><span class="info-panel__icon">' + icon("terminal") + '</span><div><h2>' + copy.docs.statusTitle + '</h2><p>' + copy.docs.statusDescription + "</p></div></article></div>",
    "</div></section></main>",
  ].join("");
}

function renderSupport(copy: SiteCopy): string {
  return [
    '<main class="page page--subpage"><section class="subpage-hero"><div class="container subpage-hero__inner"><p class="eyebrow">' + copy.support.eyebrow + '</p><h1>' + copy.support.title + '</h1><p>' + copy.support.description + "</p></div></section>",
    '<section class="section support-section"><div class="container"><div class="support-grid">',
    '<article class="support-card"><span class="support-card__icon">' + icon("terminal") + '</span><h2>' + copy.support.issueTitle + '</h2><p>' + copy.support.issueDescription + '</p>' + link(ISSUES_URL, copy.support.issueCta + " " + icon("external"), "button button--dark", true) + "</article>",
    '<article class="support-card"><span class="support-card__icon">' + icon("layers") + '</span><h2>' + copy.support.readmeTitle + '</h2><p>' + copy.support.readmeDescription + '</p>' + link(REPOSITORY_README_URL, copy.support.readmeCta + " " + icon("external"), "button button--outline", true) + "</article>",
    "</div><div class=\"report-card\"><div><p class=\"eyebrow\">" + copy.support.reportTitle + "</p></div><ul>" + copy.support.reportItems.map((item) => "<li><span>+</span>" + item + "</li>").join("") + "</ul></div></div></section></main>",
  ].join("");
}

function renderPrivacy(copy: SiteCopy): string {
  return [
    '<main class="page page--subpage"><section class="subpage-hero"><div class="container subpage-hero__inner"><p class="eyebrow">' + copy.privacy.eyebrow + '</p><h1>' + copy.privacy.title + '</h1><p>' + copy.privacy.description + "</p></div></section>",
    '<section class="section legal-section"><div class="container legal-layout"><div class="legal-index"><span>01</span><span>NO DATA LAYER</span></div><div class="legal-content">' + copy.privacy.sections.map((section, index) => '<article class="legal-block"><span class="legal-block__number">0' + (index + 1) + '</span><div><h2>' + section.title + '</h2><p>' + section.body + "</p></div></article>").join("") + "</div></div></section></main>",
  ].join("");
}

function renderFooter(copy: SiteCopy): string {
  return [
    '<footer class="site-footer"><div class="container site-footer__grid">',
    '<div class="site-footer__brand"><a class="brand brand--footer" data-route="/" href="/"><img class="brand__mark" src="' + LOGO_URL + '" alt="" width="30" height="30"><span class="brand__wordmark">neo-localstack<small>desktop</small></span></a><p>' + copy.footer.openSource + "</p></div>",
    '<div class="site-footer__links"><span class="footer-label">' + copy.footer.links + '</span><a data-route="/download" href="/download">' + copy.nav.download + '</a><a data-route="/docs" href="/docs">' + copy.nav.docs + '</a><a data-route="/support" href="/support">' + copy.nav.support + '</a><a data-route="/privacy" href="/privacy">' + (copy.language === "ja" ? "プライバシー" : "Privacy") + "</a></div>",
    '<div class="site-footer__links"><span class="footer-label">' + copy.nav.github + '</span>' + link(GITHUB_URL, "GitHub " + icon("external"), "", true) + '<a href="https://github.com/kta/aws-local-client/blob/main/LICENSE" target="_blank" rel="noreferrer">MIT License ' + icon("external") + "</a></div>",
    "</div><div class=\"container site-footer__bottom\"><span>" + copy.footer.unofficial + '</span><span>' + copy.footer.license + "</span></div></footer>",
  ].join("");
}

function renderPage(copy: SiteCopy, route: SiteRoute, detected: DownloadPlatform | "unknown"): string {
  if (route === "download") return renderDownload(copy, detected);
  if (route === "docs") return renderDocs(copy);
  if (route === "support") return renderSupport(copy);
  if (route === "privacy") return renderPrivacy(copy);
  return renderHome(copy);
}

export function renderMarkup(
  language: SiteLanguage,
  route: SiteRoute,
  detected: DownloadPlatform | "unknown",
): string {
  const copy = getCopy(language);
  return '<div class="site-shell">' + renderHeader(copy, route) + renderPage(copy, route, detected) + renderFooter(copy) + "</div>";
}

function readSavedLanguage(): string | null {
  try {
    return window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
  } catch {
    return null;
  }
}

function saveLanguage(language: SiteLanguage): void {
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    // Private browsing can deny localStorage; the current render still works.
  }
}

export function startSite(): void {
  const root = document.querySelector<HTMLElement>("#site-root");
  if (!root) return;

  let language = initialLanguage(readSavedLanguage(), navigator.language);
  let route = routeFromPath(window.location.pathname);
  const detected = detectPlatform(navigator.userAgent);

  const updateMenu = (open: boolean): void => {
    const navigation = root.querySelector<HTMLElement>("[data-mobile-nav]");
    const menuToggle = root.querySelector<HTMLButtonElement>("[data-menu-toggle]");
    const label = open ? getCopy(language).nav.close : getCopy(language).nav.menu;
    navigation?.classList.toggle("is-open", open);
    menuToggle?.setAttribute("aria-expanded", String(open));
    menuToggle?.setAttribute("aria-label", label);
    const menuLabel = menuToggle?.querySelector<HTMLElement>(".sr-only");
    if (menuLabel) menuLabel.textContent = label;
  };

  const render = (): void => {
    root.innerHTML = renderMarkup(language, route, detected);
    document.documentElement.lang = language;
    updateMenu(false);
  };

  const navigate = (href: string): void => {
    window.history.pushState({}, "", href);
    route = routeFromPath(window.location.pathname);
    render();
    window.scrollTo?.({ top: 0, behavior: "smooth" });
  };

  root.addEventListener("click", (event) => {
    const target = event.target as HTMLElement;
    const routeTarget = target.closest<HTMLAnchorElement>("[data-route]");
    if (routeTarget) {
      event.preventDefault();
      navigate(routeTarget.dataset.route ?? "/");
      return;
    }
    const languageTarget = target.closest<HTMLButtonElement>("[data-language]");
    if (languageTarget) {
      language = language === "en" ? "ja" : "en";
      saveLanguage(language);
      render();
      return;
    }
    const menuTarget = target.closest<HTMLButtonElement>("[data-menu-toggle]");
    if (menuTarget) {
      const navigation = root.querySelector<HTMLElement>("[data-mobile-nav]");
      updateMenu(navigation ? !navigation.classList.contains("is-open") : false);
    }
  });

  window.addEventListener("popstate", () => {
    route = routeFromPath(window.location.pathname);
    render();
  });

  render();
}

if (typeof document !== "undefined") {
  startSite();
}
