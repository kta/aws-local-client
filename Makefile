.PHONY: dmg dmg-universal install-app

APP_NAME := neo-localstack-desktop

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
