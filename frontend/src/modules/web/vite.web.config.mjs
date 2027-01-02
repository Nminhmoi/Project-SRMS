import { resolve } from 'node:path';

export default {
  build: {
    outDir: 'dist/web',
    rollupOptions: { input: resolve(process.cwd(), 'web.html') },
  },
};
