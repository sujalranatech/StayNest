// Render admin screens with initial local fixtures. Effects do not run: no API calls or writes.
import fs from 'node:fs';
import { createServer } from 'vite';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

globalThis.window = { location: { pathname: '/admin', search: '', hash: '' } };
globalThis.localStorage = { getItem: () => null };
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
const results = [];
try {
  const { DormstelStoreProvider } = await vite.ssrLoadModule('/src/store/dormstelStore.tsx');
  const { RouterProvider } = await vite.ssrLoadModule('/src/router.tsx');
  for (const [name, title] of [
    ['AdminDashboardPage', 'Dashboard'], ['AdminReservationsPage', 'Reservations'],
    ['AdminRoomsPage', 'Rooms'], ['AdminGuestsPage', 'Guests'],
    ['AdminReportsPage', 'Reports'], ['AdminSettingsPage', 'Settings'],
    ['SiteHotelsPage', 'Hotels'], ['SiteRoomsPage', 'Suites'],
    ['SiteHeroPage', 'Home'], ['SiteFeaturesPage', 'Destinations'],
  ]) {
    try {
      const module = await vite.ssrLoadModule(`/src/pages/admin/${name}.tsx`);
      const html = renderToStaticMarkup(React.createElement(DormstelStoreProvider, null,
        React.createElement(RouterProvider, null, React.createElement(module[name]))));
      if (!html.includes(title) || !html.includes('<main')) throw Error('Expected admin content missing');
      if (/\b(?:NaN|Infinity)\b/.test(html)) throw Error('Non-finite numeric output');
      fs.mkdirSync('qa/results/admin', { recursive: true });
      fs.writeFileSync(`qa/results/admin/${name}.html`, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>QA fixture: ${title}</title><link rel="stylesheet" href="/assets/css/fonts.css"><link rel="stylesheet" href="/assets/css/bootstrap.css"><link rel="stylesheet" href="/src/styles/lobby-theme.css"></head><body style="margin:0">${html}</body></html>`);
      results.push({ page: name, result: 'PASS' });
    } catch (error) {
      results.push({ page: name, result: 'FAIL', detail: error.message });
    }
  }
} finally {
  await vite.close();
  delete globalThis.window;
  delete globalThis.localStorage;
}
fs.mkdirSync('qa/results', { recursive: true });
fs.writeFileSync('qa/results/admin-render.json', JSON.stringify(results, null, 2) + '\n');
console.log(JSON.stringify(results, null, 2));
process.exitCode = results.some(r => r.result === 'FAIL') ? 1 : 0;
