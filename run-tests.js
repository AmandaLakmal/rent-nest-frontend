// Starts Vitest from the real folder path. Windows terminals can open a folder as "c:\" instead of "C:\", and Vitest
// then loads itself twice and fails with "failed to find the current suite".
import { spawnSync } from 'node:child_process'
import { realpathSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'

const root = realpathSync.native(import.meta.dirname)
const vitest = join(root, 'node_modules', 'vitest', 'vitest.mjs')
const { status } = spawnSync(process.execPath, [vitest, 'run', ...process.argv.slice(2)], { cwd: root, stdio: 'inherit' })
process.exit(status ?? 1)
