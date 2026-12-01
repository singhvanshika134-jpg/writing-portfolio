// Prints /resume/pdf/ to public/Vanshika-Singh-Resume.pdf with headless Chrome.
// Usage: npm run build && npm run pdf && npm run build
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const chrome = process.env.CHROME_PATH
  || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome']
    .find((p) => fs.existsSync(p));
if (!chrome) throw new Error('Set CHROME_PATH');
const port = 4399;
const out = path.resolve('public/Vanshika-Singh-Resume.pdf');
const server = spawn('npx', ['astro', 'preview', '--port', String(port)], { shell: true, stdio: 'ignore' });
try {
  for (let i = 0; i < 60; i++) {
    try { const r = await fetch(`http://localhost:${port}/resume/pdf/`); if (r.ok) break; } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  execFileSync(chrome, [
    '--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--print-to-pdf-no-header',
    '--virtual-time-budget=8000', `--print-to-pdf=${out}`, `http://localhost:${port}/resume/pdf/`,
  ], { stdio: 'inherit' });
  console.log('pdf:', out, fs.statSync(out).size, 'bytes');
} finally {
  server.kill();
  if (process.platform === 'win32') try { execFileSync('cmd', ['/c', `for /f "tokens=5" %a in ('netstat -aon ^| findstr :${port} ^| findstr LISTENING') do taskkill /F /PID %a`], { stdio: 'ignore' }); } catch {}
}
