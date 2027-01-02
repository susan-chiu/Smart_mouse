// 把網頁版需要的檔案複製到 www/，給 Capacitor 打包進 iOS App。
// 網頁版（GitHub Pages）仍直接用 repo 根目錄的檔案，不受影響。
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const OUT = 'www';
const FILES = ['index.html', 'privacy.html', 'manifest.webmanifest', 'icons', 'data'];

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT);
for (const f of FILES) {
  if (!existsSync(f)) continue;
  cpSync(f, `${OUT}/${f}`, { recursive: true });
}

// 廣告只放進 App：把 app/ads.js 複製過去，並在 <title> 前載入（要早於主程式）
cpSync('app/ads.js', `${OUT}/ads.js`);
const html = readFileSync(`${OUT}/index.html`, 'utf8');
if (!html.includes('<title>')) throw new Error('index.html 找不到 <title>，無法加入 ads.js');
writeFileSync(`${OUT}/index.html`, html.replace('<title>', '<script src="ads.js"></script>\n<title>'));

console.log(`已複製到 ${OUT}/：${FILES.filter(existsSync).join('、')}`);
