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
