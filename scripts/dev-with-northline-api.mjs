import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const workspaceRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const spawnOptions = { stdio: 'inherit', shell: process.platform === 'win32' };

const api = spawn(npm, ['run', 'dev'], {
  ...spawnOptions,
  cwd: path.join(workspaceRoot, 'northline-logistics'),
});
const web = spawn(npm, ['run', 'dev:web'], {
  ...spawnOptions,
  cwd: workspaceRoot,
});

let stopping = false;
const stop = (code = 0) => {
  if (stopping) return;
  stopping = true;
  api.kill();
  web.kill();
  process.exitCode = code;
};

api.on('error', () => stop(1));
web.on('error', () => stop(1));
api.on('exit', (code) => {
  if (!stopping) stop(code ?? 1);
});
web.on('exit', (code) => {
  if (!stopping) stop(code ?? 1);
});
process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));
