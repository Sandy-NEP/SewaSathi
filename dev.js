import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isWindows = process.platform === 'win32';
const npmCmd = isWindows ? 'npm.cmd' : 'npm';

console.log('\x1b[1m\x1b[36m%s\x1b[0m', '================================================');
console.log('\x1b[1m\x1b[32m%s\x1b[0m', '   HandyPro Full-Stack Development Runner');
console.log('\x1b[1m\x1b[36m%s\x1b[0m', '================================================');
console.log('\x1b[90mStarting backend (port 5000) & frontend (port 5173)...\x1b[0m\n');

// Colors for output
const colors = {
  backend: '\x1b[36m', // Cyan
  frontend: '\x1b[35m', // Magenta
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
};

function pipeOutput(proc, name, color) {
  proc.stdout.on('data', (data) => {
    const lines = data.toString().split('\n');
    for (const line of lines) {
      if (line.trim()) {
        console.log(`${color}${colors.bold}[${name}]${colors.reset} ${line}`);
      }
    }
  });

  proc.stderr.on('data', (data) => {
    const lines = data.toString().split('\n');
    for (const line of lines) {
      if (line.trim()) {
        console.error(`${color}${colors.bold}[${name}]${colors.reset} ${line}`);
      }
    }
  });
}

// 1. Spawn Backend
const backendProcess = spawn(npmCmd, ['run', 'dev'], {
  cwd: path.join(__dirname, 'backend'),
  shell: true,
  stdio: 'pipe',
  env: { ...process.env, FORCE_COLOR: '1' },
});
pipeOutput(backendProcess, 'BACKEND', colors.backend);

// 2. Spawn Frontend
const frontendProcess = spawn(npmCmd, ['run', 'dev'], {
  cwd: path.join(__dirname, 'frontend'),
  shell: true,
  stdio: 'pipe',
  env: { ...process.env, FORCE_COLOR: '1' },
});
pipeOutput(frontendProcess, 'FRONTEND', colors.frontend);

// Handle Process Exit
function cleanup() {
  console.log('\n\x1b[33mShutting down HandyPro services...\x1b[0m');
  if (isWindows) {
    if (backendProcess.pid) spawn('taskkill', ['/pid', backendProcess.pid.toString(), '/T', '/F']);
    if (frontendProcess.pid) spawn('taskkill', ['/pid', frontendProcess.pid.toString(), '/T', '/F']);
  } else {
    backendProcess.kill('SIGINT');
    frontendProcess.kill('SIGINT');
  }
  process.exit(0);
}

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
process.on('exit', cleanup);

backendProcess.on('close', (code) => {
  if (code !== 0 && code !== null) {
    console.log(`${colors.backend}[BACKEND] exited with code ${code}${colors.reset}`);
  }
});

frontendProcess.on('close', (code) => {
  if (code !== 0 && code !== null) {
    console.log(`${colors.frontend}[FRONTEND] exited with code ${code}${colors.reset}`);
  }
});
