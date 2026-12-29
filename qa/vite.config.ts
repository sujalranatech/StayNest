import { defineConfig } from 'vite';
import base from '../vite.config';
export default defineConfig({
  ...base,
  server: { host: '127.0.0.1', port: 5173, proxy: { '/api': { target: 'http://127.0.0.1:5001', changeOrigin: true }, '/__qa': { target: 'http://127.0.0.1:5001', changeOrigin: true } } },
  plugins: [...(base.plugins || []), { name: 'local-qa-checkout-fixture', apply: 'serve', transformIndexHtml() { return [
    { tag: 'script', attrs: { type: 'module', src: '/qa/checkout-sdk.js' }, injectTo: 'head-prepend' },
    { tag: 'div', attrs: { role: 'status', style: 'position:fixed;bottom:6px;left:6px;z-index:9999;background:#fff4c2;color:#574000;padding:4px 8px;border-radius:6px;font:11px system-ui;max-width:90vw' }, children: 'LOCAL QA · disposable data · no real payments', injectTo: 'body' },
  ]; } }],
});
