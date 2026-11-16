.PHONY: dmg dmg-universal install-app \
	update-all update-npm update-cargo update-toolchain check e2e-run

APP_NAME := neo-localstack-desktop

# E2E 用エミュレータ(localstack|floci|ministack|kumo|ministack-pip)と公開ポート
E2E_EMULATOR ?= ministack
E2E_PORT ?= 4566

# macOS 用 dmg をビルドする(成果物: src-tauri/target/release/bundle/dmg/)
dmg:
	npm ci
	npm run tauri build -- --bundles dmg
	@ls -1 src-tauri/target/release/bundle/dmg/*.dmg

# Intel + Apple Silicon 両対応(要: rustup target add x86_64-apple-darwin aarch64-apple-darwin)
dmg-universal:
	npm ci
	npm run tauri build -- --target universal-apple-darwin --bundles dmg
	@ls -1 src-tauri/target/universal-apple-darwin/release/bundle/dmg/*.dmg

# ビルド済みの .app を /Applications にコピーする(未署名のため quarantine 属性を外す)
install-app:
	rm -rf "/Applications/$(APP_NAME).app"
	cp -R "src-tauri/target/release/bundle/macos/$(APP_NAME).app" /Applications/
	xattr -dr com.apple.quarantine "/Applications/$(APP_NAME).app"

# ---------------------------------------------------------------------------
# 依存関係の一括アップデート(機械的に最新化 → 全チェック → E2E)
#   make update-all                # 全部(npm / cargo / toolchain → check → e2e)
#   make update-all E2E_EMULATOR=floci E2E_PORT=4567
#   make update-npm | update-cargo | update-toolchain   # 個別実行
# ---------------------------------------------------------------------------

# npm: メジャー含め package.json を最新化し、lockfile を再生成する
update-npm:
	npx --yes npm-check-updates --target latest -u
	npm install

# cargo: Cargo.toml の要件を最新化(cargo-edit があれば互換外も)し、Cargo.lock を更新する
update-cargo:
	@if cargo upgrade --version >/dev/null 2>&1; then \
		(cd src-tauri && cargo upgrade --incompatible); \
	else \
		echo "cargo-edit 未導入: Cargo.toml の要件は据え置き(cargo install cargo-edit で互換外も更新可)"; \
	fi
	cd src-tauri && cargo update

# Rust toolchain(stable)と npm 本体を最新にする
update-toolchain:
	rustup update stable
	npm install -g npm@latest

# AGENTS.md の全チェックブロック(typecheck / unit / site / e2e typecheck / Rust)
check:
	npx tsc --noEmit
	npx vitest run
	npm run site:check
	npm run e2e:typecheck
	cd src-tauri && cargo fmt --check && cargo clippy -- -D warnings && cargo test

# E2E: アプリをビルドしエミュレータを起動して実行し、成否に関わらず停止する
e2e-run:
	npm run e2e:build
	EMU_PORT=$(E2E_PORT) scripts/emulator.sh start $(E2E_EMULATOR)
	EMU_PORT=$(E2E_PORT) scripts/emulator.sh wait $(E2E_EMULATOR)
	E2E_ENDPOINT=http://localhost:$(E2E_PORT) npm run e2e; \
		status=$$?; EMU_PORT=$(E2E_PORT) scripts/emulator.sh stop $(E2E_EMULATOR); exit $$status

update-all: update-toolchain update-npm update-cargo check e2e-run
