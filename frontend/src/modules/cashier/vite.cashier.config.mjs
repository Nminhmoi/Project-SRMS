import { resolve } from 'node:path';

// Optional dedicated production build; existing customer and admin entries remain unchanged.
export default {
  build: {
    outDir: 'dist/cashier',
    rollupOptions: { input: resolve(process.cwd(), 'cashier.html') },
  },
};
