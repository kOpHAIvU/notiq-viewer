/**
 * Builds the @vulh/dsys git submodule (./dsys). dsys ignores its dist/ in git, so a fresh clone has nothing to import
 * until this runs. The app aliases `@vulh/dsys` to dsys/dist (next.config.ts, tsconfig.json, vitest.config.mts).
 *
 * Runs before `npm install`, `dev` and `build`; run `npm run dsys:build` after pulling new dsys commits.
 * Pass --force to rebuild even when dist/ already exists.
 */
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const dsys = path.resolve(__dirname, '..', 'dsys');
const run = (cmd) => execSync(cmd, { cwd: dsys, stdio: 'inherit' });

if (!fs.existsSync(path.join(dsys, 'package.json'))) {
  console.error('dsys submodule is missing. Run: git submodule update --init');
  process.exit(1);
}

if (!fs.existsSync(path.join(dsys, 'node_modules'))) run('npm ci');
if (process.argv.includes('--force') || !fs.existsSync(path.join(dsys, 'dist', 'index.js'))) run('npm run build');
