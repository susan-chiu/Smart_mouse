/* 聰明鼠廣告（AdMob，iOS App 專用）。build-www.mjs 只把這個檔案放進 App，網頁版不會載入。
   ・獎勵式影片：任務頁「看短片拿橡實」，每天次數上限寫在 index.html 的 AD_MAX
   ・橫幅：畫面最底部；防詐演練、保管演練、開對話框時一律隱藏
   ・只要求非個人化廣告（npa），所以不需要 iPhone 的追蹤授權視窗

   換成正式廣告：把 LIVE 兩個 ID 填好，並把 ios/App/App/Info.plist 的
   GADApplicationIdentifier 換成正式 App ID。沒填的會自動用 Google 官方測試 ID（顯示 Test Ad）。 */
(function () {
  'use strict';
  var C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform() || C.getPlatform() !== 'ios') return;
  var A = C.Plugins && C.Plugins.AdMob;
  if (!A) return;

  var LIVE = {
    rewarded: '',   // 例：ca-app-pub-9380365042342904/xxxxxxxxxx
    banner: ''
  };
  var TEST = { rewarded: 'ca-app-pub-3940256099942544/1712485313', banner: 'ca-app-pub-3940256099942544/2435281174' };
  var unit = function (k) { return { adId: LIVE[k] || TEST[k], isTesting: !LIVE[k], npa: true }; };
  var RETRY_MS = 60000;

  var ready = null;
  function init() {
    // 最高只播「普遍級」廣告
    ready = ready || A.initialize({ maxAdContentRating: 'General' }).catch(function (e) { ready = null; throw e; });
    return ready;
  }

  /* ---------- 獎勵式影片：回傳 'reward'＝看完、'closed'＝中途關掉、'none'＝現在沒有廣告 ---------- */
  var busy = false;
  async function rewarded() {
    if (busy) return 'closed';
    busy = true;
    var got = false, shown = false, subs = [], finish;
    var done = new Promise(function (r) { finish = r; });
    var on = async function (ev, fn) { subs.push(await A.addListener(ev, fn)); };
    try {
      await init();
      await on('onRewardedVideoAdReward', function () { got = true; });
      await on('onRewardedVideoAdShowed', function () { shown = true; });
      await on('onRewardedVideoAdDismissed', function () { finish(); });
      await on('onRewardedVideoAdFailedToShow', function () { finish(); });
      await A.prepareRewardVideoAd(unit('rewarded'));
      A.showRewardVideoAd().then(function () { got = true; }, function () { finish(); });
      await done;
      return got ? 'reward' : shown ? 'closed' : 'none';
    } catch (e) {
      return 'none';
    } finally {
      busy = false;
      subs.forEach(function (s) { try { s.remove(); } catch (e) {} });
    }
  }

  /* ---------- 橫幅 ---------- */
  var want = false, state = 'off', retryAt = 0;   // state：off（沒有）→ loading → on（已載入）
  function inset(h) {
    document.documentElement.style.setProperty('--adh', h + 'px');
    document.body.classList.toggle('has-ad', h > 0);
  }
  async function sync() {
    try {
      if (state === 'on') { await (want ? A.resumeBanner() : A.hideBanner()); return; }
      if (!want || state === 'loading' || Date.now() < retryAt) return;
      state = 'loading';
      await init();
      await A.showBanner(Object.assign(unit('banner'), { adSize: 'ADAPTIVE_BANNER', position: 'BOTTOM_CENTER', margin: 0 }));
    } catch (e) { failed(); }
  }
  function failed() {
    state = 'off'; retryAt = Date.now() + RETRY_MS; inset(0);
    setTimeout(sync, RETRY_MS + 50);
  }
  A.addListener('bannerAdSizeChanged', function (s) { inset(want && s && s.height > 0 ? s.height : 0); });
  A.addListener('bannerAdLoaded', function () { state = 'on'; sync(); });   // 載入期間可能已換到不該顯示的頁面
  A.addListener('bannerAdFailedToLoad', failed);

  window.SmartAds = {
    rewarded: rewarded,
    banner: function (show) { if (show === want) return; want = show; sync(); }
  };
})();
