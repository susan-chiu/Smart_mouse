# 聰明鼠 Smart Sats

比特幣新手教學 App：六關課程、防詐演練、保管演練、真實價格歷史回測。僅供教育用途，不提供交易或投資建議。

- 網頁版：https://susan-chiu.github.io/Smart_mouse/
- 隱私權政策：https://susan-chiu.github.io/Smart_mouse/privacy.html

價格資料：Bitstamp BTC/USD（公開資料集 ff137/bitstamp-btcusd-minute-data），每日更新。

## 價格資料更新

`.github/workflows/update-prices.yml` 每天 UTC 01:37 自動執行 `scripts/update_prices.py`，
更新 `index.html` 內建資料與 `data/prices.json`。App 啟動時會抓 `data/prices.json`，比內建的新就套用。

## iOS（Capacitor + Codemagic）

- `npm run ios:sync`：把網頁檔案複製到 `www/` 並同步到 `ios/` 專案
- `codemagic.yaml` 的 `ios-release` workflow：建置並上傳 TestFlight

## iOS 廣告（AdMob）

- 程式在 `app/ads.js`，只打包進 iOS App；網頁版與 Android 版沒有廣告。
- 獎勵式影片：任務頁「看短片拿橡實」，每次 +10、每天 3 次。橫幅：畫面底部，演練頁與對話框開啟時隱藏。
- **送審前**：把 `app/ads.js` 的 `LIVE` 兩個廣告單元 ID、`ios/App/App/Info.plist` 的 `GADApplicationIdentifier` 換成正式 ID。目前是 Google 測試 ID。
- App Store Connect「App 隱私權」要宣告：大概位置、廣告資料、產品互動；用途「第三方廣告」；不連結身分、不用於追蹤。
