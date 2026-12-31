import { build } from 'esbuild'; import { cpSync, rmSync } from 'node:fs';
const out = process.argv[2] || 'dist'; rmSync(out, { recursive: true, force: true }); cpSync('public', out, { recursive: true }); cpSync('index.html', out + '/index.html');
await build({ entryPoints: { app: 'src/main.tsx' }, outdir: out, bundle: true, minify: true, format: 'esm', jsx: 'automatic', target: ['safari16', 'chrome110'], external: ['fonts/*', 'img/*', '*.woff2'], define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'info' });
