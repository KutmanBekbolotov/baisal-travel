import { build } from 'esbuild';
import { readFileSync,writeFileSync,mkdirSync,readdirSync,statSync } from 'node:fs';
import { join,extname } from 'node:path';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain','.xml':'application/xml'};
const assets={};
function walk(dir){for(const name of readdirSync(dir)){const path=join(dir,name);if(statSync(path).isDirectory())walk(path);else assets['/'+path.replace(/^dist\/client\//,'')]={type:types[extname(name)]??'application/octet-stream',data:readFileSync(path).toString('base64')};}}
walk('dist/client');mkdirSync('build',{recursive:true});writeFileSync('build/assets.mjs','export default '+JSON.stringify(assets));
await build({entryPoints:['server/worker.ts'],outfile:'dist/server/index.js',bundle:true,format:'esm',platform:'node',target:'es2022',tsconfig:'tsconfig.server.json',minify:true,external:['node:*','@nestjs/microservices','@nestjs/websockets','@nestjs/platform-express'],banner:{js:"import { createRequire } from 'node:module'; const require = createRequire('/worker.js');"}});
mkdirSync('dist/.openai',{recursive:true});writeFileSync('dist/.openai/hosting.json',readFileSync('.openai/hosting.json'));
console.log('Built NestJS Worker with',Object.keys(assets).length,'local assets');
