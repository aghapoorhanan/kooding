import {copyFile, mkdir, rm, writeFile} from 'node:fs/promises';
import env from '@next/env';

env.loadEnvConfig(process.cwd(), process.argv.includes('--dev'));
const enabled = process.env.KOODING_ENABLE_LICENSED_FONTS === '1';
const base = process.env.NEXT_PUBLIC_BASE_PATH || '';
const fonts = [
  ['Peyda', 400, 'peyda-regular.woff2'], ['Peyda', 600, 'peyda-semibold.woff2'],
  ['Dana', 400, 'Dana-Regular-BxfZZuX5.woff2'], ['Dana', 500, 'Dana-Medium-B35_tjYA.woff2'],
];
await mkdir('public/fonts', {recursive: true});
for (const [, , file] of fonts) {
  if (enabled) await copyFile('licensed-fonts/' + file, 'public/fonts/' + file);
  else await rm('public/fonts/' + file, {force: true});
}
const faces = fonts.map(([family, weight, file]) =>
  '@font-face{font-family:"' + family + '";font-style:normal;font-weight:' + weight +
  ';font-display:swap;src:url("' + base + '/fonts/' + file + '") format("woff2")}');
await writeFile('src/app/local-fonts.generated.css', enabled ? faces.join('\n') : '/* Licensed fonts are opt-in. */\n');
