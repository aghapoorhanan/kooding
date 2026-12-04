import './fonts.mjs';
import {spawn} from 'node:child_process';
import {readdir, rename, rmdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const cli = fileURLToPath(new URL('../node_modules/next/dist/bin/next', import.meta.url));
// Serialize recursive mkdir calls on Windows while Next exports its segment files.
const windows = process.platform === 'win32' ? {UV_THREADPOOL_SIZE: '1'} : {};
const code = await new Promise((resolve, reject) => {
  const child = spawn(process.execPath, [cli, 'build', ...process.argv.slice(2)], {
    stdio: 'inherit',
    env: {...process.env, ...windows},
  });
  child.on('error', reject);
  child.on('exit', code => resolve(code ?? 1));
});
if (code !== 0) process.exitCode = code;
else if (process.platform === 'win32') await fixExportSegments('out');

// Next's static client requests dot-delimited RSC segment filenames. Some Next
// builds leave the Windows path separators intact when exporting nested segments.
async function fixExportSegments(directory) {
  for (const entry of await readdir(directory, {withFileTypes: true})) {
    if (!entry.isDirectory()) continue;
    const source = path.join(directory, entry.name);
    if (entry.name.startsWith('__next.')) await flattenSegments(source, directory, entry.name);
    else if (entry.name !== '_next') await fixExportSegments(source);
  }
}

async function flattenSegments(source, destination, prefix) {
  for (const entry of await readdir(source, {withFileTypes: true})) {
    const file = path.join(source, entry.name);
    const name = prefix + '.' + entry.name;
    if (entry.isDirectory()) await flattenSegments(file, destination, name);
    else if (entry.name.endsWith('.txt')) await rename(file, path.join(destination, name));
  }
  await rmdir(source);
}
