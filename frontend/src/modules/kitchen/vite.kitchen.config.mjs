import {resolve} from 'node:path';
export default {
  base:'./',
  build:{
    outDir:'dist/kitchen',
    rollupOptions:{input:resolve(process.cwd(),'src/modules/kitchen/index.html')},
  },
};
