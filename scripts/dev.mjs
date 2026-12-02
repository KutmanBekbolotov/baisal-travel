import { spawn } from 'node:child_process';
const children = [spawn('node',['--import','tsx','server/main.ts'],{stdio:'inherit',env:{...process.env,TSX_TSCONFIG_PATH:'tsconfig.server.json'}}),spawn('node',['node_modules/vite/bin/vite.js','--host','0.0.0.0'],{stdio:'inherit'})];
for(const signal of ['SIGINT','SIGTERM']) process.on(signal,()=>{children.forEach(c=>c.kill(signal));process.exit(0)});
children.forEach(c=>c.on('exit',code=>{children.forEach(p=>p.kill());process.exit(code??1)}));
