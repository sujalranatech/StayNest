import { createServer } from 'vite';
let catalog;
export async function loadCatalog() {
  if (!catalog) {
    const vite = await createServer({ configFile: false, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
    try {
      const { createInitialState } = await vite.ssrLoadModule('/src/store/storeState.ts');
      catalog = createInitialState();
      catalog.settings.profileName = 'QA Manager';
      catalog.settings.profileEmail = 'qa-admin@example.invalid';
      catalog.revision = 0;
    } finally { await vite.close(); }
  }
  return structuredClone(catalog);
}
