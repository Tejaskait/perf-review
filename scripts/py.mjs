// Creates ml/.venv and runs the Flask service on Windows, macOS and Linux
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
const win = process.platform === 'win32'
const py = win ? 'ml/.venv/Scripts/python.exe' : 'ml/.venv/bin/python'
const run = (c, a) => { const r = spawnSync(c, a, { stdio: 'inherit' }); if (r.status) process.exit(r.status) }
if (process.argv[2] === 'setup') {
  if (!existsSync(py)) run(win ? 'python' : 'python3', ['-m', 'venv', 'ml/.venv'])
  run(py, ['-m', 'pip', 'install', '-r', 'ml/requirements.txt'])
} else run(py, ['ml/app.py'])
