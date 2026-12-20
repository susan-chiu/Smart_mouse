// 把網頁版需要的檔案複製到 www/，給 Capacitor 打包進 iOS App。
// 網頁版（GitHub Pages）仍直接用 repo 根目錄的檔案，不受影響。
import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';

const OUT = 'www';
const FILES = ['index.html', 'privacy.html', 'manifest.webmanifest', 'icons', 'data'];

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT);
for (const f of FILES) {
  if (!existsSync(f)) continue;
  cpSync(f, `${OUT}/${f}`, { recursive: true });
}
console.log(`已複製到 ${OUT}/：${FILES.filter(existsSync).join('、')}`);
