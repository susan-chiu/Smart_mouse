#!/usr/bin/env python3
"""更新聰明鼠的 BTC/USD 價格資料。

用法：python3 scripts/update_prices.py <ff137 每日更新 CSV>

來源：ff137/bitstamp-btcusd-minute-data 的 data/updates/btcusd_bitstamp_1min_latest.csv
（Bitstamp 1 分鐘 K 線，2025-01-07 之後）。2025 年以前的資料沿用 index.html 內建的部分。

- 每日收盤（DAILY.c）：每個 UTC 日最後一分鐘的 close，從 2015-01-01 起每天一筆。
- 每月價格（DATA.prices）：每個月第一分鐘的 open。
- 同時改寫 index.html 內建的備份資料與 data/prices.json（App 啟動時抓這個檔）。
"""
import csv
import datetime as dt
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
HTML = ROOT / 'index.html'
JSON_OUT = ROOT / 'data' / 'prices.json'
D0 = dt.date(2015, 1, 1)

RE_DATA = re.compile(r'(const DATA = \(\(\)=>\{const E=)(\{.*?\})(;)')
RE_DAILY = re.compile(r'(const DAILY=\(\(\)=>\{const E=)(\{.*?\})(;)')


def main(csv_path):
    html = HTML.read_text(encoding='utf-8')
    data = json.loads(RE_DATA.search(html).group(2))
    daily = json.loads(RE_DAILY.search(html).group(2))
    closes = daily['c']

    first_open, last_close = {}, {}
    with open(csv_path, newline='') as f:
        for r in csv.DictReader(f):
            d = dt.datetime.fromtimestamp(int(float(r['timestamp'])), dt.timezone.utc).date()
            if d not in first_open:
                first_open[d] = float(r['open'])
            last_close[d] = float(r['close'])
    if not last_close:
        sys.exit('CSV 沒有資料')

    # 檔案第一天可能不是從 00:00 開始，從第二天起覆寫
    start = min(last_close) + dt.timedelta(days=1)
    end = max(last_close)
    n = (end - D0).days + 1
    closes = closes[:n] + [None] * max(0, n - len(closes))
    d = start
    while d <= end:
        if d in last_close:
            closes[(d - D0).days] = round(last_close[d])
        d += dt.timedelta(days=1)
    if any(v is None for v in closes):
        sys.exit('每日資料中間有缺漏，停止更新')

    # 每月第一分鐘 open
    months = list(data['prices'])
    y, m = map(int, data['start'].split('-'))
    month_keys = []
    for i in range((end.year - y) * 12 + end.month - m + 1):
        t = (m - 1) + i
        month_keys.append(dt.date(y + t // 12, t % 12 + 1, 1))
    months = months[:len(month_keys)] + [None] * max(0, len(month_keys) - len(months))
    for i, md in enumerate(month_keys):
        if md >= start and md in first_open:
            months[i] = round(first_open[md])
    if any(v is None for v in months):
        sys.exit('每月資料中間有缺漏，停止更新')

    # 歷史高點、史上最大跌幅、近一年
    ath = max(closes)
    ath_i = closes.index(ath)
    peak, peak_i, best = closes[0], 0, (0.0, 0, 0)
    for j, v in enumerate(closes):
        if v > peak:
            peak, peak_i = v, j
        dd = v / peak - 1
        if dd < best[0]:
            best = (dd, peak_i, j)
    day = lambda i: (D0 + dt.timedelta(days=i)).isoformat()

    new_data = {
        'start': data['start'], 'prices': months,
        'last': closes[-1], 'lastDate': day(len(closes) - 1),
        'ath': ath, 'athDate': day(ath_i),
        'mdd': round(best[0] * 100, 1), 'mddFrom': day(best[1]), 'mddTo': day(best[2]),
        'y1': round((closes[-1] / closes[-366] - 1) * 100, 1),
    }
    new_daily = {'d0': D0.isoformat(), 'c': closes}

    if new_data['lastDate'] <= data['lastDate'] and new_daily == daily:
        print('資料沒有更新（%s）' % data['lastDate'])
        return

    dumps = lambda o: json.dumps(o, separators=(',', ':'), ensure_ascii=False)
    html = RE_DATA.sub(lambda mt: mt.group(1) + dumps(new_data) + mt.group(3), html, count=1)
    html = RE_DAILY.sub(lambda mt: mt.group(1) + dumps(new_daily) + mt.group(3), html, count=1)
    HTML.write_text(html, encoding='utf-8')
    JSON_OUT.parent.mkdir(exist_ok=True)
    JSON_OUT.write_text(dumps({'DATA': new_data, 'DAILY': new_daily}) + '\n', encoding='utf-8')
    print('更新到 %s，收盤 $%s' % (new_data['lastDate'], new_data['last']))


if __name__ == '__main__':
    main(sys.argv[1])
