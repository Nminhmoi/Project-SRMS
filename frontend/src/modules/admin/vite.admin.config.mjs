import { resolve } from 'node:path';
// Optional dedicated production build; existing customer entry and build remain unchanged.
export default {
  build: {
    outDir: 'dist/admin',
    rollupOptions: { input: resolve(process.cwd(), 'admin.html') },
  },
};
