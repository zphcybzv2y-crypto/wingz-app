// Web derlemesini iPhone/Android "Ana Ekrana Ekle" için hazırlar:
// manifest, Apple ikon/etiketleri ve GitHub Pages için 404.html (SPA yönlendirmesi).
// Kullanım: node scripts/web-postbuild.mjs <dist klasörü> <taban yol, ör. /wingz-app>

import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const dist = process.argv[2] ?? 'dist';
const base = (process.argv[3] ?? '').replace(/\/$/, '');

const manifest = {
  name: 'Wingz',
  short_name: 'Wingz',
  lang: 'tr',
  start_url: `${base}/`,
  scope: `${base}/`,
  display: 'standalone',
  background_color: '#FFFFFF',
  theme_color: '#FFFFFF',
  icons: [
    { src: `${base}/icon-192.png`, sizes: '192x192', type: 'image/png' },
    { src: `${base}/icon-512.png`, sizes: '512x512', type: 'image/png' },
  ],
};
await writeFile(join(dist, 'manifest.json'), JSON.stringify(manifest, null, 2));

const tags = [
  `<link rel="manifest" href="${base}/manifest.json">`,
  `<link rel="apple-touch-icon" href="${base}/apple-touch-icon.png">`,
  '<meta name="apple-mobile-web-app-capable" content="yes">',
  '<meta name="mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-title" content="Wingz">',
  '<meta name="apple-mobile-web-app-status-bar-style" content="default">',
  '<meta name="theme-color" content="#FFFFFF">',
  '<meta name="description" content="Wingz erkek aksesuar: kolye, bileklik, yüzük ve saat.">',
].join('\n    ');

const indexPath = join(dist, 'index.html');
let html = await readFile(indexPath, 'utf8');
html = html
  .replace(/<html lang="[^"]*">/, '<html lang="tr">')
  .replace(/<title>[^<]*<\/title>/, '<title>Wingz</title>')
  .replace(/viewport" content="[^"]*"/, 'viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"')
  .replace('</head>', `    ${tags}\n  </head>`);
await writeFile(indexPath, html);
await writeFile(join(dist, '404.html'), html); // /kategori/kolye gibi adresler doğrudan açılınca da çalışsın
await writeFile(join(dist, '.nojekyll'), '');
console.log('Web derlemesi hazırlandı:', dist);
