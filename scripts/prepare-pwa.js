const fs = require('fs');
const path = require('path');

const outDir = process.argv[2] || 'dist';
const rawBase = process.env.EXPO_WEB_BASE_URL || '';
const basePath = rawBase ? rawBase.replace(/\/+$/, '') : '';

const indexPath = path.join(outDir, 'index.html');
if (!fs.existsSync(indexPath)) {
  console.error(`Missing ${indexPath}`);
  process.exit(1);
}

// 1) Copy official Zanga Cyber-Medina icon for iOS Home Screen & PWA manifest
const srcIcon = path.join(__dirname, '..', 'assets', 'icon.png');
if (fs.existsSync(srcIcon)) {
  fs.copyFileSync(srcIcon, path.join(outDir, 'apple-touch-icon.png'));
  fs.copyFileSync(srcIcon, path.join(outDir, 'icon-512.png'));
}

// 2) Create Web App Manifest (Android Chrome & iOS Safari PWA)
const manifest = {
  name: 'Zanga — Edition 01 par Tfash',
  short_name: 'Zanga',
  description: 'Une course de chats dans la médina — Jeu de stratégie officiel par Tfash.',
  start_url: `${basePath}/`,
  scope: `${basePath}/`,
  display: 'standalone',
  orientation: 'portrait',
  background_color: '#0B0F1A',
  theme_color: '#0B0F1A',
  icons: [
    {
      src: `${basePath}/icon-512.png`,
      sizes: '1024x1024',
      type: 'image/png',
      purpose: 'any maskable',
    },
  ],
};
fs.writeFileSync(
  path.join(outDir, 'manifest.json'),
  JSON.stringify(manifest, null, 2),
  'utf8'
);

// 3) Create .nojekyll so GitHub Pages serves the _expo/ bundle folder cleanly
fs.writeFileSync(path.join(outDir, '.nojekyll'), '', 'utf8');

// 4) Enhance index.html with iPhone full-screen PWA meta tags & touch-action polish
let html = fs.readFileSync(indexPath, 'utf8');

// Ensure mobile viewport prevents accidental double-tap zoom while playing Zanga
html = html.replace(
  /<meta name="viewport"[^>]*>/i,
  '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />'
);

const pwaTags = `
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
    <meta name="apple-mobile-web-app-title" content="Zanga" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="theme-color" content="#0B0F1A" />
    <link rel="apple-touch-icon" href="${basePath}/apple-touch-icon.png" />
    <link rel="manifest" href="${basePath}/manifest.json" />
    <style>
      html, body {
        background-color: #0B0F1A;
        overscroll-behavior: none;
        -webkit-user-select: none;
        user-select: none;
        -webkit-touch-callout: none;
      }
    </style>
`;

if (!html.includes('apple-mobile-web-app-capable')) {
  html = html.replace('</head>', `${pwaTags}  </head>`);
}

fs.writeFileSync(indexPath, html, 'utf8');
console.log(`PWA_POSTPROCESS_OK (${outDir}, base="${basePath || '/'}")`);
